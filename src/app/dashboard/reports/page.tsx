"use client"

import React, { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"

interface CampaignReport {
  id: string
  name: string
  message: string
  mode: 'single' | 'bulk'
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'SENT'
  totalContacts: number
  successful: number
  createdAt: string
  updatedAt: string
  phoneNumbers?: string[]
  hasMedia: boolean
  buttonTypes: string[]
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800'
      case 'APPROVED':
        return 'bg-blue-100 text-blue-800'
      case 'SENT':
        return 'bg-green-100 text-green-800'
      case 'REJECTED':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading campaign reports...</p>
          <p className="mt-2 text-sm text-gray-500">
            Session: {session ? 'Available' : 'Checking...'}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Campaign Reports</h1>
          <p className="mt-2 text-gray-600">View and manage your WhatsApp campaign reports only 24hours( Automatically deleted)</p>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            {/* Search */}
            <div className="flex-1 max-w-md">
              <input
                type="text"
                placeholder="Search campaigns..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Filter Tabs */}
            <div className="flex space-x-1">
              {[
                { key: 'all', label: 'All' },
                { key: 'pending', label: 'Pending' },
                { key: 'approved', label: 'Approved' },
                { key: 'sent', label: 'Sent' },
                { key: 'rejected', label: 'Rejected' }
              ].map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => setFilter(key as any)}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    filter === key
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Campaign Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCampaigns.map((campaign) => (
            <div key={campaign.id} className="bg-white rounded-lg shadow hover:shadow-md transition-shadow">
              <div className="p-6">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {campaign.name}
                    </h3>
                    <div className="flex items-center space-x-2">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(campaign.status)}`}>
                        {getStatusIcon(campaign.status)} {campaign.status}
                      </span>
                      <span className="text-sm text-gray-500 capitalize">
                        {campaign.mode} Mode
                      </span>
                    </div>
                  </div>
                </div>

                {/* Message Preview */}
                <div className="mb-4">
                  <p className="text-sm text-gray-700 line-clamp-3">
                    {campaign.message}
                  </p>
                  {campaign.hasMedia && (
                    <div className="mt-2 flex items-center text-xs text-gray-500">
                      <span className="mr-1">📎</span>
                      Media attached
                    </div>
                  )}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="text-center">
                    <div className="text-lg font-semibold text-blue-600">
                      {campaign.totalContacts || 0}
                    </div>
                    <div className="text-xs text-gray-500">Total</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-semibold text-green-600">
                      {campaign.totalContacts || 0}
                    </div>
                    <div className="text-xs text-gray-500">
                      {campaign.status === 'SENT' ? 'Sent' : 'Approved'}
                    </div>
                  </div>
                </div>

                {/* Contact Preview (Single Mode) */}
                {campaign.mode === 'single' && campaign.phoneNumbers && (
                  <div className="mb-4">
                    <div className="text-xs text-gray-500 mb-1">Contacts:</div>
                    <div className="text-xs font-mono bg-gray-50 p-2 rounded max-h-16 overflow-y-auto">
                      {campaign.phoneNumbers.slice(0, 3).map((phone, index) => (
                        <div key={index} className="text-gray-700">
                          {phone}
                        </div>
                      ))}
                      {campaign.phoneNumbers.length > 3 && (
                        <div className="text-gray-500">
                          +{campaign.phoneNumbers.length - 3} more...
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Timestamps */}
                <div className="text-xs text-gray-500 space-y-1">
                  <div>Created: {new Date(campaign.createdAt).toLocaleDateString()}</div>
                  <div>Updated: {new Date(campaign.updatedAt).toLocaleDateString()}</div>
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-2 mt-4">
                  <button
                    onClick={() => {
                      setPreviewCampaign(campaign)
                      setShowPreview(true)
                    }}
                    className="flex-1 bg-green-600 text-white text-sm py-2 px-3 rounded-md hover:bg-green-700 transition-colors"
                  >
                    👁️ Preview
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
                      className="flex-1 bg-orange-600 text-white text-sm py-2 px-3 rounded-md hover:bg-orange-700 transition-colors"
                    >
                      🔄 Re-run Campaign
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredCampaigns.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <svg className="mx-auto h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {campaigns.length === 0 ? "No campaigns yet" : "No campaigns found"}
            </h3>
            <p className="text-gray-500 mb-4">
              {campaigns.length === 0
                ? "You haven't created any campaigns yet. Start by creating your first WhatsApp campaign!"
                : `No campaigns found with status "${filter}".`
              }
            </p>
            {campaigns.length === 0 && (
              <a
                href="/dashboard"
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
              >
                Create Your First Campaign
              </a>
            )}
          </div>
        )}

        {/* WhatsApp Message Preview Modal */}
        {showPreview && previewCampaign && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center p-4 border-b">
                <h3 className="text-lg font-medium text-gray-900">WhatsApp Message Preview</h3>
                <button
                  onClick={() => {
                    setShowPreview(false)
                    setPreviewCampaign(null)
                  }}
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
                    {/* Campaign Name */}
                    {previewCampaign.name && (
                      <div className="bg-gray-200 rounded-lg p-2 mb-2">
                        <p className="text-gray-600 text-xs font-medium">Campaign: {previewCampaign.name}</p>
                      </div>
                    )}

                    {/* Message Text */}
                    {previewCampaign.message && (
                      <div className="bg-white rounded-lg p-3 shadow-sm">
                        <p className="text-gray-800 text-sm whitespace-pre-wrap">{previewCampaign.message}</p>
                      </div>
                    )}

                    {/* Interactive Buttons */}
                    {previewCampaign.buttonTypes && previewCampaign.buttonTypes.length > 0 && (
                      <div className="space-y-2">
                        {previewCampaign.buttonTypes.includes('url') && (
                          <button className="w-full bg-blue-500 text-white text-sm py-2 px-4 rounded-md hover:bg-blue-600 transition-colors">
                            🔗 Visit Website
                          </button>
                        )}

                        {previewCampaign.buttonTypes.includes('call') && (
                          <button className="w-full bg-green-500 text-white text-sm py-2 px-4 rounded-md hover:bg-green-600 transition-colors">
                            📞 Call Now
                          </button>
                        )}

                        {previewCampaign.buttonTypes.includes('quick_reply') && (
                          <button className="w-full bg-gray-500 text-white text-sm py-2 px-4 rounded-md hover:bg-gray-600 transition-colors">
                            💬 Quick Reply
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
                      {new Date(previewCampaign.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end space-x-3 pt-4 border-t mt-4">
                  <button
                    onClick={() => {
                      setShowPreview(false)
                      setPreviewCampaign(null)
                    }}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                  >
                    Close Preview
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}