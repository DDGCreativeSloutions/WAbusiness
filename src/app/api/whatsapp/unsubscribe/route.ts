import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export const dynamic = 'force-dynamic'

// POST /api/whatsapp/unsubscribe - Handle unsubscribe webhook
export async function POST(request: NextRequest) {
  try {
    const { phone, campaignId, submissionId } = await request.json()

    if (!phone || !campaignId || !submissionId) {
      return NextResponse.json(
        { error: "Phone, campaignId and submissionId are required" },
        { status: 400 }
      )
    }

    // Clean phone number - remove any non-digit characters
    const cleanPhone = phone.replace(/\D/g, '')

    // Check if user is already unsubscribed from this campaign
    const existingUnsubscribe = await prisma.unsubscribedUser.findUnique({
      where: {
        phone_campaignId: {
          phone: cleanPhone,
          campaignId: campaignId
        }
      }
    })

    if (existingUnsubscribe) {
      return NextResponse.json(
        { message: "User already unsubscribed from this campaign" },
        { status: 200 }
      )
    }

    // Verify that the campaign and submission exist
    const campaign = await prisma.campaign.findUnique({
      where: { id: campaignId },
      include: {
        submissions: {
          where: { id: submissionId }
        }
      }
    })

    if (!campaign) {
      return NextResponse.json(
        { error: "Campaign not found" },
        { status: 404 }
      )
    }

    if (campaign.submissions.length === 0) {
      return NextResponse.json(
        { error: "Submission not found" },
        { status: 404 }
      )
    }

    // Add user to unsubscribed list
    const unsubscribedUser = await prisma.unsubscribedUser.create({
      data: {
        phone: cleanPhone,
        campaignId: campaignId,
        submissionId: submissionId,
        unsubscribedAt: new Date()
      }
    })

    console.log(`User ${cleanPhone} unsubscribed from campaign ${campaignId}`)

    return NextResponse.json({
      message: "User successfully unsubscribed",
      unsubscribedUser: {
        id: unsubscribedUser.id,
        phone: unsubscribedUser.phone,
        campaignId: unsubscribedUser.campaignId,
        unsubscribedAt: unsubscribedUser.unsubscribedAt
      }
    })

  } catch (error) {
    console.error("Unsubscribe webhook error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// GET /api/whatsapp/unsubscribe - Test endpoint to simulate unsubscribe (for development)
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const phone = searchParams.get('phone')
  const campaignId = searchParams.get('campaignId')
  const submissionId = searchParams.get('submissionId')

  if (!phone || !campaignId || !submissionId) {
    return NextResponse.json(
      { error: "Missing required parameters: phone, campaignId, submissionId" },
      { status: 400 }
    )
  }

  // Simulate unsubscribe by calling the POST endpoint
  const simulatedRequest = new Request(request.url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone, campaignId, submissionId })
  })

  return await POST(simulatedRequest as NextRequest)
}