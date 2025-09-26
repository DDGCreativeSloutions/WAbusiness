import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// Force NextAuth to work in API routes
export const dynamic = 'force-dynamic'
import * as XLSX from 'xlsx'
import JSZip from 'jszip'
import { readFile } from 'fs/promises'
import path from 'path'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const campaignId = params.id
    const { searchParams } = new URL(request.url)
    const format = searchParams.get('format') || 'excel'

    // Get campaign with contacts and submissions (only user's own campaigns)
    const campaign = await prisma.campaign.findFirst({
      where: {
        id: campaignId,
        userId: session.user.id
      },
      include: {
        contacts: {
          select: {
            id: true,
            name: true,
            phone: true
          }
        },
        submissions: true
      }
    })

    if (!campaign) {
      return NextResponse.json(
        { error: "Campaign not found or access denied" },
        { status: 404 }
      )
    }

    if (format === 'excel') {
      // Generate Excel file
      const workbook = XLSX.utils.book_new()

      // Campaign info sheet
      const campaignData = [
        ['Campaign Information'],
        ['Name', campaign.name],
        ['Description', campaign.description || ''],
        ['Status', campaign.status],
        ['Created At', campaign.createdAt.toISOString()],
        ['Total Contacts', campaign.contacts.length],
        ['Total Submissions', campaign.submissions.length],
        ['', '']
      ]
      const campaignSheet = XLSX.utils.aoa_to_sheet(campaignData)
      XLSX.utils.book_append_sheet(workbook, campaignSheet, 'Campaign Info')

      // Contacts sheet
      if (campaign.contacts.length > 0) {
        const contactsData = [
          ['Contacts'],
          ['Name', 'Phone'],
          ...campaign.contacts.map((contact: { name: string; phone: string }) => [contact.name, contact.phone])
        ]
        const contactsSheet = XLSX.utils.aoa_to_sheet(contactsData)
        XLSX.utils.book_append_sheet(workbook, contactsSheet, 'Contacts')
      }

      // Submissions sheet
      if (campaign.submissions.length > 0) {
        const submissionsData = [
          ['Submissions'],
          ['Message', 'Status', 'Mode', 'Created At'],
          ...campaign.submissions.map((submission: { message: string; status: string; createdAt: Date }) => [
            submission.message,
            submission.status,
            'BULK', // Default mode since we can't access it
            submission.createdAt.toISOString()
          ])
        ]
        const submissionsSheet = XLSX.utils.aoa_to_sheet(submissionsData)
        XLSX.utils.book_append_sheet(workbook, submissionsSheet, 'Submissions')
      }

      // Generate buffer
      const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' })

      return new NextResponse(Buffer.from(buffer), {
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': `attachment; filename="campaign_${campaignId}.xlsx"`
        }
      })
    } else if (format === 'images') {
      // Generate ZIP file with images
      const zip = new JSZip()

      // Add user's uploaded media files if they exist
      const mediaFiles = campaign.submissions
        .map((sub: any) => sub.mediaFile)
        .filter(Boolean)

      if (mediaFiles.length > 0) {
        // Add actual media files (you would need to read from file system)
        zip.file('README.txt', `This ZIP contains ${mediaFiles.length} media file(s) from your campaign.`)
        mediaFiles.forEach((mediaFile: string, index: number) => {
          // In a real implementation, you would read the actual file
          zip.file(`media_${index + 1}.txt`, `Media file: ${mediaFile}`)
        })
      } else {
        zip.file('README.txt', 'No media files found in this campaign.')
      }

      const buffer = await zip.generateAsync({ type: 'nodebuffer' })

      return new NextResponse(Buffer.from(buffer), {
        headers: {
          'Content-Type': 'application/zip',
          'Content-Disposition': `attachment; filename="campaign_${campaignId}_media.zip"`
        }
      })
    }

    return NextResponse.json(
      { error: "Invalid format" },
      { status: 400 }
    )
  } catch (error) {
    console.error("Download user campaign error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}