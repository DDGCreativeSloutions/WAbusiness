"use client"

import React, { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import * as XLSX from 'xlsx'

// Force client-side rendering to avoid session context issues during build
export const dynamic = 'force-dynamic'

interface CampaignReport {
  id: string
  name: string
  message: string
  mode: 'single' | 'bulk'
  status: 'PENDING' | 'APPROVED' | 'SENT' | 'REJECTED'
  totalContacts: number
  successful: number
  createdAt: string
  updatedAt: string
  phoneNumbers?: string[]
  hasMedia: boolean
  buttonTypes: string[]
}

// Add interface for unsubscribed users
interface UnsubscribedUser {
  id: string
  phone: string
  name: string
  unsubscribedAt: string
  submission: {
    id: string
    message: string
    mode: string
    createdAt: string
  }
}

export default function ReportsPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [campaigns, setCampaigns] = useState<CampaignReport[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'sent' | 'rejected'>('all')
  const [searchTerm, setSearchTerm] = useState("")
  const [showPreview, setShowPreview] = useState(false)
  const [previewCampaign, setPreviewCampaign] = useState<CampaignReport | null>(null)
  const [sessionChecked, setSessionChecked] = useState(false)
  // Add states for unsubscribed users feature
  const [showUnsubscribed, setShowUnsubscribed] = useState(false)
  const [unsubscribedUsers, setUnsubscribedUsers] = useState<UnsubscribedUser[]>([])
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(null)
  const [unsubscribedLoading, setUnsubscribedLoading] = useState(false)

  useEffect(() => {
    console.log('Reports page - Session status:', session ? 'authenticated' : 'unauthenticated')

    if (!session) {
      console.log('Reports page - No session, redirecting to signin')
      router.push('/auth/signin')
      return
    }
    fetchCampaigns()
  }, [session, router])

  // Session recovery mechanism
  useEffect(() => {
    let timeoutId: NodeJS.Timeout

    if (!session) {
      timeoutId = setTimeout(() => {
        if (!session) {
          console.log('Reports page - Session recovery timeout, forcing reload')
          window.location.reload()
        }
      }, 3000)
    }

    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId)
      }
    }
  }, [session])

  // Session persistence check
  useEffect(() => {
    const checkSessionPersistence = () => {
      const hasSessionToken = document.cookie.includes('next-auth.session-token') ||
                             localStorage.getItem('nextauth.message') ||
                             sessionStorage.getItem('nextauth.message')

      console.log('Reports page - Session persistence check:', {
        hasCookie: document.cookie.includes('next-auth.session-token'),
        hasLocalStorage: !!localStorage.getItem('nextauth.message'),
        hasSessionStorage: !!sessionStorage.getItem('nextauth.message'),
        currentSession: session ? 'exists' : 'null'
      })

      if (hasSessionToken && !session) {
        console.log('Reports page - Found session tokens but no session, forcing reload')
        window.location.reload()
      }

      // Set session checked after persistence check
      setSessionChecked(true)
    }

    const timer = setTimeout(checkSessionPersistence, 1000)
    return () => clearTimeout(timer)
  }, [session])

  // Session recovery mechanism
  useEffect(() => {
    const recoverSession = async () => {
      try {
        const response = await fetch('/api/auth/session', {
          credentials: 'include'
        })

        if (response.ok) {
          const sessionData = await response.json()
          console.log('Reports page - Session recovery attempt:', sessionData)

          if (sessionData?.user && !session?.user) {
            console.log('Reports page - Session data found via API, forcing reload')
            window.location.reload()
          }
        }
      } catch (error) {
        console.error('Reports page - Session recovery failed:', error)
      }
    }

    // Try to recover session if we're in an inconsistent state
    if (!session) {
      const timer = setTimeout(recoverSession, 500)
      return () => clearTimeout(timer)
    }
  }, [session])

  const fetchCampaigns = async () => {
    try {
      setLoading(true)

      // Fetch campaigns from database (user's own campaigns)
      const response = await fetch('/api/user/campaigns', {
        credentials: 'include'
      })

      if (response.ok) {
        const data = await response.json()
        const campaignsData = data.campaigns || []

        // Transform the data to match our interface
        const transformedCampaigns: CampaignReport[] = campaignsData.map((campaign: any) => {
          try {
            const submission = campaign.submissions?.[0] || null
            const campaignStatus = submission?.status || 'PENDING'

            // Calculate values independently
            const totalContactsValue = Number(campaign._count?.contacts) || 0
            const successfulValue = 0 // This will be calculated from campaign reports later

            console.log('Campaign:', campaign.id, 'totalContacts:', totalContactsValue, 'successful:', successfulValue, 'raw _count:', campaign._count)

            const transformedCampaign = {
              id: campaign.id,
              name: campaign.name || 'Untitled Campaign',
              message: submission?.message || 'No message available',
              mode: (submission?.mode === 'SINGLE' ? 'single' : 'bulk') as 'single' | 'bulk',
              status: campaignStatus,
              totalContacts: totalContactsValue,
              successful: successfulValue,
              createdAt: campaign.createdAt,
              updatedAt: campaign.updatedAt,
              phoneNumbers: submission?.phoneNumbers
                ? submission.phoneNumbers.split(',').map((phone: string) => phone.trim())
                : undefined,
              hasMedia: !!submission?.mediaFile,
              buttonTypes: submission?.buttonTypes
                ? (() => {
                    try {
                      return JSON.parse(submission.buttonTypes)
                    } catch (e) {
                      console.warn('Failed to parse buttonTypes for campaign:', campaign.id)
                      return []
                    }
                  })()
                : []
            }

            return transformedCampaign
          } catch (error) {
            console.error('Error transforming campaign:', campaign.id, error)
            // Return a safe fallback campaign object
            return {
              id: campaign.id,
              name: campaign.name || 'Untitled Campaign',
              message: 'Error loading campaign data',
              mode: 'bulk' as 'single' | 'bulk',
              status: 'PENDING',
              totalContacts: 0,
              successful: 0,
              createdAt: campaign.createdAt,
              updatedAt: campaign.updatedAt,
              phoneNumbers: undefined,
              hasMedia: false,
              buttonTypes: []
            }
          }
        })

        setCampaigns(transformedCampaigns)
      } else {
        console.error('Failed to fetch campaigns:', response.status, response.statusText)
        // Fallback to empty array if API fails
        setCampaigns([])
      }
    } catch (error) {
      console.error('Error fetching campaigns:', error)
      // Fallback to empty array if API fails
      setCampaigns([])
    } finally {
      setLoading(false)
    }
  }

  // Add function to fetch unsubscribed users for a campaign
  const fetchUnsubscribedUsers = async (campaignId: string) => {
    try {
      setUnsubscribedLoading(true)
      setSelectedCampaignId(campaignId)
      
      const response = await fetch(`/api/campaigns/${campaignId}/unsubscribed`, {
        credentials: 'include'
      })

      if (response.ok) {
        const data = await response.json()
        setUnsubscribedUsers(data.unsubscribedUsers || [])
        setShowUnsubscribed(true)
      } else {
        const error = await response.json()
        // Check if it's a 404 error (campaign not found) or other specific errors
        if (response.status === 404) {
          alert('❌ Campaign not found. It may not have been sent yet.')
        } else if (response.status === 401) {
          alert('❌ Unauthorized. Please make sure you are logged in.')
        } else if (response.status === 403) {
          alert('❌ Access denied. You may not have permission to view this campaign.')
        } else {
          alert('❌ ' + (error.error || 'Failed to fetch unsubscribed users. The campaign may not have been sent yet.'))
        }
      }
    } catch (error) {
      console.error('Error fetching unsubscribed users:', error)
      alert('❌ An error occurred while fetching unsubscribed users. Please try again later.')
    } finally {
      setUnsubscribedLoading(false)
    }
  }

  // Add function to export unsubscribed users to CSV
  const exportToCSV = (users: UnsubscribedUser[], campaignName: string) => {
    // Create CSV content
    let csvContent = "Name,Phone Number,Unsubscribed At\n"
    
    users.forEach(user => {
      csvContent += `"${user.name}","${user.phone}","${new Date(user.unsubscribedAt).toLocaleString()}"\n`
    })
    
    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.setAttribute('href', url)
    link.setAttribute('download', `unsubscribed-users-${campaignName.replace(/\s+/g, '-')}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Add function to export unsubscribed users to Excel
  const exportToExcel = (users: UnsubscribedUser[], campaignName: string) => {
    // Prepare data for Excel
    const data = users.map(user => ({
      Name: user.name,
      'Phone Number': user.phone,
      'Unsubscribed At': new Date(user.unsubscribedAt).toLocaleString()
    }))
    
    // Create worksheet
    const worksheet = XLSX.utils.json_to_sheet(data)
    
    // Create workbook
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Unsubscribed Users')
    
    // Export to file
    XLSX.writeFile(workbook, `unsubscribed-users-${campaignName.replace(/\s+/g, '-')}.xlsx`)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'from-yellow-400 to-yellow-500 text-yellow-900'
      case 'APPROVED':
        return 'from-blue-400 to-blue-500 text-blue-900'
      case 'SENT':
        return 'from-green-400 to-green-500 text-green-900'
      case 'REJECTED':
        return 'from-red-400 to-red-500 text-red-900'
      default:
        return 'from-gray-400 to-gray-500 text-gray-900'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING':
        return '⏳'
      case 'APPROVED':
        return '✅'
      case 'SENT':
        return '🚀'
      case 'REJECTED':
        return '❌'
      default:
        return '📝'
    }
  }

  const filteredCampaigns = campaigns.filter(campaign => {
    const matchesFilter = filter === 'all' || campaign.status.toLowerCase() === filter
    const matchesSearch = campaign.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         campaign.message.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesFilter && matchesSearch
  })

  if (loading || !sessionChecked) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 relative overflow-hidden flex items-center justify-center">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-200/30 to-green-200/30 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-green-200/30 to-blue-200/30 rounded-full blur-3xl animate-pulse delay-1000"></div>
        </div>
        <div className="text-center relative z-10">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-green-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl animate-pulse">
            <svg className="animate-spin h-8 w-8 text-white" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Loading Campaign Reports</h2>
          <p className="text-gray-600 mb-4">Please wait while we fetch your campaigns...</p>
          <p className="text-sm text-gray-500">
            Session: {session ? 'Available ✅' : 'Checking... ⏳'}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-200/20 to-green-200/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-green-200/20 to-blue-200/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-blue-100/10 to-green-100/10 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>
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
              <Link href="/contact" className="block mt-1">
                <div className="bg-gray-50 text-gray-700 p-2 rounded text-sm hover:bg-gray-100 active:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-200 transition-colors duration-200 cursor-pointer">
                  <div className="flex items-center">
                    <span className="mr-2">📞</span>
                    <span className="hidden md:inline">Contact Support</span>
                    <span className="md:hidden">Contact</span>
                  </div>
                </div>
              </Link>
              <Link
                href="/dashboard"
                className="bg-gradient-to-r from-gray-600 to-gray-700 text-white px-4 py-2 rounded-xl hover:from-gray-700 hover:to-gray-800 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl text-sm font-medium"
              >
                <span className="hidden md:inline">📊 View Dashboard</span>
                <span className="md:hidden">🏠</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10 pt-20">
        {/* Header */}
        <div className="mb-10 text-center animate-fade-in-up">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-green-600 rounded-3xl flex items-center justify-center shadow-2xl">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-3">My Campaign Reports</h1>
          <p className="text-xl text-gray-600">View and manage your WhatsApp campaign reports</p>
          <p className="text-sm text-amber-600 mt-2 font-medium">⚠️ Reports are automatically deleted after 24 hours</p>
        </div>

        {/* Filters and Search */}
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl p-6 mb-8 border border-white/20 animate-fade-in-up delay-200">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-6 lg:space-y-0 lg:space-x-8">
            {/* Search */}
            <div className="flex-1 max-w-md">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder="Search campaigns..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-white/60 backdrop-blur-sm border border-gray-200/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-400 text-gray-900 transition-all duration-300 hover:bg-white/80 text-sm"
                />
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap gap-2">
              {[
                { key: 'all', label: 'All', color: 'from-gray-500 to-gray-600' },
                { key: 'pending', label: 'Pending', color: 'from-yellow-500 to-yellow-600' },
                { key: 'approved', label: 'Approved', color: 'from-blue-500 to-blue-600' },
                { key: 'sent', label: 'Sent', color: 'from-green-500 to-green-600' },
                { key: 'rejected', label: 'Rejected', color: 'from-red-500 to-red-600' }
              ].map(({ key, label, color }) => (
                <button
                  key={key}
                  onClick={() => setFilter(key as any)}
                  className={`px-4 py-2 rounded-2xl text-xs font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl ${
                    filter === key
                      ? `bg-gradient-to-r ${color} text-white`
                      : 'bg-white/60 backdrop-blur-sm text-gray-700 hover:bg-white/80 border border-gray-200/50'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Campaign Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredCampaigns.map((campaign, index) => (
            <div 
              key={campaign.id} 
              className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl hover:shadow-3xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 border border-white/20 animate-fade-in-up group"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="p-6">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors duration-300">
                      {campaign.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`inline-flex px-3 py-1 text-xs font-bold rounded-2xl bg-gradient-to-r ${getStatusColor(campaign.status)} shadow-lg`}>
                        {getStatusIcon(campaign.status)} {campaign.status}
                      </span>
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-xl bg-gradient-to-r from-purple-100 to-indigo-100 text-purple-800 capitalize">
                        📡 {campaign.mode} Mode
                      </span>
                    </div>
                  </div>
                </div>

                {/* Message Preview */}
                <div className="mb-4">
                  <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-3 border border-gray-200/50">
                    <p className="text-xs text-gray-700 line-clamp-3 leading-relaxed">
                      {campaign.message}
                    </p>
                    {campaign.hasMedia && (
                      <div className="mt-2 flex items-center text-xs text-blue-600 font-medium">
                        <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center mr-1">
                          <span className="text-white text-xs">📎</span>
                        </div>
                        Media file attached
                      </div>
                    )}
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-3 text-center border border-blue-200/50">
                    <div className="text-lg font-bold text-blue-600 mb-1">
                      {campaign.totalContacts || 0}
                    </div>
                    <div className="text-xs text-blue-700 font-medium">Total Contacts</div>
                  </div>
                  <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-2xl p-3 text-center border border-green-200/50">
                    <div className="text-lg font-bold text-green-600 mb-1">
                      {campaign.totalContacts || 0}
                    </div>
                    <div className="text-xs text-green-700 font-medium">
                      {campaign.status === 'SENT' ? 'Messages Sent' : 'Ready to Send'}
                    </div>
                  </div>
                </div>

                {/* Contact Preview (Single Mode) */}
                {campaign.mode === 'single' && campaign.phoneNumbers && (
                  <div className="mb-4">
                    <div className="text-xs font-semibold text-gray-700 mb-2 flex items-center">
                      <div className="w-2 h-2 bg-indigo-500 rounded-full mr-2"></div>
                      Contact Numbers:
                    </div>
                    <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl p-3 border border-indigo-200/50 max-h-20 overflow-y-auto">
                      {campaign.phoneNumbers.slice(0, 2).map((phone, index) => (
                        <div key={index} className="text-xs font-mono text-indigo-700 mb-1">
                          📱 {phone}
                        </div>
                      ))}
                      {campaign.phoneNumbers.length > 2 && (
                        <div className="text-xs text-indigo-600 font-medium">
                          +{campaign.phoneNumbers.length - 2} more contacts...
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Timestamps */}
                <div className="mb-4 space-y-1">
                  <div className="flex items-center text-xs text-gray-500">
                    <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    Created: {new Date(campaign.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                  <div className="flex items-center text-xs text-gray-500">
                    <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Updated: {new Date(campaign.updatedAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-2">
                  <button
                    onClick={() => {
                      setPreviewCampaign(campaign)
                      setShowPreview(true)
                    }}
                    className="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white text-xs font-semibold py-2 px-3 rounded-2xl hover:from-green-600 hover:to-green-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center justify-center"
                  >
                    <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    <span className="hidden md:inline">View Message</span>
                    <span className="md:hidden">View</span>
                  </button>
                  {/* Add button to view unsubscribed users - Always show this button */}
                  <button
                    onClick={() => fetchUnsubscribedUsers(campaign.id)}
                    disabled={unsubscribedLoading && selectedCampaignId === campaign.id}
                    className="flex-1 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs font-semibold py-2 px-3 rounded-2xl hover:from-red-600 hover:to-red-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center justify-center disabled:opacity-50"
                  >
                    {unsubscribedLoading && selectedCampaignId === campaign.id ? (
                      <svg className="animate-spin h-3 w-3 mr-1 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    ) : (
                      <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    )}
                    <span className="hidden md:inline">Unsubscribed</span>
                    <span className="md:hidden">🚫</span>
                  </button>
                  {campaign.status === 'SENT' && (
                    <button
                      onClick={async () => {
                        if (!confirm(`Are you sure you want to re-run the campaign "${campaign.name}"? This will send it back to admin for approval.`)) {
                          return
                        }

                        try {
                          const response = await fetch(`/api/campaigns/${campaign.id}/rerun`, {
                            method: 'POST',
                            headers: {
                              'Content-Type': 'application/json',
                            },
                            credentials: 'include'
                          })

                          if (response.ok) {
                            alert('✅ Campaign sent back to admin for re-approval successfully!')
                            // Refresh the page to show updated status
                            window.location.reload()
                          } else {
                            const error = await response.json()
                            alert('❌ ' + (error.error || 'Failed to re-run campaign'))
                          }
                        } catch (error) {
                          console.error('Error re-running campaign:', error)
                          alert('❌ An error occurred while re-running the campaign')
                        }
                      }}
                      className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 text-white text-xs font-semibold py-2 px-3 rounded-2xl hover:from-orange-600 hover:to-orange-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center justify-center"
                    >
                      <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      <span className="hidden md:inline">Re-run</span>
                      <span className="md:hidden">🔁</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredCampaigns.length === 0 && (
          <div className="text-center py-10 animate-fade-in-up">
            <div className="mx-auto mb-6">
              <div className="w-16 h-16 bg-gradient-to-r from-gray-200 to-gray-300 rounded-2xl flex items-center justify-center mx-auto shadow-xl">
                <svg className="h-8 w-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                </svg>
              </div>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">
              {campaigns.length === 0 ? "No campaigns yet" : "No campaigns found"}
            </h3>
            <p className="text-gray-600 mb-6 text-base max-w-md mx-auto leading-relaxed">
              {campaigns.length === 0
                ? "You haven't created any campaigns yet. Start by creating your first WhatsApp campaign!"
                : `No campaigns found with status "${filter}". Try adjusting your filters.`
              }
            </p>
            {campaigns.length === 0 && (
              <a
                href="/dashboard"
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-semibold rounded-2xl text-white bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700 transition-all duration-300 transform hover:scale-105 shadow-2xl hover:shadow-3xl"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Create Your First Campaign
              </a>
            )}
          </div>
        )}

        {/* WhatsApp Message Preview Modal */}
        {showPreview && previewCampaign && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white/90 backdrop-blur-xl rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-white/20 animate-fade-in-up">
              <div className="flex justify-between items-center p-6 border-b border-gray-200/50">
                <h3 className="text-xl font-bold text-gray-900">WhatsApp Message Preview</h3>
                <button
                  onClick={() => {
                    setShowPreview(false)
                    setPreviewCampaign(null)
                  }}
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
                    {/* Campaign Name */}
                    {previewCampaign.name && (
                      <div className="bg-white/80 rounded-2xl p-3 shadow-sm">
                        <p className="text-gray-700 text-sm font-semibold">Campaign: {previewCampaign.name}</p>
                      </div>
                    )}

                    {/* Message Text */}
                    {previewCampaign.message && (
                      <div className="bg-white rounded-2xl p-4 shadow-md">
                        <p className="text-gray-800 text-sm whitespace-pre-wrap leading-relaxed">{previewCampaign.message}</p>
                      </div>
                    )}

                    {/* Interactive Buttons */}
                    {previewCampaign.buttonTypes && previewCampaign.buttonTypes.length > 0 && (
                      <div className="space-y-2">
                        {previewCampaign.buttonTypes.includes('url') && (
                          <button className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm py-3 px-4 rounded-2xl hover:from-blue-600 hover:to-blue-700 transition-all duration-300 shadow-lg font-medium">
                            🔗 Visit Website
                          </button>
                        )}

                        {previewCampaign.buttonTypes.includes('call') && (
                          <button className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white text-sm py-3 px-4 rounded-2xl hover:from-green-600 hover:to-green-700 transition-all duration-300 shadow-lg font-medium">
                            📞 Call Now
                          </button>
                        )}

                        {previewCampaign.buttonTypes.includes('quick_reply') && (
                          <button className="w-full bg-gradient-to-r from-gray-500 to-gray-600 text-white text-sm py-3 px-4 rounded-2xl hover:from-gray-600 hover:to-gray-700 transition-colors duration-300 shadow-lg font-medium">
                            💬 Quick Reply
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
                      {new Date(previewCampaign.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200/50 mt-6">
                  <button
                    onClick={() => {
                      setShowPreview(false)
                      setPreviewCampaign(null)
                    }}
                    className="px-6 py-3 text-sm font-medium text-gray-700 bg-white/80 border border-gray-200 rounded-2xl hover:bg-white transition-all duration-300"
                  >
                    Close Preview
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Unsubscribed Users Modal */}
        {showUnsubscribed && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white/90 backdrop-blur-xl rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-white/20 animate-fade-in-up">
              <div className="flex justify-between items-center p-6 border-b border-gray-200/50">
                <h3 className="text-xl font-bold text-gray-900">Unsubscribed Users</h3>
                <button
                  onClick={() => {
                    setShowUnsubscribed(false)
                    setUnsubscribedUsers([])
                    setSelectedCampaignId(null)
                  }}
                  className="text-gray-400 hover:text-gray-600 transition-colors duration-300 p-2 hover:bg-gray-100 rounded-xl"
                >
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                  </svg>
                </button>
              </div>

              <div className="p-6">
                {unsubscribedUsers.length > 0 ? (
                  <>
                    <div className="flex flex-wrap gap-3 mb-6">
                      <button
                        onClick={() => {
                          const campaign = campaigns.find(c => c.id === selectedCampaignId)
                          if (campaign) {
                            exportToCSV(unsubscribedUsers, campaign.name)
                          }
                        }}
                        className="flex items-center bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-2 rounded-2xl hover:from-green-600 hover:to-green-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl font-medium text-sm"
                      >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        Export to CSV
                      </button>
                      <button
                        onClick={() => {
                          const campaign = campaigns.find(c => c.id === selectedCampaignId)
                          if (campaign) {
                            exportToExcel(unsubscribedUsers, campaign.name)
                          }
                        }}
                        className="flex items-center bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-2xl hover:from-blue-600 hover:to-blue-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl font-medium text-sm"
                      >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        Export to Excel
                      </button>
                    </div>

                    <div className="bg-white/60 backdrop-blur-sm border border-gray-200/50 rounded-2xl overflow-hidden shadow-lg">
                      <div className="overflow-x-auto">
                        <table className="min-w-full">
                          <thead className="bg-gradient-to-r from-red-50 to-red-100">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-bold text-red-900 uppercase tracking-wider">
                                Name
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-bold text-red-900 uppercase tracking-wider">
                                Phone Number
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-bold text-red-900 uppercase tracking-wider">
                                Unsubscribed At
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200/50">
                            {unsubscribedUsers.map((user) => (
                              <tr key={user.id} className="hover:bg-red-50/50 transition-colors duration-200">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                  {user.name}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 font-mono">
                                  {user.phone}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {new Date(user.unsubscribedAt).toLocaleString()}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="mt-4 text-sm text-gray-600">
                      Total unsubscribed users: {unsubscribedUsers.length}
                    </div>
                  </>
                ) : (
                  <div className="text-center py-10">
                    <div className="mx-auto mb-6">
                      <div className="w-16 h-16 bg-gradient-to-r from-gray-200 to-gray-300 rounded-2xl flex items-center justify-center mx-auto shadow-xl">
                        <svg className="h-8 w-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                      </div>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">No Unsubscribed Users</h3>
                    <p className="text-gray-600">
                      No users have unsubscribed from this campaign yet.
                    </p>
                  </div>
                )}

                <div className="flex justify-end pt-6 border-t border-gray-200/50 mt-6">
                  <button
                    onClick={() => {
                      setShowUnsubscribed(false)
                      setUnsubscribedUsers([])
                      setSelectedCampaignId(null)
                    }}
                    className="px-6 py-3 text-sm font-medium text-gray-700 bg-white/80 border border-gray-200 rounded-2xl hover:bg-white transition-all duration-300"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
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
        
        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out forwards;
        }
        
        .delay-200 { animation-delay: 200ms; }
        .delay-500 { animation-delay: 500ms; }
        .delay-1000 { animation-delay: 1000ms; }
        
        .line-clamp-3 {
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </div>
  )
}