import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// Force NextAuth to work in API routes
export const dynamic = 'force-dynamic'
import * as XLSX from "xlsx"
import { writeFile, mkdir } from "fs/promises"
import path from "path"
import { sendAdminNotification } from "@/lib/email"

interface Contact {
  name: string
  phone: string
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

    const formData = await request.formData()
    const mode = formData.get("mode") as string
    const message = formData.get("message") as string
    const campaignName = formData.get("campaignName") as string
    const url = formData.get("url") as string
    const callNumber = formData.get("callNumber") as string
    const buttonTypesString = formData.get("buttonTypes") as string
    const buttonTypes = buttonTypesString ? JSON.parse(buttonTypesString) : []
    const phoneNumbers = formData.get("phoneNumbers") as string

    // Get the appropriate file based on mode
    let file: File | null = null
    if (mode === 'bulk') {
      file = formData.get("excelFile") as File
      if (!file) {
        return NextResponse.json(
          { error: "Excel file is required for bulk messaging" },
          { status: 400 }
        )
      }
    } else if (mode === 'single') {
      if (!phoneNumbers || !phoneNumbers.trim()) {
        return NextResponse.json(
          { error: "Phone numbers are required for single messaging" },
          { status: 400 }
        )
      }
    }

    if (!campaignName || !campaignName.trim()) {
      return NextResponse.json(
        { error: "Campaign name is required" },
        { status: 400 }
      )
    }

    if (!message || !message.trim()) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      )
    }

    // Validate file type (only for bulk mode)
    if (mode === 'bulk' && file) {
      if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
        return NextResponse.json(
          { error: "Only XLSX and XLS files are allowed" },
          { status: 400 }
        )
      }
    }

    // Read and parse Excel file (only for bulk mode)
    let buffer: ArrayBuffer | null = null
    if (mode === 'bulk' && file) {
      buffer = await file.arrayBuffer()
    }

    // Only process Excel file for bulk mode
    let contacts: Contact[] = []
    if (mode === 'bulk' && buffer) {
      const workbook = XLSX.read(buffer, { type: "buffer" })
      const sheetName = workbook.SheetNames[0]
      const worksheet = workbook.Sheets[sheetName]
      const jsonData = XLSX.utils.sheet_to_json(worksheet) as any[]

      if (jsonData.length === 0) {
        return NextResponse.json(
          { error: "Excel file is empty" },
          { status: 400 }
        )
      }

      // Extract contacts (first column: name, second column: phone)
      contacts = jsonData.map((row, index) => {
      const name = row[Object.keys(row)[0]]?.toString().trim()
      const phone = row[Object.keys(row)[1]]?.toString().trim()

      if (!name || !phone) {
        throw new Error(`Row ${index + 1}: Name and phone are required`)
      }

      // Basic phone number validation
      const cleanPhone = phone.replace(/\D/g, '')
      if (cleanPhone.length < 10) {
        throw new Error(`Row ${index + 1}: Invalid phone number`)
      }

      return {
        name,
        phone: cleanPhone
      }
      })
    }

    // Create campaign in database
    const campaign = await prisma.campaign.create({
      data: {
        name: campaignName,
        description: `${mode === 'single' ? 'Single' : 'Bulk'} WhatsApp campaign with ${mode === 'single' ? phoneNumbers.split('\n').filter(p => p.trim()).length : contacts.length} contacts`,
        userId: session.user.id,
        status: "ACTIVE"
      }
    })

    // Create contacts in database
    const contactData = contacts.map(contact => ({
      name: contact.name,
      phone: contact.phone,
      campaignId: campaign.id
    }))

    await prisma.contact.createMany({
      data: contactData
    })

    // Handle file uploads
    let excelFilePath = null
    let mediaFilePath = null

    // Save Excel file for bulk mode
    if (mode === 'bulk' && file) {
      const fileName = `${campaign.id}_${file.name}`
      const filePath = path.join(process.cwd(), 'public', 'uploads', 'campaigns', fileName)

      // Ensure directory exists
      await mkdir(path.dirname(filePath), { recursive: true })

      // Save file
      const fileBuffer = await file.arrayBuffer()
      await writeFile(filePath, Buffer.from(fileBuffer))

      excelFilePath = `/uploads/campaigns/${fileName}`
    }

    // Handle media file upload
    const mediaFile = formData.get("mediaFile") as File
    if (mediaFile) {
      const mediaFileName = `${campaign.id}_media_${mediaFile.name}`
      const mediaFilePathFull = path.join(process.cwd(), 'public', 'uploads', 'campaigns', mediaFileName)

      // Ensure directory exists
      await mkdir(path.dirname(mediaFilePathFull), { recursive: true })

      // Save media file
      const mediaBuffer = await mediaFile.arrayBuffer()
      await writeFile(mediaFilePathFull, Buffer.from(mediaBuffer))

      mediaFilePath = `/uploads/campaigns/${mediaFileName}`
    }

    // Create submission for admin review
    const submission = await prisma.submission.create({
      data: {
        userId: session.user.id,
        campaignId: campaign.id,
        message,
        url: url || null,
        callNumber: callNumber || null,
        buttonTypes: buttonTypes.length > 0 ? JSON.stringify(buttonTypes) : null,
        mediaFile: mediaFilePath,
        excelFile: excelFilePath,
        mode: mode,
        phoneNumbers: mode === 'single' ? phoneNumbers : null,
        status: "PENDING"
      }
    })

    // Send email notification to admins
    let emailSuccess = true;
    let emailMessage = "";
    try {
      const emailResult = await sendAdminNotification(
        campaignName,
        session.user.name || session.user.email || 'Unknown User',
        session.user.email || 'Unknown Email'
      );
      
      if (!emailResult.success) {
        emailSuccess = false;
        // Properly handle the message/error properties with type checking
        if ('message' in emailResult && emailResult.message) {
          emailMessage = emailResult.message;
        } else if ('error' in emailResult && emailResult.error) {
          emailMessage = emailResult.error;
        } else {
          emailMessage = 'Unknown email error';
        }
        console.warn('Failed to send admin notification email:', emailMessage);
      } else {
        console.log('Admin notification email sent successfully');
      }
    } catch (emailError) {
      emailSuccess = false;
      emailMessage = emailError instanceof Error ? emailError.message : 'Unknown error occurred while sending email';
      console.error('Failed to send admin notification email:', emailError);
    }

    return NextResponse.json({
      message: "Campaign created successfully",
      emailSuccess,
      emailMessage: emailSuccess ? "" : `Note: ${emailMessage}. The campaign was still created successfully.`,
      campaignId: campaign.id,
      contactCount: contacts.length
    })

  } catch (error) {
    console.error("Campaign upload error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    )
  }
}