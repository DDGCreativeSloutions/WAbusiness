import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export const dynamic = 'force-dynamic'

// GET /api/campaigns/[id]/unsubscribed - Get unsubscribed users for a campaign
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

    // Check if user is admin or owns the campaign
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true }
    })

    const campaign = await prisma.campaign.findUnique({
      where: { id: campaignId },
      select: {
        id: true,
        userId: true,
        name: true
      }
    })

    if (!campaign) {
      return NextResponse.json(
        { error: "Campaign not found" },
        { status: 404 }
      )
    }

    // Check access permissions
    if (user?.role !== "ADMIN" && campaign.userId !== session.user.id) {
      return NextResponse.json(
        { error: "Access denied" },
        { status: 403 }
      )
    }

    // Fetch unsubscribed users for this campaign
    const unsubscribedUsers = await prisma.unsubscribedUser.findMany({
      where: {
        campaignId: campaignId
      },
      include: {
        submission: {
          select: {
            id: true,
            message: true,
            mode: true,
            createdAt: true
          }
        }
      },
      orderBy: {
        unsubscribedAt: 'desc'
      }
    })

    // Find the contact names if they exist in the campaign
    const contactPhones = unsubscribedUsers.map(user => user.phone)
    const contacts = await prisma.contact.findMany({
      where: {
        campaignId: campaignId,
        phone: {
          in: contactPhones
        }
      },
      select: {
        phone: true,
        name: true
      }
    })

    // Create a map for quick contact name lookup
    const contactMap = new Map(contacts.map(contact => [contact.phone, contact.name]))

    // Format the response with contact names
    const formattedUnsubscribedUsers = unsubscribedUsers.map(user => ({
      id: user.id,
      phone: user.phone,
      name: contactMap.get(user.phone) || 'Unknown Contact',
      unsubscribedAt: user.unsubscribedAt,
      submission: user.submission
    }))

    return NextResponse.json({
      campaign: {
        id: campaign.id,
        name: campaign.name
      },
      unsubscribedUsers: formattedUnsubscribedUsers,
      totalUnsubscribed: unsubscribedUsers.length
    })

  } catch (error) {
    console.error("Get unsubscribed users error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// DELETE /api/campaigns/[id]/unsubscribed - Remove user from unsubscribed list (re-subscribe)
export async function DELETE(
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

    const { phone } = await request.json()
    const campaignId = params.id

    if (!phone) {
      return NextResponse.json(
        { error: "Phone number is required" },
        { status: 400 }
      )
    }

    // Check if user is admin or owns the campaign
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true }
    })

    const campaign = await prisma.campaign.findUnique({
      where: { id: campaignId },
      select: {
        id: true,
        userId: true
      }
    })

    if (!campaign) {
      return NextResponse.json(
        { error: "Campaign not found" },
        { status: 404 }
      )
    }

    // Check access permissions
    if (user?.role !== "ADMIN" && campaign.userId !== session.user.id) {
      return NextResponse.json(
        { error: "Access denied" },
        { status: 403 }
      )
    }

    // Clean phone number
    const cleanPhone = phone.replace(/\D/g, '')

    // Remove from unsubscribed list
    const deleted = await prisma.unsubscribedUser.deleteMany({
      where: {
        phone: cleanPhone,
        campaignId: campaignId
      }
    })

    if (deleted.count === 0) {
      return NextResponse.json(
        { error: "User not found in unsubscribed list" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      message: "User successfully re-subscribed",
      phone: cleanPhone,
      campaignId: campaignId
    })

  } catch (error) {
    console.error("Re-subscribe user error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}