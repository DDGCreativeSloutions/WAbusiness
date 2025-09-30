import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// Force NextAuth to work in API routes
export const dynamic = 'force-dynamic'

interface WhatsAppMessage {
  to: string
  message: string
  url?: string
  callNumber?: string
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const { campaignId } = await request.json()

    if (!campaignId) {
      return NextResponse.json(
        { error: "Campaign ID is required" },
        { status: 400 }
      )
    }

    // Check if user is admin
    const user = await prisma.user.findUnique({
      where: { id: session.user.id }
    })

    if (!user || user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Admin access required" },
        { status: 403 }
      )
    }

    // Get campaign with contacts
    const campaign = await prisma.campaign.findUnique({
      where: { id: campaignId },
      include: {
        contacts: true,
        submissions: {
          where: { status: "APPROVED" },
          orderBy: { createdAt: "desc" },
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

    if (campaign.submissions.length === 0) {
      return NextResponse.json(
        { error: "No approved submission found for this campaign" },
        { status: 400 }
      )
    }

    const submission = campaign.submissions[0]

    // Simulate WhatsApp message sending
    const messages: WhatsAppMessage[] = campaign.contacts.map((contact: { phone: string }) => ({
      to: contact.phone,
      message: submission.message,
      url: submission.url || undefined,
      callNumber: submission.callNumber || undefined
    }))

    // In a real implementation, you would integrate with WhatsApp Business API
    // For now, we'll just simulate the sending process
    const sentMessages = messages.map(msg => ({
      ...msg,
      status: "sent",
      timestamp: new Date().toISOString()
    }))

    // Update campaign status to completed
    await prisma.campaign.update({
      where: { id: campaignId },
      data: { status: "COMPLETED" }
    })

    // Update submission status to sent
    await prisma.submission.update({
      where: { id: submission.id },
      data: { status: "SENT" }
    })

    // Simulate some unsubscribes (for demonstration purposes)
    // In real implementation, this would be handled by WhatsApp webhook
    if (process.env.NODE_ENV !== 'production') {
      const contactsToUnsubscribe = campaign.contacts.slice(0, Math.floor(campaign.contacts.length * 0.1)) // 10% unsubscribe rate
      
      for (const contact of contactsToUnsubscribe) {
        try {
          // Check if already unsubscribed
          const existingUnsubscribe = await prisma.unsubscribedUser.findUnique({
            where: {
              phone_campaignId: {
                phone: contact.phone,
                campaignId: campaignId
              }
            }
          })
          
          if (!existingUnsubscribe) {
            await prisma.unsubscribedUser.create({
              data: {
                phone: contact.phone,
                campaignId: campaignId,
                submissionId: submission.id,
                unsubscribedAt: new Date(Date.now() + Math.random() * 3600000) // Random time within an hour
              }
            })
          }
        } catch (error) {
          console.error(`Failed to simulate unsubscribe for ${contact.phone}:`, error)
        }
      }
    }

    return NextResponse.json({
      message: "WhatsApp messages sent successfully",
      sentCount: sentMessages.length,
      campaignId: campaignId,
      results: sentMessages
    })

  } catch (error) {
    console.error("WhatsApp send error:", error)

    // Log error details in production
    if (process.env.NODE_ENV === 'production') {
      console.error("Production error details:", {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
        timestamp: new Date().toISOString(),
        url: request.url,
        method: request.method,
      })
    }

    return NextResponse.json(
      {
        error: process.env.NODE_ENV === 'production'
          ? "Internal server error"
          : error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    )
  }
}