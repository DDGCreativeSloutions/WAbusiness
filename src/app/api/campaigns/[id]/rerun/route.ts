import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// Force NextAuth to work in API routes
export const dynamic = 'force-dynamic'

// POST /api/campaigns/[id]/rerun - Re-run a sent campaign
export async function POST(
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

    // Get the campaign to verify ownership and current status
    const campaign = await prisma.campaign.findUnique({
      where: { id: campaignId },
      include: {
        submissions: {
          orderBy: { createdAt: 'desc' },
          take: 1
        }
      }
    })

    if (!campaign) {
      return NextResponse.json(
        { error: "Campaign not found" },
        { status: 404 }
      )
    }

    // Check if user owns the campaign
    if (campaign.userId !== session.user.id) {
      return NextResponse.json(
        { error: "Access denied" },
        { status: 403 }
      )
    }

    // Check if campaign is in SENT status
    const latestSubmission = campaign.submissions[0]
    if (!latestSubmission || latestSubmission.status !== 'SENT') {
      return NextResponse.json(
        { error: "Only campaigns with SENT status can be re-run" },
        { status: 400 }
      )
    }

    // Update the submission status to PENDING
    const updatedSubmission = await prisma.submission.update({
      where: { id: latestSubmission.id },
      data: {
        status: 'PENDING',
        updatedAt: new Date()
      }
    })

    // Also update campaign status to ACTIVE if it was COMPLETED
    if (campaign.status === 'COMPLETED') {
      await prisma.campaign.update({
        where: { id: campaignId },
        data: {
          status: 'ACTIVE',
          updatedAt: new Date()
        }
      })
    }

    return NextResponse.json({
      message: "Campaign sent back to admin for re-approval",
      submission: updatedSubmission
    })

  } catch (error) {
    console.error("Re-run campaign error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}