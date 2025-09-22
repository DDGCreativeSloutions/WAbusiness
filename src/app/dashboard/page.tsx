"use client"

import React, { useState, useRef, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useSearchParams, useRouter } from "next/navigation"
import Link from "next/link"
import * as XLSX from 'xlsx'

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
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-semibold text-gray-800">
          {selectedMode === 'bulk' ? 'Send Bulk WA' : 'Send WA'}
        </h1>
        <Link
          href="/dashboard/reports"
          className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 transition-colors text-sm font-medium"
        >
          📊 View Reports
        </Link>
      </div>

      {error && (
        <div className="mb-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
          {success}
        </div>
      )}

      {/* Mode Instructions */}
      <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
        <p className="text-sm text-blue-800">
          <strong>{selectedMode === 'bulk' ? 'Bulk Mode:' : 'Single Mode:'}</strong>{' '}
          {selectedMode === 'bulk'
            ? 'Upload an Excel file with contacts and enter your message below.'
            : 'Enter phone numbers (one per line) and your message below.'
          }
        </p>
      </div>

      <form onSubmit={handleFileUpload} className="space-y-4">

        {/* Campaign Name Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Campaign Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            className="w-full border border-gray-300 rounded-md p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
            placeholder="Enter a name for your campaign (e.g., Welcome Message, Product Launch)"
            value={campaignName}
            onChange={(e) => setCampaignName(e.target.value)}
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            Give your campaign a descriptive name to easily identify it in reports
          </p>
        </div>

        {/* Phone Numbers Input - Single Mode Only */}
        {selectedMode === 'single' && (
            <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Enter Phone Numbers : ( Without 91 - One by One )
            </label>
            <textarea
              rows={4}
              className="w-full border border-gray-300 rounded-md p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
              placeholder="Enter phone numbers, one per line..."
              value={phoneNumbers}
              onChange={(e) => setPhoneNumbers(e.target.value)} required
            />
            </div>
        )}
          
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Enter Message :
          </label>
          <textarea
            rows={4}
              className="w-full border border-gray-300 rounded-md p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
            placeholder="Enter your message..."
            value={campaignData.message}
            onChange={(e) =>
              setCampaignData({ ...campaignData, message: e.target.value }) 
            }
          />
        </div>

        {/* Excel File Upload - Bulk Mode Only */}
        {selectedMode === 'bulk' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload Excel File : (Contacts List)
            </label>
            <input
              type="file"
              ref={fileInputRef}
              className="w-full border border-gray-300 rounded-md p-2 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
              accept=".xlsx,.xls"
              onChange={handleExcelFileChange}
            />
            <p className="text-xs text-gray-500 mt-1">
              Upload Excel file with columns: Name (Column A), Phone (Column B)
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex space-x-4">
          <button
            type="button"
            onClick={handleAddImageClick}
            className="bg-green-500 text-white px-4 py-2 rounded-md hover:bg-green-600 focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
          >
            Add Image
          </button>

          <button
            type="button"
            onClick={() => setShowPreview(true)}
            disabled={!campaignName.trim() || (!campaignData.message.trim() && !file)}
            className="bg-purple-500 text-white px-4 py-2 rounded-md hover:bg-purple-600 focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:bg-gray-300 disabled:cursor-not-allowed"
            title={!campaignName.trim() ? "Add a campaign name to preview" : "Preview your WhatsApp message"}
          >
            Preview Message
          </button>

          {/* Debug button to test state */}
          <button
            type="button"
            onClick={() => {
              setShowButtonOptions(!showButtonOptions)
              console.log('Debug button clicked, showButtonOptions:', !showButtonOptions)
            }}
            className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600"
          >
            add buttons
          </button>
        </div>

        {/* File Upload - Show only when Add Image is clicked */}
        {showFileUpload && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload File : (Picture/Video/Pdf)
            </label>
            <input
              type="file"
              className="w-full border border-gray-300 rounded-md p-2 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              accept=".jpg,.jpeg,.png,.mp4,.pdf"
              onChange={handleFileChange}
            />
          </div>
        )}

        {/* Button Type Selection - Show only after file upload */}
        {showButtonOptions && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Button Types (Select up to 2) - showButtonOptions: {showButtonOptions ? 'true' : 'false'}
            </label>
            <div className="space-y-2">
                <label className="flex items-center text-black">
                <input
                  type="checkbox"
                  checked={selectedButtonTypes.includes('url')}
                  onChange={(e) => {
                  if (e.target.checked) {
                    if (selectedButtonTypes.length < 2) {
                    setSelectedButtonTypes([...selectedButtonTypes, 'url'])
                    }
                  } else {
                    setSelectedButtonTypes(selectedButtonTypes.filter(type => type !== 'url'))
                  }
                  }}
                  className="mr-2"
                />
                URL Type
                </label>
                <label className="flex items-center text-black">
                <input
                  type="checkbox"
                  checked={selectedButtonTypes.includes('call')}
                  onChange={(e) => {
                  if (e.target.checked) {
                    if (selectedButtonTypes.length < 2) {
                    setSelectedButtonTypes([...selectedButtonTypes, 'call'])
                    }
                  } else {
                    setSelectedButtonTypes(selectedButtonTypes.filter(type => type !== 'call'))
                  }
                  }}
                  className="mr-2"
                />
                Call Type
                </label>
                <label className="flex items-center text-black">
                <input
                  type="checkbox"
                  checked={selectedButtonTypes.includes('quick_reply')}
                  onChange={(e) => {
                  if (e.target.checked) {
                    if (selectedButtonTypes.length < 2) {
                    setSelectedButtonTypes([...selectedButtonTypes, 'quick_reply'])
                    }
                  } else {
                    setSelectedButtonTypes(selectedButtonTypes.filter(type => type !== 'quick_reply'))
                  }
                  }}
                  className="mr-2"
                />
                Quick Reply Type
                </label>
            </div>
          </div>
        )}

        {/* Conditional Button Inputs - Show only after button type selection */}
        {showButtonOptions && selectedButtonTypes.includes('url') && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              URL Button
            </label>
            <input
              type="url"
              className="w-full border border-gray-300 rounded-md p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
              placeholder="Enter URL"
              value={campaignData.url || ''}
              onChange={(e) => setCampaignData({ ...campaignData, url: e.target.value })}
            />
          </div>
        )}

        {showButtonOptions && selectedButtonTypes.includes('call') && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Call Button
            </label>
            <input
              type="tel"
              className="w-full border border-gray-300 rounded-md p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
              placeholder="Enter phone number"
              value={campaignData.callNumber || ''}
              onChange={(e) => setCampaignData({ ...campaignData, callNumber: e.target.value })}
            />
          </div>
        )}

        {showButtonOptions && selectedButtonTypes.includes('quick_reply') && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Quick Reply Button
            </label>
            <input
              type="text"
              className="w-full border border-gray-300 rounded-md p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
              placeholder="Enter quick reply text"
              value={campaignData.callNumber || ''}
              onChange={(e) => setCampaignData({ ...campaignData, callNumber: e.target.value })}
            />
          </div>
        )}
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
            UnSubscribed button (default option)
            </label>
            <input
              type="text"
              className="w-full border border-gray-300 rounded-md p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
              placeholder="unsubscribed"
            disabled/>
          </div>
        {/* Submit Button */}
        <div className="text-center pt-4">
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-500 text-white px-8 py-3 rounded-md hover:bg-blue-600 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
          >
            {loading ? "Sending..." : "Send"}
          </button>
        </div>
      </form>

      {/* Parsed Contacts Table */}
      {showContactsTable && parsedExcelData && (
        <div className="mt-8">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Parsed Contacts ({parsedExcelData.contacts.length} valid contacts)
          </h3>

          {parsedExcelData.errors.length > 0 && (
            <div className="mb-4 bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded">
              <h4 className="font-medium mb-2">Parsing Errors:</h4>
              <ul className="list-disc list-inside text-sm">
                {parsedExcelData.errors.map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Phone Number
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {parsedExcelData.contacts.map((contact, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {contact.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {contact.phone}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4 text-sm text-gray-600">
            <p>Total rows processed: {parsedExcelData.totalRows}</p>
            <p>Valid contacts: {parsedExcelData.validContacts}</p>
            <p>Errors: {parsedExcelData.errors.length}</p>
          </div>
        </div>
      )}

      {/* Success Popup Modal */}
      {showSuccessPopup && reportData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
                <svg className="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Messages Sent Successfully!</h3>
              <p className="text-sm text-gray-500 mb-6">
                Your WhatsApp campaign has been processed successfully.
              </p>

              {/* Report Summary */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <h4 className="text-sm font-medium text-gray-900 mb-3">
                  {selectedMode === 'single' ? 'Single Message Report' : 'Campaign Report'}
                </h4>
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <div className="text-lg font-semibold text-blue-600">{reportData.totalSent}</div>
                    <div className="text-xs text-gray-500">
                      {selectedMode === 'single' ? 'Message Sent' : 'Total Sent'}
                    </div>
                  </div>
                  <div>
                    <div className="text-lg font-semibold text-yellow-600">{reportData.successful}</div>
                    <div className="text-xs text-gray-500">
                      {selectedMode === 'single' ? 'Pending Approval' : 'Pending Approval'}
                    </div>
                  </div>
                </div>

                {/* Single Mode Specific Info */}
                {selectedMode === 'single' && phoneNumbers && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <div className="text-xs text-gray-600 mb-2">Phone Numbers Sent To:</div>
                    <div className="text-xs font-mono bg-white p-2 rounded border max-h-20 overflow-y-auto">
                      {phoneNumbers.split('\n').filter(phone => phone.trim()).map((phone, index) => (
                        <div key={index} className="text-gray-800">
                          {index + 1}. {phone.trim()}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-3 pt-3 border-t border-gray-200">
                  <div className="text-xs text-gray-500">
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
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-medium text-gray-900">
                {selectedMode === 'single' ? 'Single Message Report' : 'Campaign Report Details'}
              </h3>
              <button
                onClick={() => setShowReport(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </button>
            </div>

            <div className="space-y-6">
              {/* Single Mode Specific Information */}
              {selectedMode === 'single' && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-blue-900 mb-3">Single Message Details</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-blue-700">Mode:</span>
                      <span className="font-medium text-blue-900">Single Contact</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-blue-700">Phone Numbers:</span>
                      <span className="font-medium text-blue-900">{phoneNumbers.split('\n').filter(p => p.trim()).length} contact(s)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-blue-700">Message Length:</span>
                      <span className="font-medium text-blue-900">{campaignData.message.length} characters</span>
                    </div>
                  </div>

                  {/* Show actual phone numbers */}
                  <div className="mt-3 pt-3 border-t border-blue-200">
                    <div className="text-xs text-blue-700 mb-2">Phone Numbers Sent To:</div>
                    <div className="bg-white p-3 rounded border max-h-32 overflow-y-auto">
                      <div className="space-y-1 text-xs font-mono">
                        {phoneNumbers.split('\n').filter(phone => phone.trim()).map((phone, index) => (
                          <div key={index} className="text-gray-800 bg-gray-50 p-1 rounded">
                            {index + 1}. {phone.trim()}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Summary Stats */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{reportData.totalSent}</div>
                  <div className="text-sm text-blue-600">
                    {selectedMode === 'single' ? 'Message Sent' : 'Total Messages'}
                  </div>
                </div>
                <div className="bg-yellow-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-yellow-600">{reportData.successful}</div>
                  <div className="text-sm text-yellow-600">
                    {selectedMode === 'single' ? 'Pending Approval' : 'Pending Approval'}
                  </div>
                </div>
              </div>

              {/* Success Rate */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700">
                    {selectedMode === 'single' ? 'Delivery Status' : 'Success Rate'}
                  </span>
                  <span className="text-sm text-gray-500">
                    {selectedMode === 'single'
                      ? '⏳ Pending Approval'
                      : '⏳ Pending Approval'
                    }
                  </span>
                </div>
                {selectedMode !== 'single' && (
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-600 h-2 rounded-full"
                      style={{ width: `${(reportData.successful / reportData.totalSent) * 100}%` }}
                    ></div>
                  </div>
                )}
              </div>

              {/* Single Mode Contact Details */}
              {selectedMode === 'single' && phoneNumbers && (
                <div className="border-t pt-4">
                  <h4 className="text-sm font-medium text-gray-900 mb-3">Contact Information</h4>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="space-y-2 text-sm">
                      {phoneNumbers.split('\n').filter(phone => phone.trim()).map((phone, index) => (
                        <div key={index} className="flex justify-between items-center">
                          <span className="text-gray-600">Contact {index + 1}:</span>
                          <span className="font-mono text-gray-900">{phone.trim()}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Campaign Details */}
              <div className="border-t pt-4">
                <h4 className="text-sm font-medium text-gray-900 mb-3">
                  {selectedMode === 'single' ? 'Message Information' : 'Campaign Information'}
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Total Sent:</span>
                    <span className="ml-2 font-medium">{reportData.totalSent}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">
                      {selectedMode === 'single' ? 'Delivered:' : 'Successful:'}
                    </span>
                    <span className="ml-2 font-medium text-green-600">{reportData.successful}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Timestamp:</span>
                    <span className="ml-2 font-medium">{new Date(reportData.timestamp).toLocaleString()}</span>
                  </div>
                  {selectedMode === 'single' && (
                    <div>
                      <span className="text-gray-500">Status:</span>
                      <span className="ml-2 font-medium text-yellow-600">
                        ⏳ Pending Admin Approval
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-3 pt-4 border-t">
                <button
                  onClick={() => setShowReport(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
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
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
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
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-4 border-b">
              <h3 className="text-lg font-medium text-gray-900">WhatsApp Message Preview</h3>
              <button
                onClick={() => setShowPreview(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </button>
            </div>

            <div className="p-4">
              {/* WhatsApp-like message container */}
              <div className="bg-gray-100 rounded-lg p-4 max-w-sm mx-auto">
                {/* Header */}
                <div className="flex items-center mb-3 pb-2 border-b border-gray-200">
                  <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center mr-2">
                    <span className="text-white text-sm font-bold">W</span>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-900">WhatsApp Business</div>
                    <div className="text-xs text-gray-500">Business Account</div>
                  </div>
                </div>

                {/* Message Content */}
                <div className="space-y-3">
                  {/* Image Preview */}
                  {file && (
                    <div className="rounded-lg overflow-hidden bg-gray-200">
                      {file.type.startsWith('image/') ? (
                        <img
                          src={URL.createObjectURL(file)}
                          alt="Preview"
                          className="w-full h-48 object-cover"
                        />
                      ) : (
                        <div className="w-full h-48 flex items-center justify-center">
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
                    <div className="bg-gray-200 rounded-lg p-2 mb-2">
                      <p className="text-gray-600 text-xs font-medium">Campaign: {campaignName}</p>
                    </div>
                  )}

                  {/* Message Text */}
                  {campaignData.message && (
                    <div className="bg-white rounded-lg p-3 shadow-sm">
                      <p className="text-gray-800 text-sm whitespace-pre-wrap">{campaignData.message}</p>
                    </div>
                  )}

                  {/* Interactive Buttons */}
                  {selectedButtonTypes.length > 0 && (
                    <div className="space-y-2">
                      {selectedButtonTypes.includes('url') && campaignData.url && (
                        <button className="w-full bg-blue-500 text-white text-sm py-2 px-4 rounded-md hover:bg-blue-600 transition-colors">
                          🔗 {campaignData.url.length > 30 ? campaignData.url.substring(0, 30) + '...' : campaignData.url}
                        </button>
                      )}

                      {selectedButtonTypes.includes('call') && campaignData.callNumber && (
                        <button className="w-full bg-green-500 text-white text-sm py-2 px-4 rounded-md hover:bg-green-600 transition-colors">
                          📞 Call {campaignData.callNumber}
                        </button>
                      )}

                      {selectedButtonTypes.includes('quick_reply') && campaignData.callNumber && (
                        <button className="w-full bg-gray-500 text-white text-sm py-2 px-4 rounded-md hover:bg-gray-600 transition-colors">
                          💬 {campaignData.callNumber}
                        </button>
                      )}
                    </div>
                  )}

                  {/* Unsubscribe Button (Default) */}
                  <div className="pt-2 border-t border-gray-200">
                    <button className="w-full bg-red-100 text-red-700 text-xs py-2 px-3 rounded border border-red-200 hover:bg-red-200 transition-colors">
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
              <div className="flex justify-end space-x-3 pt-4 border-t mt-4">
                <button
                  onClick={() => setShowPreview(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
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
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700"
                >
                  Send Message
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}