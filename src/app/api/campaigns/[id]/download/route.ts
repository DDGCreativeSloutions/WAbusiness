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

    // Check if user is admin
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true }
    })

    if (user?.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Admin access required" },
        { status: 403 }
      )
    }

    // Get campaign with contacts and submissions (admin can access any campaign)
    const campaign = await prisma.campaign.findUnique({
      where: {
        id: campaignId
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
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
        { error: "Campaign not found" },
        { status: 404 }
      )
    }

    if (format === 'excel') {
      // Check if original Excel file exists
      const submission = campaign.submissions.find((s: any) => (s as any).excelFile)
      if (submission && (submission as any).excelFile) {
        try {
          // Serve the original uploaded Excel file
          const filePath = path.join(process.cwd(), 'public', (submission as any).excelFile)
          const fileBuffer = await readFile(filePath)

          return new NextResponse(Buffer.from(fileBuffer), {
            headers: {
              'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
              'Content-Disposition': `attachment; filename="${campaign.name}_original.xlsx"`
            }
          })
        } catch (error) {
          console.error('Error serving original Excel file:', error)
          // Fall back to generating new Excel file
        }
      }

      // Generate Excel file
      const workbook = XLSX.utils.book_new()

      // Campaign info sheet
      const campaignData = [
        ['Campaign Information'],
        ['Name', campaign.name],
        ['Description', campaign.description || ''],
        ['Status', campaign.status],
        ['Created At', campaign.createdAt.toISOString()],
        ['Created By', campaign.user.name],
        ['User Email', campaign.user.email],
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
            'BULK', // Default mode since it's not in the schema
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
        zip.file('README.txt', `This ZIP contains ${mediaFiles.length} media file(s) from campaign: ${campaign.name}.\n\nFiles:\n${mediaFiles.map((file: string, index: number) => `${index + 1}. ${file}`).join('\n')}`)

        // Add actual media files from file system
        for (let i = 0; i < mediaFiles.length; i++) {
          const mediaFile = mediaFiles[i]
          try {
            // Handle both old and new file path formats
            let filePath
            if (mediaFile.startsWith('/uploads/campaigns/')) {
              // New format with full path
              filePath = path.join(process.cwd(), 'public', mediaFile.substring(1)) // Remove leading slash
            } else {
              // Old format - assume it's in the root campaigns folder
              filePath = path.join(process.cwd(), 'public', 'uploads', 'campaigns', mediaFile)
            }

            const fileBuffer = await readFile(filePath)

            // Determine file extension and MIME type
            const fileExtension = path.extname(mediaFile).toLowerCase()
            const fileName = `media_${i + 1}${fileExtension}`

            zip.file(fileName, fileBuffer)
          } catch (error) {
            console.error(`Error reading media file ${mediaFile}:`, error)
            // Add a placeholder text file if the actual file can't be read
            zip.file(`media_${i + 1}_not_found.txt`, `Media file not found: ${mediaFile}`)
          }
        }
      } else {
        zip.file('README.txt', `No media files found in campaign: ${campaign.name}.`)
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
    console.error("Download campaign error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}