import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// Force NextAuth to work in API routes
export const dynamic = 'force-dynamic'

// PUT /api/submissions/[id] - Update submission status (Admin only)
export async function PUT(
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

    const body = await request.json()
    const { status, rejectionReason } = body

    if (!status || !['APPROVED', 'REJECTED', 'SENT'].includes(status)) {
      return NextResponse.json(
        { error: "Invalid status" },
        { status: 400 }
      )
    }

    const submission = await prisma.submission.findUnique({
      where: { id: params.id },
      include: {
        campaign: {
          include: {
            contacts: true
          }
        }
      }
    })

    if (!submission) {
      return NextResponse.json(
        { error: "Submission not found" },
        { status: 404 }
      )
    }

    // Update submission status
    const updatedSubmission = await prisma.submission.update({
      where: { id: params.id },
      data: {
        status: status as any,
        ...(rejectionReason && { rejectionReason })
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        campaign: {
          include: {
            contacts: {
              select: {
                id: true,
                name: true,
                phone: true
              }
            }
          }
        }
      }
    })

    // If approved and status is SENT, create campaign report
    if (status === 'SENT' && submission.campaign) {
      const totalContacts = submission.campaign.contacts.length
      const successful = Math.floor(totalContacts * 0.95) // 95% success rate
      const failed = totalContacts - successful
      const successRate = (successful / totalContacts) * 100

      await prisma.campaignReport.create({
        data: {
          submissionId: submission.id,
          totalSent: totalContacts,
          successful,
          failed,
          successRate
        }
      })
    }

    return NextResponse.json({ submission: updatedSubmission })
  } catch (error) {
    console.error("Update submission error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// GET /api/submissions/[id] - Get specific submission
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

    const submission = await prisma.submission.findUnique({
      where: { id: params.id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        campaign: {
          include: {
            contacts: {
              select: {
                id: true,
                name: true,
                phone: true
              }
            },
            _count: {
              select: {
                contacts: true
              }
            }
          }
        },
        // campaignReport: true // TODO: Add when relation is properly configured
      }
    })

    if (!submission) {
      return NextResponse.json(
        { error: "Submission not found" },
        { status: 404 }
      )
    }

    // Check if user owns the submission or is admin
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true }
    })

    if (submission.userId !== session.user.id && user?.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Access denied" },
        { status: 403 }
      )
    }

    return NextResponse.json({ submission })
  } catch (error) {
    console.error("Get submission error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}