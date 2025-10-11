"use client"

import React, { useState, useRef, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useSearchParams, useRouter } from "next/navigation"
import Link from "next/link"
import * as XLSX from 'xlsx'
import SignOut from "@/components/SignOut"

// Force client-side rendering to avoid session context issues during build
export const dynamic = 'force-dynamic'

interface Contact {
  name: string
  phone: string
}

interface CampaignData {
  contacts: Contact[]
  message: string
  url?: string
  callNumber?: string
}

interface ParsedExcelData {
  contacts: Contact[]
  errors: string[]
  totalRows: number
  validContacts: number
}

interface ReportData {
  totalSent: number
  successful: number
  timestamp: string
}

export default function Dashboard() {
  const { data: session } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [file, setFile] = useState<File | null>(null)
  const [excelFile, setExcelFile] = useState<File | null>(null)
  const [parsedExcelData, setParsedExcelData] = useState<ParsedExcelData | null>(null)
  const [campaignData, setCampaignData] = useState<CampaignData>({
    contacts: [],
    message: "",
    url: "",
    callNumber: ""
  })
  const [campaignName, setCampaignName] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [showContactsTable, setShowContactsTable] = useState(false)
  const [selectedMode, setSelectedMode] = useState<'single' | 'bulk'>('single')
  const [showSuccessPopup, setShowSuccessPopup] = useState(false)
  const [showReport, setShowReport] = useState(false)
  const [reportData, setReportData] = useState<ReportData | null>(null)
  const [phoneNumbers, setPhoneNumbers] = useState("")
  const [selectedButtonTypes, setSelectedButtonTypes] = useState<string[]>([])
  const [showFileUpload, setShowFileUpload] = useState(false)
  const [showButtonOptions, setShowButtonOptions] = useState(false)
  const [showPreview, setShowPreview] = useState(false)

  // Debug: Log state changes
  useEffect(() => {
    console.log('State changed:', { showFileUpload, showButtonOptions, selectedButtonTypes })
  }, [showFileUpload, showButtonOptions, selectedButtonTypes])

  const fileInputRef = useRef<HTMLInputElement>(null)

  // Auto-close success popup after 2 seconds
  useEffect(() => {
    if (showSuccessPopup) {
      const timer = setTimeout(() => {
        setShowSuccessPopup(false)
      }, 2000) // 2 seconds

      return () => clearTimeout(timer)
    }
  }, [showSuccessPopup])

  // Handle URL query parameter for mode selection
  useEffect(() => {
    const mode = searchParams.get('mode')
    if (mode === 'bulk') {
      setSelectedMode('bulk')
    } else {
      setSelectedMode('single')
    }
  }, [searchParams])

  const handleFileUpload = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validate campaign name
    if (!campaignName.trim()) {
      setError("Please enter a campaign name")
      return
    }

    // Validate message
    if (!campaignData.message.trim()) {
      setError("Please enter a message")
      return
    }

    // Mode-specific validation
    if (selectedMode === 'bulk') {
      if (!excelFile) {
        setError("Please upload an Excel file for bulk messaging")
        return
      }
    } else if (selectedMode === 'single') {
      if (!phoneNumbers.trim()) {
        setError("Please enter phone numbers for single messaging")
        return
      }
    }

    setLoading(true)
    setError("")
    setSuccess("")

    try {
      const formData = new FormData()
      formData.append("campaignName", campaignName)
      formData.append("message", campaignData.message)
      formData.append("url", campaignData.url || "")
      formData.append("callNumber", campaignData.callNumber || "")
      formData.append("mode", selectedMode)
      formData.append("buttonTypes", JSON.stringify(selectedButtonTypes))

      // Handle file uploads based on mode
      if (selectedMode === 'bulk' && excelFile) {
        formData.append("excelFile", excelFile)
      } else if (selectedMode === 'single' && phoneNumbers.trim()) {
        // For single mode, send phone numbers as a string
        formData.append("phoneNumbers", phoneNumbers.trim())
      }

      if (file) {
        formData.append("mediaFile", file)
      }

      const response = await fetch("/api/campaign/upload", {
        method: "POST",
        body: formData,
      })

      const data = await response.json()

      if (response.ok) {
        // Get the campaign report from the API response
        const campaignData = data

        // Calculate proper counts based on mode
        let totalSent = 0
        let successful = 0

        if (selectedMode === 'single' && phoneNumbers.trim()) {
          // For single mode, count actual phone numbers entered
          const phoneNumberList = phoneNumbers.split('\n').filter(phone => phone.trim())
          totalSent = phoneNumberList.length
          successful = 0 // Set to 0 initially - waiting for admin approval
        } else if (selectedMode === 'bulk') {
          // For bulk mode, use the API response
          totalSent = campaignData.contactCount || 0
          successful = 0 // Set to 0 initially - waiting for admin approval
        }

        const reportData: ReportData = {
          totalSent: totalSent,
          successful: successful,
          timestamp: new Date().toISOString()
        }

        setReportData(reportData)
        setShowSuccessPopup(true)
        setSuccess("✅ Campaign submitted successfully! ⏳ Waiting for admin approval. You'll be notified once approved.")

        // Reset form
        setCampaignData({
          contacts: [],
          message: "",
          url: "",
          callNumber: ""
        })
        setCampaignName("")
        setFile(null)
        setExcelFile(null)
        setParsedExcelData(null)
        setShowContactsTable(false)
        setPhoneNumbers("")
        setSelectedButtonTypes([])
        setShowFileUpload(false)
        setShowButtonOptions(false)
      } else {
        setError(data.error || "Upload failed")
      }
    } catch (error) {
      setError("An error occurred")
    } finally {
      setLoading(false)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      setFile(selectedFile)
      setShowFileUpload(true)
      setShowButtonOptions(true)
      setError("")
      console.log("File selected, showButtonOptions set to true")
    }
  }

  const handleAddImageClick = () => {
    setShowFileUpload(true)
    console.log("Add Image clicked, showFileUpload set to true")
  }

  const handleExcelFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      setExcelFile(selectedFile)
      setError("")
      parseExcelFile(selectedFile)
    }
  }

  const parseExcelFile = async (file: File) => {
    try {
      setLoading(true)
      const data = await file.arrayBuffer()
      const workbook = XLSX.read(data, { type: 'array' })
      const sheetName = workbook.SheetNames[0]
      const worksheet = workbook.Sheets[sheetName]
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 })

      // Parse contacts from Excel data
      const contacts: Contact[] = []
      const errors: string[] = []

      jsonData.slice(1).forEach((row: any, index: number) => {
        if (row && row.length >= 2) {
          const name = row[0]?.toString().trim()
          const phone = row[1]?.toString().trim()

          if (name && phone) {
            // Basic phone number validation
            const cleanPhone = phone.replace(/[^\d]/g, '')
            if (cleanPhone.length >= 10) {
              contacts.push({
                name: name,
                phone: cleanPhone
              })
            } else {
              errors.push(`Row ${index + 2}: Invalid phone number "${phone}"`)
            }
          } else {
            errors.push(`Row ${index + 2}: Missing name or phone number`)
          }
        }
      })

      setParsedExcelData({
        contacts,
        errors,
        totalRows: jsonData.length - 1,
        validContacts: contacts.length
      })

      if (contacts.length > 0) {
        setCampaignData(prev => ({
          ...prev,
          contacts: [...prev.contacts, ...contacts]
        }))
        setShowContactsTable(true)
      }

      if (errors.length > 0) {
        setError(`Excel parsing completed with ${errors.length} errors. Check the details below.`)
      } else {
        setSuccess(`Successfully parsed ${contacts.length} contacts from Excel file.`)
      }
    } catch (err) {
      setError("Failed to parse Excel file. Please ensure it's a valid .xlsx or .xls file.")
      console.error("Excel parsing error:", err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-200/20 to-green-200/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-green-200/20 to-blue-200/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-blue-100/10 to-green-100/10 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>

      {/* Header (fixed) */}
      <header className="bg-white/80 backdrop-blur-md shadow-sm border-b border-white/20 fixed top-0 left-0 right-0 z-50 h-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center group">
              <Link href="/" className="flex items-center">
                <img
                  src="/logo.png"
                  alt="Zapra Logo"
                  className="ml-3 h-8 object-contain"
                />
              </Link>

              <div className="ml-4 px-3 py-1 bg-gray-50 rounded-full border border-gray-200 flex items-center gap-2 hidden sm:flex">
                <span className="text-xs font-medium text-gray-600">Powered by</span>
                <img
                  src="https://www.designdelivergrow.store/ilogo.png"
                  alt="Design Deliver Grow Logo"
                  className="w-5 h-5 object-contain"
                />
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600 hidden md:block">
                Welcome, <span className="font-medium">{session?.user?.email}</span>
              </div>
              <Link
                href="/dashboard/reports"
                className="bg-gradient-to-r from-gray-600 to-gray-700 text-white px-4 py-2 rounded-xl hover:from-gray-700 hover:to-gray-800 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl text-sm font-medium hidden md:inline-block"
              >
                📊 View Reports
              </Link>
              <div className="hidden md:block">
                <SignOut />
              </div>
            </div>
          </div>
        </div>
      </header>
      
      {/* Push page content below fixed header by adding top padding */}
      <div className="flex pt-20">
        {/* Fixed Sidebar beneath the header - hidden on mobile */}
        <aside className="fixed left-0 top-20 bottom-0 w-56 bg-white border-r border-gray-200 shadow-sm overflow-auto hidden md:block">
          <div className="p-3">
            {/* Menu Header */}
            <div className="bg-blue-100 border-l-4 border-blue-500 p-3 mb-3 rounded-r">
              <h3 className="font-semibold text-blue-800 text-sm">
                Zapra Menu
              </h3>
            </div>

            {/* Navigation Menu */}
            <nav className="space-y-1">
              <Link href="/dashboard" className="block">
                <div className="bg-gray-100 text-gray-700 p-2 rounded text-sm hover:bg-gray-200 active:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-200 transition-colors duration-200 cursor-pointer">
                  <div className="flex items-center">
                    <span className="mr-2">📝</span>
                    <span>Compose Zapra</span>
                  </div>
                </div>
              </Link>

              <Link href="/dashboard?mode=bulk" className="block mt-2">
                <div className="bg-gray-100 text-gray-700 p-2 rounded text-sm hover:bg-gray-200 active:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-200 transition-colors duration-200 cursor-pointer">
                  <div className="flex items-center">
                    <span className="mr-2">📝</span>
                    <span>Compose Zapra Bulk</span>
                  </div>
                </div>
              </Link>

              {/* Divider */}
              <div className="border-t border-gray-200 my-3"></div>

              {/* Help & Information Section */}
              <div className="mb-2">
                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-2 mb-2">
                  Help
                </h4>
              </div>
              <Link href="/contact" className="block mt-1">
                <div className="bg-gray-50 text-gray-700 p-2 rounded text-sm hover:bg-gray-100 active:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-200 transition-colors duration-200 cursor-pointer">
                  <div className="flex items-center">
                    <span className="mr-2">📞</span>
                    <span>Contact Support</span>
                  </div>
                </div>
              </Link>
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8 relative z-10 ml-0 md:ml-56 w-full">
          {/* Page Title */}
          <div className="text-center mb-8 animate-fade-in-up">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              {selectedMode === 'bulk' ? 'Send Bulk WhatsApp' : 'Send WhatsApp Messages'}
            </h1>
            <p className="text-xl text-gray-600">
              Create and send your WhatsApp campaign with ease
            </p>
          </div>

          {/* Error/Success Messages */}
          {error && (
            <div className="mb-6 bg-red-50/80 backdrop-blur-sm border border-red-200 text-red-700 px-6 py-4 rounded-2xl animate-shake">
              <div className="flex items-center">
                <svg className="w-5 h-5 mr-3 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {error}
              </div>
            </div>
          )}

          {success && (
            <div className="mb-6 bg-green-50/80 backdrop-blur-sm border border-green-200 text-green-700 px-6 py-4 rounded-2xl">
              <div className="flex items-center">
                <svg className="w-5 h-5 mr-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                {success}
              </div>
            </div>
          )}

          {/* Mode Instructions */}
          <div className="mb-8 p-6 bg-blue-50/80 backdrop-blur-sm border border-blue-200/50 rounded-3xl animate-fade-in-up delay-200">
            <div className="flex items-center mb-3">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mr-3">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-blue-900">
                {selectedMode === 'bulk' ? 'Bulk Mode Instructions' : 'Single Mode Instructions'}
              </h3>
            </div>
            <p className="text-blue-800">
              {selectedMode === 'bulk'
                ? 'Upload an Excel file with contacts and enter your message below.'
                : 'Enter phone numbers (one per line) and your message below.'
              }
            </p>
          </div>

          {/* Main Form Card */}
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl p-10 border border-white/20 animate-fade-in-up delay-400">
            <form onSubmit={handleFileUpload} className="space-y-8">
              {/* Campaign Name Input */}
              <div className="space-y-2">
                <label className="block text-lg font-semibold text-gray-900 flex items-center">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                  Campaign Name <span className="text-red-500 ml-1">*</span>
                </label>
                <input
                  type="text"
                  className="w-full border-2 border-gray-200/50 rounded-2xl p-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 text-lg bg-white/60 backdrop-blur-sm transition-all duration-300 hover:bg-white/80"
                  placeholder="Enter a name for your campaign (e.g., Welcome Message, Product Launch)"
                  value={campaignName}
                  onChange={(e) => setCampaignName(e.target.value)}
                  required
                />
                <p className="text-sm text-gray-500 ml-1">
                  Give your campaign a descriptive name to easily identify it in reports
                </p>
              </div>

              {/* Phone Numbers Input - Single Mode Only */}
              {selectedMode === 'single' && (
                <div className="space-y-2">
                  <label className="block text-lg font-semibold text-gray-900 flex items-center">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                    Enter Phone Numbers (Without +91 - One by One)
                  </label>
                  <textarea
                    rows={6}
                    className="w-full border-2 border-gray-200/50 rounded-2xl p-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 text-lg bg-white/60 backdrop-blur-sm transition-all duration-300 hover:bg-white/80"
                    placeholder="Enter phone numbers, one per line..."
                    value={phoneNumbers}
                    onChange={(e) => setPhoneNumbers(e.target.value)} 
                    required
                  />
                </div>
              )}

              {/* Message Input */}
              <div className="space-y-2">
                <label className="block text-lg font-semibold text-gray-900 flex items-center">
                  <div className="w-2 h-2 bg-purple-500 rounded-full mr-3"></div>
                  Enter Message <span className="text-red-500 ml-1">*</span>
                </label>
                <textarea
                  rows={6}
                  className="w-full border-2 border-gray-200/50 rounded-2xl p-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 text-lg bg-white/60 backdrop-blur-sm transition-all duration-300 hover:bg-white/80"
                  placeholder="Enter your message..."
                  value={campaignData.message}
                  onChange={(e) =>
                    setCampaignData({ ...campaignData, message: e.target.value })
                  }
                  required
                />
              </div>

              {/* Excel File Upload - Bulk Mode Only */}
              {selectedMode === 'bulk' && (
                <div className="space-y-2">
                  <label className="block text-lg font-semibold text-gray-900 flex items-center">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full mr-3"></div>
                    Upload Excel File (Contacts List)
                  </label>
                  <div className="relative">
                    <input
                      type="file"
                      ref={fileInputRef}
                      className="w-full border-2 border-gray-200/50 rounded-2xl p-4 bg-white/60 backdrop-blur-sm file:mr-4 file:py-3 file:px-6 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-gradient-to-r file:from-emerald-500 file:to-emerald-600 file:text-white hover:file:from-emerald-600 hover:file:to-emerald-700 file:transition-all file:duration-300 file:shadow-lg hover:file:shadow-xl"
                      accept=".xlsx,.xls"
                      onChange={handleExcelFileChange}
                    />
                  </div>
                  <p className="text-sm text-gray-500 ml-1">
                    Upload Excel file with columns: Name (Column A), Phone (Column B)
                  </p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-4 justify-center">
                <button
                  type="button"
                  onClick={handleAddImageClick}
                  className="flex items-center bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-2xl hover:from-green-600 hover:to-green-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl font-medium"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Add Image
                </button>

                <button
                  type="button"
                  onClick={() => setShowPreview(true)}
                  disabled={!campaignName.trim() || (!campaignData.message.trim() && !file)}
                  className="flex items-center bg-gradient-to-r from-purple-500 to-purple-600 text-white px-6 py-3 rounded-2xl hover:from-purple-600 hover:to-purple-700 focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl font-medium"
                  title={!campaignName.trim() ? "Add a campaign name to preview" : "Preview your WhatsApp message"}
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  Preview Message
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowButtonOptions(!showButtonOptions)
                    console.log('Debug button clicked, showButtonOptions:', !showButtonOptions)
                  }}
                  className="flex items-center bg-gradient-to-r from-orange-500 to-orange-600 text-white px-6 py-3 rounded-2xl hover:from-orange-600 hover:to-orange-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl font-medium"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
                  </svg>
                  Add Buttons
                </button>
              </div>

              {/* File Upload - Show only when Add Image is clicked */}
              {showFileUpload && (
                <div className="space-y-2 animate-fade-in-up">
                  <label className="block text-lg font-semibold text-gray-900 flex items-center">
                    <div className="w-2 h-2 bg-indigo-500 rounded-full mr-3"></div>
                    Upload File (Picture/Video/PDF)
                  </label>
                  <input
                    type="file"
                    className="w-full border-2 border-gray-200/50 rounded-2xl p-4 bg-white/60 backdrop-blur-sm file:mr-4 file:py-3 file:px-6 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-gradient-to-r file:from-blue-500 file:to-blue-600 file:text-white hover:file:from-blue-600 hover:file:to-blue-700 file:transition-all file:duration-300 file:shadow-lg hover:file:shadow-xl"
                    accept=".jpg,.jpeg,.png,.mp4,.pdf"
                    onChange={handleFileChange}
                  />
                </div>
              )}

              {/* Button Type Selection - Show only after clicking add buttons */}
              {showButtonOptions && (
                <div className="space-y-6 animate-fade-in-up">
                  <div>
                    <label className="block text-lg font-semibold text-gray-900 flex items-center mb-4">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full mr-3"></div>
                      Button Types (Select up to 2)
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {[
                        { type: 'url', label: 'URL Button', icon: '🔗', color: 'from-blue-500 to-blue-600' },
                        { type: 'call', label: 'Call Button', icon: '📞', color: 'from-green-500 to-green-600' },
                        { type: 'quick_reply', label: 'Quick Reply', icon: '💬', color: 'from-purple-500 to-purple-600' }
                      ].map((btn) => (
                        <label key={btn.type} className={`flex items-center p-4 rounded-2xl border-2 cursor-pointer transition-all duration-300 ${
                          selectedButtonTypes.includes(btn.type)
                            ? 'border-blue-500 bg-blue-50/80'
                            : 'border-gray-200/50 bg-white/60 hover:bg-white/80'
                        }`}>
                          <input
                            type="checkbox"
                            checked={selectedButtonTypes.includes(btn.type)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                if (selectedButtonTypes.length < 2) {
                                  setSelectedButtonTypes([...selectedButtonTypes, btn.type])
                                }
                              } else {
                                setSelectedButtonTypes(selectedButtonTypes.filter(type => type !== btn.type))
                              }
                            }}
                            className="mr-3 w-5 h-5 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                          />
                          <div className={`w-8 h-8 bg-gradient-to-r ${btn.color} rounded-xl flex items-center justify-center mr-3 shadow-lg`}>
                            <span className="text-white text-sm">{btn.icon}</span>
                          </div>
                          <span className="font-medium text-gray-900">{btn.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Conditional Button Inputs */}
                  {selectedButtonTypes.includes('url') && (
                    <div className="space-y-2">
                      <label className="block text-lg font-semibold text-gray-900 flex items-center">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                        URL Button
                      </label>
                      <input
                        type="url"
                        className="w-full border-2 border-gray-200/50 rounded-2xl p-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 text-lg bg-white/60 backdrop-blur-sm transition-all duration-300 hover:bg-white/80"
                        placeholder="Enter URL"
                        value={campaignData.url || ''}
                        onChange={(e) => setCampaignData({ ...campaignData, url: e.target.value })}
                      />
                    </div>
                  )}

                  {selectedButtonTypes.includes('call') && (
                    <div className="space-y-2">
                      <label className="block text-lg font-semibold text-gray-900 flex items-center">
                        <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                        Call Button
                      </label>
                      <input
                        type="tel"
                        className="w-full border-2 border-gray-200/50 rounded-2xl p-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 text-lg bg-white/60 backdrop-blur-sm transition-all duration-300 hover:bg-white/80"
                        placeholder="Enter phone number"
                        value={campaignData.callNumber || ''}
                        onChange={(e) => setCampaignData({ ...campaignData, callNumber: e.target.value })}
                      />
                    </div>
                  )}

                  {selectedButtonTypes.includes('quick_reply') && (
                    <div className="space-y-2">
                      <label className="block text-lg font-semibold text-gray-900 flex items-center">
                        <div className="w-2 h-2 bg-purple-500 rounded-full mr-3"></div>
                        Quick Reply Button
                      </label>
                      <input
                        type="text"
                        className="w-full border-2 border-gray-200/50 rounded-2xl p-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 text-lg bg-white/60 backdrop-blur-sm transition-all duration-300 hover:bg-white/80"
                        placeholder="Enter quick reply text"
                        value={campaignData.callNumber || ''}
                        onChange={(e) => setCampaignData({ ...campaignData, callNumber: e.target.value })}
                      />
                    </div>
                  )}

                  {/* Unsubscribe Button (Default) */}
                  <div className="space-y-2">
                    <label className="block text-lg font-semibold text-gray-900 flex items-center">
                      <div className="w-2 h-2 bg-red-500 rounded-full mr-3"></div>
                      Unsubscribe Button (Default Option)
                    </label>
                    <input
                      type="text"
                      className="w-full border-2 border-gray-200/50 rounded-2xl p-4 text-gray-500 text-lg bg-gray-100/60 backdrop-blur-sm"
                      placeholder="unsubscribed"
                      disabled
                    />
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <div className="text-center pt-8">
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-gradient-to-r from-blue-600 to-green-600 text-white px-12 py-4 rounded-2xl hover:from-blue-700 hover:to-green-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 shadow-2xl hover:shadow-3xl font-bold text-xl"
                >
                  {loading ? (
                    <div className="flex items-center justify-center">
                      <svg className="animate-spin -ml-1 mr-3 h-6 w-6 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Sending...
                    </div>
                  ) : (
                    <div className="flex items-center justify-center">
                      <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                      Send Campaign
                    </div>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Parsed Contacts Table */}
          {showContactsTable && parsedExcelData && (
            <div className="mt-8 bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/20 animate-fade-in-up">
              <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                <div className="w-3 h-3 bg-emerald-500 rounded-full mr-4"></div>
                Parsed Contacts ({parsedExcelData.contacts.length} valid contacts)
              </h3>

              {parsedExcelData.errors.length > 0 && (
                <div className="mb-6 bg-yellow-50/80 backdrop-blur-sm border border-yellow-200 text-yellow-700 px-6 py-4 rounded-2xl">
                  <h4 className="font-semibold mb-3 flex items-center">
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                    Parsing Errors:
                  </h4>
                  <ul className="list-disc list-inside text-sm space-y-1">
                    {parsedExcelData.errors.map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="bg-white/60 backdrop-blur-sm border border-gray-200/50 rounded-2xl overflow-hidden shadow-lg">
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead className="bg-gradient-to-r from-blue-50 to-green-50">
                      <tr>
                        <th className="px-8 py-4 text-left text-sm font-bold text-gray-900 uppercase tracking-wider">
                          Name
                        </th>
                        <th className="px-8 py-4 text-left text-sm font-bold text-gray-900 uppercase tracking-wider">
                          Phone Number
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200/50">
                      {parsedExcelData.contacts.map((contact, index) => (
                        <tr key={index} className="hover:bg-blue-50/50 transition-colors duration-200">
                          <td className="px-8 py-4 whitespace-nowrap text-lg font-medium text-gray-900">
                            {contact.name}
                          </td>
                          <td className="px-8 py-4 whitespace-nowrap text-lg text-gray-700 font-mono">
                            {contact.phone}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                <div className="bg-blue-50/80 rounded-2xl p-4">
                  <div className="text-2xl font-bold text-blue-600">{parsedExcelData.totalRows}</div>
                  <div className="text-sm text-blue-700">Total Rows Processed</div>
                </div>
                <div className="bg-green-50/80 rounded-2xl p-4">
                  <div className="text-2xl font-bold text-green-600">{parsedExcelData.validContacts}</div>
                  <div className="text-sm text-green-700">Valid Contacts</div>
                </div>
                <div className="bg-red-50/80 rounded-2xl p-4">
                  <div className="text-2xl font-bold text-red-600">{parsedExcelData.errors.length}</div>
                  <div className="text-sm text-red-700">Errors Found</div>
                </div>
              </div>
            </div>
          )}

          {/* Success Popup Modal */}
          {showSuccessPopup && reportData && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
              <div className="bg-white/90 backdrop-blur-xl rounded-3xl p-8 max-w-md w-full shadow-2xl border border-white/20 animate-fade-in-up">
                <div className="text-center">
                  <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-6">
                    <svg className="h-8 w-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">Messages Sent Successfully!</h3>
                  <p className="text-gray-600 mb-8">
                    Your WhatsApp campaign has been processed successfully.
                  </p>

                  {/* Approval Timing Message */}
                  <div className="bg-yellow-50/80 backdrop-blur-sm border border-yellow-200 rounded-2xl p-4 mb-6">
                    <div className="flex items-center">
                      <svg className="w-5 h-5 mr-3 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <div>
                        <h4 className="font-bold text-yellow-800">Admin Approval Notice</h4>
                        <p className="text-yellow-700 text-sm mt-1">
                          Your campaign is awaiting admin approval. This process typically takes up to 1 hour. 
                          You can wait and explore our platform or come back later to check the status.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Report Summary */}
                  <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-2xl p-6 mb-8">
                    <h4 className="text-lg font-bold text-gray-900 mb-4">
                      {selectedMode === 'single' ? 'Single Message Report' : 'Campaign Report'}
                    </h4>
                    <div className="grid grid-cols-2 gap-6 text-center">
                      <div>
                        <div className="text-3xl font-bold text-blue-600">{reportData.totalSent}</div>
                        <div className="text-sm text-blue-700">
                          {selectedMode === 'single' ? 'Message Sent' : 'Total Sent'}
                        </div>
                      </div>
                      <div>
                        <div className="text-3xl font-bold text-yellow-600">{reportData.successful}</div>
                        <div className="text-sm text-gray-600">
                          Pending Approval
                        </div>
                      </div>
                    </div>

                    {/* Single Mode Specific Info */}
                    {selectedMode === 'single' && phoneNumbers && (
                      <div className="mt-6 pt-4 border-t border-gray-200">
                        <div className="text-sm text-gray-600 mb-2">Phone Numbers Sent To:</div>
                        <div className="text-sm font-mono bg-white/80 p-3 rounded-xl border max-h-20 overflow-y-auto">
                          {phoneNumbers.split('\n').filter(phone => phone.trim()).map((phone, index) => (
                            <div key={index} className="text-gray-800">
                              {index + 1}. {phone.trim()}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="mt-6 pt-4 border-t border-gray-200">
                      <div className="text-sm text-gray-500">
                        Sent on: {new Date(reportData.timestamp).toLocaleString()}
                      </div>
                    </div>
                  </div>

                  <div className="text-center">
                    <p className="text-sm text-gray-500">
                      This popup will close automatically in 2 seconds...
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Detailed Report Modal */}
          {showReport && reportData && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
              <div className="bg-white/90 backdrop-blur-xl rounded-3xl p-8 max-w-2xl w-full max-h-[80vh] overflow-y-auto shadow-2xl border border-white/20">
                <div className="flex justify-between items-center mb-8">
                  <h3 className="text-2xl font-bold text-gray-900">
                    {selectedMode === 'single' ? 'Single Message Report' : 'Campaign Report Details'}
                  </h3>
                  <button
                    onClick={() => setShowReport(false)}
                    className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-xl transition-colors duration-300"
                  >
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                  </button>
                </div>

                <div className="space-y-8">
                  {/* Single Mode Specific Information */}
                  {selectedMode === 'single' && (
                    <div className="bg-blue-50/80 backdrop-blur-sm border border-blue-200 rounded-2xl p-6">
                      <h4 className="text-lg font-bold text-blue-900 mb-4">Single Message Details</h4>
                      <div className="space-y-3 text-sm">
                        <div className="flex justify-between">
                          <span className="text-blue-700 font-medium">Mode:</span>
                          <span className="font-bold text-blue-900">Single Contact</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-blue-700 font-medium">Phone Numbers:</span>
                          <span className="font-bold text-blue-900">{phoneNumbers.split('\n').filter(p => p.trim()).length} contact(s)</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-blue-700 font-medium">Message Length:</span>
                          <span className="font-bold text-blue-900">{campaignData.message.length} characters</span>
                        </div>
                      </div>

                      {/* Show actual phone numbers */}
                      <div className="mt-6 pt-4 border-t border-blue-200">
                        <div className="text-sm text-blue-700 mb-3 font-medium">Phone Numbers Sent To:</div>
                        <div className="bg-white/80 p-4 rounded-xl border max-h-32 overflow-y-auto">
                          <div className="space-y-2 text-sm font-mono">
                            {phoneNumbers.split('\n').filter(phone => phone.trim()).map((phone, index) => (
                              <div key={index} className="text-gray-800 bg-gray-50 p-2 rounded-lg">
                                {index + 1}. {phone.trim()}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Summary Stats */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-2xl border border-blue-200/50">
                      <div className="text-3xl font-bold text-blue-600 mb-2">{reportData.totalSent}</div>
                      <div className="text-sm text-blue-600 font-medium">
                        {selectedMode === 'single' ? 'Message Sent' : 'Total Messages'}
                      </div>
                    </div>
                    <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 p-6 rounded-2xl border border-yellow-200/50">
                      <div className="text-3xl font-bold text-yellow-600 mb-2">{reportData.successful}</div>
                      <div className="text-sm text-yellow-600 font-medium">
                        Pending Approval
                      </div>
                    </div>
                  </div>

                  {/* Success Rate */}
                  <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-6 rounded-2xl border border-gray-200/50">
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-lg font-bold text-gray-700">
                        {selectedMode === 'single' ? 'Delivery Status' : 'Success Rate'}
                      </span>
                      <span className="text-sm text-gray-600 bg-yellow-100 px-3 py-1 rounded-full font-medium">
                        ⏳ Pending Approval
                      </span>
                    </div>
                    {selectedMode !== 'single' && (
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                          className="bg-gradient-to-r from-green-400 to-green-600 h-3 rounded-full transition-all duration-500"
                          style={{ width: `${(reportData.successful / reportData.totalSent) * 100}%` }}
                        ></div>
                      </div>
                    )}
                  </div>

                  {/* Single Mode Contact Details */}
                  {selectedMode === 'single' && phoneNumbers && (
                    <div className="border-t border-gray-200 pt-6">
                      <h4 className="text-lg font-bold text-gray-900 mb-4">Contact Information</h4>
                      <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-6">
                        <div className="space-y-3 text-sm">
                          {phoneNumbers.split('\n').filter(phone => phone.trim()).map((phone, index) => (
                            <div key={index} className="flex justify-between items-center py-2 px-4 bg-white rounded-lg">
                              <span className="text-gray-600 font-medium">Contact {index + 1}:</span>
                              <span className="font-mono text-gray-900 font-bold">{phone.trim()}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Campaign Details */}
                  <div className="border-t border-gray-200 pt-6">
                    <h4 className="text-lg font-bold text-gray-900 mb-4">
                      {selectedMode === 'single' ? 'Message Information' : 'Campaign Information'}
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                        <span className="text-gray-600 font-medium">Total Sent:</span>
                        <span className="font-bold text-gray-900">{reportData.totalSent}</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                        <span className="text-gray-600 font-medium">
                          {selectedMode === 'single' ? 'Delivered:' : 'Successful:'}
                        </span>
                        <span className="font-bold text-green-600">{reportData.successful}</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                        <span className="text-gray-600 font-medium">Timestamp:</span>
                        <span className="font-bold text-gray-900">{new Date(reportData.timestamp).toLocaleString()}</span>
                      </div>
                      {selectedMode === 'single' && (
                        <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                          <span className="text-gray-600 font-medium">Status:</span>
                          <span className="font-bold text-yellow-600">
                            ⏳ Pending Admin Approval
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
                    <button
                      onClick={() => setShowReport(false)}
                      className="px-6 py-3 text-sm font-medium text-gray-700 bg-white/80 border border-gray-200 rounded-2xl hover:bg-white transition-all duration-300"
                    >
                      Close
                    </button>
                    <button
                      onClick={() => {
                        // Export report to Excel
                        const phoneNumberList = phoneNumbers.split('\n').filter(p => p.trim())

                        const exportData = [
                          [selectedMode === 'single' ? 'Single Message Report' : 'Campaign Report Summary'],
                          [''],
                          ['Campaign Name', campaignName],
                          ['Mode', selectedMode === 'single' ? 'Single Contact' : 'Bulk Campaign'],
                          ['Total Messages', reportData.totalSent],
                          ['Successful Messages', reportData.successful],
                          ['Success Rate', selectedMode === 'single'
                            ? 'Pending Approval'
                            : 'Pending Approval'
                          ],
                          ['Timestamp', new Date(reportData.timestamp).toLocaleString()],
                          [''],
                          ['Message Details'],
                          ['Message Length', campaignData.message.length + ' characters'],
                          ['Has Media File', file ? 'Yes' : 'No'],
                          ['Button Types', selectedButtonTypes.length > 0 ? selectedButtonTypes.join(', ') : 'None'],
                          [''],
                          ['Contact Information'],
                          ['Total Contacts', phoneNumberList.length],
                          ['Phone Numbers', ...phoneNumberList.map((phone, index) => [`${index + 1}. ${phone.trim()}`, ''])].flat().filter(item => item !== ''),
                          [''],
                          ['Generated On', new Date().toLocaleString()]
                        ]

                        const wb = XLSX.utils.book_new()
                        const ws = XLSX.utils.aoa_to_sheet(exportData)
                        XLSX.utils.book_append_sheet(wb, ws, selectedMode === 'single' ? 'Single Message Report' : 'Campaign Report')
                        XLSX.writeFile(wb, `${selectedMode}-report-${new Date().toISOString().split('T')[0]}.xlsx`)
                      }}
                      className="px-6 py-3 text-sm font-bold text-white bg-gradient-to-r from-blue-600 to-green-600 border border-transparent rounded-2xl hover:from-blue-700 hover:to-green-700 transition-all duration-300 shadow-lg hover:shadow-xl"
                    >
                      Export Report
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* WhatsApp Message Preview Modal */}
          {showPreview && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
              <div className="bg-white/90 backdrop-blur-xl rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-white/20">
                <div className="flex justify-between items-center p-6 border-b border-gray-200/50">
                  <h3 className="text-xl font-bold text-gray-900">WhatsApp Message Preview</h3>
                  <button
                    onClick={() => setShowPreview(false)}
                    className="text-gray-400 hover:text-gray-600 transition-colors duration-300 p-2 hover:bg-gray-100 rounded-xl"
                  >
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                  </button>
                </div>

                <div className="p-6">
                  {/* WhatsApp-like message container */}
                  <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-3xl p-6 max-w-sm mx-auto shadow-lg border border-green-200/50">
                    {/* Header */}
                    <div className="flex items-center mb-4 pb-3 border-b border-green-200">
                      <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-green-600 rounded-full flex items-center justify-center mr-3 shadow-lg">
                        <span className="text-white text-sm font-bold">W</span>
                      </div>
                      <div>
                        <div className="text-sm font-bold text-gray-900">WhatsApp Business</div>
                        <div className="text-xs text-gray-600">Business Account</div>
                      </div>
                    </div>

                    {/* Message Content */}
                    <div className="space-y-4">
                      {/* Image Preview */}
                      {file && (
                        <div className="rounded-2xl overflow-hidden bg-white shadow-md">
                          {file.type.startsWith('image/') ? (
                            <img
                              src={URL.createObjectURL(file)}
                              alt="Preview"
                              className="w-full h-48 object-cover"
                            />
                          ) : (
                            <div className="w-full h-48 flex items-center justify-center bg-gray-100">
                              <div className="text-center">
                                <div className="text-4xl mb-2">📎</div>
                                <div className="text-sm text-gray-600">{file.name}</div>
                                <div className="text-xs text-gray-500">{file.type}</div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Campaign Name */}
                      {campaignName && (
                        <div className="bg-white/80 rounded-2xl p-3 shadow-sm">
                          <p className="text-gray-700 text-sm font-semibold">Campaign: {campaignName}</p>
                        </div>
                      )}

                      {/* Message Text */}
                      {campaignData.message && (
                        <div className="bg-white rounded-2xl p-4 shadow-md">
                          <p className="text-gray-800 text-sm whitespace-pre-wrap leading-relaxed">{campaignData.message}</p>
                        </div>
                      )}

                      {/* Interactive Buttons */}
                      {selectedButtonTypes.length > 0 && (
                        <div className="space-y-2">
                          {selectedButtonTypes.includes('url') && campaignData.url && (
                            <button className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm py-3 px-4 rounded-2xl hover:from-blue-600 hover:to-blue-700 transition-all duration-300 shadow-lg font-medium">
                              🔗 {campaignData.url.length > 30 ? campaignData.url.substring(0, 30) + '...' : campaignData.url}
                            </button>
                          )}

                          {selectedButtonTypes.includes('call') && campaignData.callNumber && (
                            <button className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white text-sm py-3 px-4 rounded-2xl hover:from-green-600 hover:to-green-700 transition-all duration-300 shadow-lg font-medium">
                              📞 Call {campaignData.callNumber}
                            </button>
                          )}

                          {selectedButtonTypes.includes('quick_reply') && campaignData.callNumber && (
                            <button className="w-full bg-gradient-to-r from-gray-500 to-gray-600 text-white text-sm py-3 px-4 rounded-2xl hover:from-gray-600 hover:to-gray-700 transition-all duration-300 shadow-lg font-medium">
                              💬 {campaignData.callNumber}
                            </button>
                          )}
                        </div>
                      )}

                      {/* Unsubscribe Button (Default) */}
                      <div className="pt-3 border-t border-green-200">
                        <button className="w-full bg-red-100 text-red-700 text-xs py-3 px-4 rounded-2xl border border-red-200 hover:bg-red-200 transition-colors duration-300 font-medium">
                          🚫 Unsubscribe
                        </button>
                      </div>

                      {/* Timestamp */}
                      <div className="text-xs text-gray-500 text-center pt-2">
                        {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200/50 mt-6">
                    <button
                      onClick={() => setShowPreview(false)}
                      className="px-6 py-3 text-sm font-medium text-gray-700 bg-white/80 border border-gray-200 rounded-2xl hover:bg-white transition-all duration-300"
                    >
                      Close Preview
                    </button>
                    <button
                      onClick={() => {
                        setShowPreview(false)
                        // Auto-submit after preview
                        const submitButton = document.querySelector('button[type="submit"]') as HTMLButtonElement
                        if (submitButton) {
                          submitButton.click()
                        }
                      }}
                      className="px-6 py-3 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-green-600 border border-transparent rounded-2xl hover:from-blue-700 hover:to-green-700 transition-all duration-300 shadow-lg hover:shadow-xl"
                    >
                      Send Message
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-50">
        <div className="flex justify-around items-center py-3">
          <Link href="/" className="flex flex-col items-center text-gray-600 hover:text-blue-600 transition-colors">
            <span className="text-xl">📝</span>
            <span className="text-xs mt-1">Zapra</span>
          </Link>
          
          <Link href="/dashboard?mode=bulk" className="flex flex-col items-center text-gray-600 hover:text-blue-600 transition-colors">
            <span className="text-xl">📦</span>
            <span className="text-xs mt-1">Bulk</span>
          </Link>
          
          <Link href="/contact" className="flex flex-col items-center text-gray-600 hover:text-blue-600 transition-colors">
            <span className="text-xl">📞</span>
            <span className="text-xs mt-1">Help</span>
          </Link>
          
          <Link href="/dashboard/reports" className="flex flex-col items-center text-gray-600 hover:text-blue-600 transition-colors">
            <span className="text-xl">📊</span>
            <span className="text-xs mt-1">Reports</span>
          </Link>
          
          <div className="flex flex-col items-center text-gray-600 hover:text-blue-600 transition-colors cursor-pointer">
            <SignOut />
            <span className="text-xs mt-1">Sign Out</span>
          </div>
        </div>
      </div>

      {/* Custom Styles */}
      <style jsx>{`
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        
        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out forwards;
        }
        
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
        
        .delay-200 { animation-delay: 200ms; }
        .delay-400 { animation-delay: 400ms; }
        .delay-500 { animation-delay: 500ms; }
        .delay-1000 { animation-delay: 1000ms; }
      `}</style>
    </div>
  )
}