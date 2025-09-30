"use client"

import React, { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter, useParams } from "next/navigation"
import Image from "next/image"

interface Campaign {
  id: string
  name: string
  description: string | null
  status: string
  createdAt: string
  user: {
    id: string
    name: string
    email: string
  }
  contacts: Array<{
    id: string
    name: string
    phone: string
  }>
  submissions: Array<{
    id: string
    message: string
    status: string
    createdAt: string
    mediaFile: string | null
    excelFile: string | null
  }>
  _count: {
    contacts: number
    submissions: number
  }
}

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

export default function AdminCampaignView() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const params = useParams()
  const [campaign, setCampaign] = useState<Campaign | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'details' | 'contacts' | 'submissions' | 'media' | 'unsubscribed'>('details')
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [copySuccess, setCopySuccess] = useState<string | null>(null)
  const [unsubscribedUsers, setUnsubscribedUsers] = useState<UnsubscribedUser[]>([])
  const [showUnsubscribeModal, setShowUnsubscribeModal] = useState(false)

  useEffect(() => {
    if (status === 'loading') return
    if (!session) {
      router.push('/auth/signin')
      return
    }

    // Only allow admin access
    if (session.user?.role !== 'ADMIN') {
      router.push('/dashboard')
      return
    }

    fetchCampaign()
  }, [session, status, router, params.id])

  const fetchCampaign = async () => {
    try {
      const res = await fetch(`/api/campaigns/${params.id}`, {
        credentials: 'include'
      })

      if (res.ok) {
        const data = await res.json()
        setCampaign(data.campaign)
      } else {
        console.error('Failed to fetch campaign:', res.status, res.statusText)
      }
    } catch (error) {
      console.error('Error fetching campaign:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchUnsubscribedUsers = async () => {
    if (!params.id) return
    
    try {
      setActionLoading('fetch-unsubscribed')
      const res = await fetch(`/api/campaigns/${params.id}/unsubscribed`, {
        credentials: 'include'
      })

      if (res.ok) {
        const data = await res.json()
        setUnsubscribedUsers(data.unsubscribedUsers)
        setShowUnsubscribeModal(true)
      } else {
        console.error('Failed to fetch unsubscribed users:', res.status, res.statusText)
        alert('Failed to fetch unsubscribed users')
      }
    } catch (error) {
      console.error('Error fetching unsubscribed users:', error)
      alert('Error fetching unsubscribed users')
    } finally {
      setActionLoading(null)
    }
  }

  const updateSubmissionStatus = async (submissionId: string, status: string, rejectionReason?: string) => {
    setActionLoading(submissionId)
    try {
      const res = await fetch(`/api/submissions/${submissionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status, rejectionReason }),
        credentials: 'include'
      })

      if (res.ok) {
        // Refresh campaign data
        await fetchCampaign()
        // Show success animation
        setCopySuccess(`Status updated to ${status}`)
        setTimeout(() => setCopySuccess(null), 3000)
      }
    } catch (error) {
      console.error('Error updating submission:', error)
    } finally {
      setActionLoading(null)
    }
  }

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopySuccess(`${type} copied!`)
      setTimeout(() => setCopySuccess(null), 2000)
    } catch (error) {
      console.error('Failed to copy to clipboard:', error)
      // Fallback for older browsers
      const textArea = document.createElement('textarea')
      textArea.value = text
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand('copy')
      document.body.removeChild(textArea)
      setCopySuccess(`${type} copied!`)
      setTimeout(() => setCopySuccess(null), 2000)
    }
  }

  const copyContactNumbers = async () => {
    try {
      if (campaign && campaign.contacts.length > 0) {
        const phoneNumbers = campaign.contacts.map(contact => contact.phone).join(', ')
        await copyToClipboard(phoneNumbers, 'Contact numbers')
      }
    } catch (error) {
      console.error('Failed to copy contact numbers:', error)
    }
  }

  const downloadCampaignData = async (format: 'excel' | 'images') => {
    setActionLoading(`download-${format}`)
    try {
      const res = await fetch(`/api/campaigns/${params.id}/download?format=${format}`, {
        credentials: 'include'
      })
      if (res.ok) {
        const blob = await res.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.style.display = 'none'
        a.href = url
        a.download = `campaign_${params.id}_${format}.${format === 'excel' ? 'xlsx' : 'zip'}`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
        setCopySuccess(`${format} file downloaded!`)
        setTimeout(() => setCopySuccess(null), 3000)
      }
    } catch (error) {
      console.error('Error downloading campaign data:', error)
    } finally {
      setActionLoading(null)
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 relative overflow-hidden flex items-center justify-center">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-200/30 to-green-200/30 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-green-200/30 to-blue-200/30 rounded-full blur-3xl animate-pulse delay-1000"></div>
        </div>
        
        <div className="text-center relative z-10">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-green-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl">
            <svg className="animate-spin h-8 w-8 text-white" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Loading Campaign Details</h2>
          <p className="text-gray-600">Please wait while we fetch the campaign information...</p>
        </div>
      </div>
    )
  }

  if (!session || !campaign) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 relative overflow-hidden flex items-center justify-center">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-red-200/30 to-orange-200/30 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-orange-200/30 to-red-200/30 rounded-full blur-3xl animate-pulse delay-1000"></div>
        </div>
        
        <div className="text-center relative z-10">
          <div className="w-16 h-16 bg-gradient-to-r from-red-500 to-orange-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl">
            <svg className="h-8 w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
          <p className="text-gray-600 mb-8">Campaign not found or you don't have permission to view it.</p>
          <button
            onClick={() => router.push('/admin')}
            className="bg-gradient-to-r from-blue-600 to-green-600 text-white px-8 py-4 rounded-2xl hover:from-blue-700 hover:to-green-700 transition-all duration-300 transform hover:scale-105 shadow-2xl hover:shadow-3xl font-semibold"
          >
            ← Back to Admin Dashboard
          </button>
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

      {/* Header */}
      <div className="bg-white/80 backdrop-blur-xl shadow-lg border-b border-white/20 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="animate-fade-in-up">
              <button
                onClick={() => router.push('/admin')}
                className="text-blue-600 hover:text-blue-800 mb-3 flex items-center transition-colors duration-300 group"
              >
                <svg className="w-5 h-5 mr-2 transform group-hover:-translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back to Admin Dashboard
              </button>
              <h1 className="text-3xl font-bold text-gray-900 mb-2 bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
                {campaign.name}
              </h1>
              <p className="text-lg text-gray-600">Campaign Management & Analytics</p>
            </div>
            <div className="text-right animate-fade-in-up delay-200">
              <div className="bg-gradient-to-r from-blue-100 to-green-100 rounded-2xl p-4 border border-blue-200/50">
                <p className="text-sm text-gray-600 mb-1">Admin Access</p>
                <p className="text-sm font-bold text-gray-900">{session.user?.name || session.user?.email}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Success Toast */}
      {copySuccess && (
        <div className="fixed top-20 right-4 bg-green-500 text-white px-6 py-3 rounded-2xl shadow-2xl z-50 animate-fade-in-up">
          <div className="flex items-center">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            {copySuccess}
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        {/* Tabs */}
        <div className="mb-8 animate-fade-in-up delay-300">
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl border border-white/20 p-2">
            <nav className="flex space-x-2">
              {[
                { key: 'details', label: 'Details', icon: '📊', color: 'from-blue-500 to-blue-600' },
                { key: 'contacts', label: `Contacts (${campaign._count?.contacts || 0})`, icon: '👥', color: 'from-green-500 to-green-600' },
                { key: 'submissions', label: `Submissions (${campaign._count?.submissions || 0})`, icon: '📝', color: 'from-purple-500 to-purple-600' },
                { key: 'media', label: 'Media Files', icon: '🖼️', color: 'from-orange-500 to-orange-600' },
                { key: 'unsubscribed', label: 'Unsubscribed', icon: '🚫', color: 'from-red-500 to-red-600' }
              ].map(({ key, label, icon, color }) => (
                <button
                  key={key}
                  onClick={() => setActiveTab(key as any)}
                  className={`flex-1 flex items-center justify-center px-6 py-4 rounded-2xl font-semibold text-sm transition-all duration-300 transform hover:scale-105 ${
                    activeTab === key
                      ? `bg-gradient-to-r ${color} text-white shadow-lg`
                      : 'text-gray-600 hover:bg-white/60 hover:text-gray-900'
                  }`}
                >
                  <span className="mr-2 text-base">{icon}</span>
                  <span>{label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Details Tab */}
        {activeTab === 'details' && (
          <div className="bg-white/80 backdrop-blur-xl shadow-2xl rounded-3xl p-8 border border-white/20 animate-fade-in-up delay-400">
            <div className="flex items-center mb-6">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mr-4 shadow-lg">
                <span className="text-white text-lg">📊</span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900">Campaign Information</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              {[
                { label: 'Campaign Name', value: campaign.name, icon: '📋' },
                { label: 'Status', value: campaign.status, icon: '🔄', isStatus: true },
                { label: 'Created By', value: campaign.user.name, icon: '👤' },
                { label: 'User Email', value: campaign.user.email, icon: '📧' },
                { label: 'Created Date', value: new Date(campaign.createdAt).toLocaleDateString('en-US', { 
                  year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' 
                }), icon: '📅' },
                { label: 'Total Contacts', value: (campaign._count?.contacts || 0).toString(), icon: '📊' }
              ].map((item, index) => (
                <div key={index} className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-6 border border-gray-200/50 shadow-lg">
                  <div className="flex items-center mb-2">
                    <span className="text-xl mr-3">{item.icon}</span>
                    <dt className="text-sm font-semibold text-gray-600 uppercase tracking-wide">{item.label}</dt>
                  </div>
                  <dd className="text-lg font-bold text-gray-900">
                    {item.isStatus ? (
                      <span className={`inline-flex px-4 py-2 text-sm font-bold rounded-2xl ${
                        campaign.status === 'ACTIVE'
                          ? 'bg-gradient-to-r from-green-400 to-green-500 text-green-900'
                          : campaign.status === 'COMPLETED'
                          ? 'bg-gradient-to-r from-blue-400 to-blue-500 text-blue-900'
                          : 'bg-gradient-to-r from-gray-400 to-gray-500 text-gray-900'
                      }`}>
                        {campaign.status}
                      </span>
                    ) : (
                      item.value
                    )}
                  </dd>
                </div>
              ))}
            </div>

            {campaign.description && (
              <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-6 border border-indigo-200/50 mb-8">
                <div className="flex items-center mb-3">
                  <span className="text-xl mr-3">📄</span>
                  <dt className="text-sm font-semibold text-indigo-700 uppercase tracking-wide">Description</dt>
                </div>
                <dd className="text-gray-800 leading-relaxed">{campaign.description}</dd>
              </div>
            )}

            <div className="flex flex-wrap gap-4">
              <button
                onClick={() => downloadCampaignData('excel')}
                disabled={actionLoading === 'download-excel'}
                className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-8 py-4 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                {actionLoading === 'download-excel' ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Downloading...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Download Excel
                  </>
                )}
              </button>
              <button
                onClick={() => downloadCampaignData('images')}
                disabled={actionLoading === 'download-images'}
                className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-8 py-4 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                {actionLoading === 'download-images' ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Downloading...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    Download Media
                  </>
                )}
              </button>
              <button
                onClick={fetchUnsubscribedUsers}
                disabled={actionLoading === 'fetch-unsubscribed'}
                className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-8 py-4 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                {actionLoading === 'fetch-unsubscribed' ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 714 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Loading...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L18.364 5.636M5.636 18.364l12.728-12.728" />
                    </svg>
                    Unsubscribed Persons
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Contacts Tab */}
        {activeTab === 'contacts' && (
          <div className="bg-white/80 backdrop-blur-xl shadow-2xl rounded-3xl overflow-hidden border border-white/20 animate-fade-in-up delay-400">
            <div className="px-8 py-6 border-b border-gray-200/50 flex justify-between items-center bg-gradient-to-r from-green-50 to-emerald-50">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-green-600 rounded-2xl flex items-center justify-center mr-4 shadow-lg">
                  <span className="text-white text-lg">👥</span>
                </div>
                <h3 className="text-2xl font-bold text-gray-900">Contact List</h3>
              </div>
              {campaign.contacts.length > 0 && (
                <button
                  onClick={copyContactNumbers}
                  className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-3 rounded-2xl hover:from-blue-600 hover:to-blue-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl font-semibold flex items-center"
                  title="Copy all contact numbers"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                  </svg>
                  Copy All Numbers
                </button>
              )}
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                  <tr>
                    <th className="px-8 py-4 text-left text-sm font-bold text-gray-900 uppercase tracking-wider">
                      Contact Name
                    </th>
                    <th className="px-8 py-4 text-left text-sm font-bold text-gray-900 uppercase tracking-wider">
                      Phone Number
                    </th>
                    <th className="px-8 py-4 text-left text-sm font-bold text-gray-900 uppercase tracking-wider">
                      Quick Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white/60 divide-y divide-gray-200/50">
                  {campaign.contacts.map((contact, index) => (
                    <tr key={contact.id} className="hover:bg-blue-50/80 transition-colors duration-200">
                      <td className="px-8 py-6 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-gradient-to-r from-blue-100 to-blue-200 rounded-2xl flex items-center justify-center mr-4">
                            <span className="text-blue-700 font-bold text-sm">
                              {contact.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div className="text-lg font-semibold text-gray-900">{contact.name}</div>
                        </div>
                      </td>
                      <td className="px-8 py-6 whitespace-nowrap">
                        <div className="text-lg text-gray-900 font-mono bg-gray-100 px-3 py-1 rounded-xl inline-block">
                          {contact.phone}
                        </div>
                      </td>
                      <td className="px-8 py-6 whitespace-nowrap">
                        <button
                          onClick={() => copyToClipboard(contact.phone, 'Phone number')}
                          className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg font-medium flex items-center"
                          title="Copy phone number"
                        >
                          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                          </svg>
                          Copy
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Submissions Tab */}
        {activeTab === 'submissions' && (
          <div className="bg-white/80 backdrop-blur-xl shadow-2xl rounded-3xl overflow-hidden border border-white/20 animate-fade-in-up delay-400">
            <div className="px-8 py-6 border-b border-gray-200/50 bg-gradient-to-r from-purple-50 to-indigo-50">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mr-4 shadow-lg">
                  <span className="text-white text-lg">📝</span>
                </div>
                <h3 className="text-2xl font-bold text-gray-900">Campaign Submissions</h3>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                  <tr>
                    <th className="px-8 py-4 text-left text-sm font-bold text-gray-900 uppercase tracking-wider">
                      Message Content
                    </th>
                    <th className="px-8 py-4 text-left text-sm font-bold text-gray-900 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-8 py-4 text-left text-sm font-bold text-gray-900 uppercase tracking-wider">
                      Submitted Date
                    </th>
                    <th className="px-8 py-4 text-left text-sm font-bold text-gray-900 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white/60 divide-y divide-gray-200/50">
                  {campaign.submissions.map((submission) => (
                    <tr key={submission.id} className="hover:bg-purple-50/80 transition-colors duration-200">
                      <td className="px-8 py-6">
                        <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-4 max-w-xs">
                          <div className="text-sm text-gray-900 line-clamp-3 leading-relaxed mb-2">
                            {submission.message}
                          </div>
                          <button
                            onClick={() => copyToClipboard(submission.message, 'Message')}
                            className="text-blue-600 hover:text-blue-800 text-xs font-semibold flex items-center transition-colors duration-200"
                            title="Copy message"
                          >
                            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                            </svg>
                            Copy
                          </button>
                        </div>
                      </td>
                      <td className="px-8 py-6 whitespace-nowrap">
                        <span className={`inline-flex px-4 py-2 text-sm font-bold rounded-2xl ${
                          submission.status === 'APPROVED'
                            ? 'bg-gradient-to-r from-green-400 to-green-500 text-green-900'
                            : submission.status === 'REJECTED'
                            ? 'bg-gradient-to-r from-red-400 to-red-500 text-red-900'
                            : submission.status === 'SENT'
                            ? 'bg-gradient-to-r from-blue-400 to-blue-500 text-blue-900'
                            : 'bg-gradient-to-r from-yellow-400 to-yellow-500 text-yellow-900'
                        }`}>
                          {submission.status}
                        </span>
                      </td>
                      <td className="px-8 py-6 whitespace-nowrap text-sm text-gray-600">
                        {new Date(submission.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>
                      <td className="px-8 py-6 whitespace-nowrap">
                        <div className="flex space-x-2">
                          {submission.status === 'PENDING' && (
                            <>
                              <button
                                onClick={() => updateSubmissionStatus(submission.id, 'APPROVED')}
                                disabled={actionLoading === submission.id}
                                className="bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-2 rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg font-medium text-sm disabled:opacity-50 flex items-center"
                              >
                                {actionLoading === submission.id ? (
                                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                  </svg>
                                ) : (
                                  <>
                                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                    Approve
                                  </>
                                )}
                              </button>
                              <button
                                onClick={() => updateSubmissionStatus(submission.id, 'REJECTED')}
                                disabled={actionLoading === submission.id}
                                className="bg-gradient-to-r from-red-500 to-red-600 text-white px-4 py-2 rounded-xl hover:from-red-600 hover:to-red-700 transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg font-medium text-sm disabled:opacity-50 flex items-center"
                              >
                                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                                Reject
                              </button>
                            </>
                          )}
                          {submission.status === 'APPROVED' && (
                            <button
                              onClick={() => updateSubmissionStatus(submission.id, 'SENT')}
                              disabled={actionLoading === submission.id}
                              className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg font-medium text-sm disabled:opacity-50 flex items-center"
                            >
                              {actionLoading === submission.id ? (
                                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                              ) : (
                                <>
                                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                  </svg>
                                  Mark as Sent
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Media Tab */}
        {activeTab === 'media' && (
          <div className="bg-white/80 backdrop-blur-xl shadow-2xl rounded-3xl p-8 border border-white/20 animate-fade-in-up delay-400">
            <div className="flex items-center mb-8">
              <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mr-4 shadow-lg">
                <span className="text-white text-lg">🖼️</span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900">Media Files</h3>
            </div>
            {campaign.submissions.filter(s => s.mediaFile).length === 0 ? (
              <div className="text-center py-16">
                <div className="w-24 h-24 bg-gradient-to-r from-gray-200 to-gray-300 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <svg className="h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <h4 className="text-xl font-bold text-gray-900 mb-2">No Media Files</h4>
                <p className="text-gray-600">This campaign doesn't contain any media files.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {campaign.submissions
                  .filter(submission => submission.mediaFile)
                  .map((submission, index) => (
                    <div key={submission.id} className="bg-gradient-to-br from-white to-gray-50 border border-gray-200/50 rounded-3xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
                      <div className="aspect-video bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl flex items-center justify-center mb-4 overflow-hidden">
                        {submission.mediaFile?.match(/\.(jpg|jpeg|png|gif)$/i) ? (
                          <Image
                            src={`/uploads/campaigns/${submission.mediaFile}`}
                            alt={`Media file ${index + 1}`}
                            width={300}
                            height={200}
                            className="rounded-2xl object-cover w-full h-full"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement
                              target.style.display = 'none'
                              const fallback = target.nextElementSibling as HTMLElement
                              if (fallback) fallback.style.display = 'flex'
                            }}
                          />
                        ) : (
                          <div className="text-center">
                            <div className="text-4xl mb-3">📁</div>
                            <p className="text-sm text-gray-600 font-medium">Media File</p>
                          </div>
                        )}
                        <div className="hidden items-center justify-center text-center">
                          <div className="text-4xl mb-3">📁</div>
                          <p className="text-sm text-gray-600 font-medium">Media File</p>
                        </div>
                      </div>
                      <div className="bg-gray-100 rounded-2xl p-3 mb-4">
                        <p className="text-sm text-gray-700 truncate font-mono">
                          {submission.mediaFile}
                        </p>
                      </div>
                      <button
                        onClick={() => copyToClipboard(submission.mediaFile || '', 'Media filename')}
                        className="w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 py-3 rounded-2xl hover:from-orange-600 hover:to-orange-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl font-medium text-sm flex items-center justify-center"
                        title="Copy filename"
                      >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                        </svg>
                        Copy Filename
                      </button>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* Unsubscribed Users Modal */}
        {showUnsubscribeModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white/90 backdrop-blur-xl rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-white/20 animate-fade-in-up">
              <div className="flex justify-between items-center p-6 border-b border-gray-200/50">
                <h3 className="text-xl font-bold text-gray-900">Unsubscribed Users</h3>
                <button
                  onClick={() => {
                    setShowUnsubscribeModal(false)
                    setUnsubscribedUsers([])
                  }}
                  className="text-gray-400 hover:text-gray-600 transition-colors duration-300 p-2 hover:bg-gray-100 rounded-xl"
                >
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                  </svg>
                </button>
              </div>

              <div className="p-6">
                {unsubscribedUsers.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gradient-to-r from-green-200 to-green-300 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                      <svg className="h-8 w-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"></path>
                      </svg>
                    </div>
                    <h4 className="text-xl font-bold text-gray-900 mb-2">No Unsubscribed Users</h4>
                    <p className="text-gray-600">Great! No one has unsubscribed from this campaign yet.</p>
                  </div>
                ) : (
                  <>
                    <div className="mb-6">
                      <h4 className="text-lg font-bold text-gray-900 mb-2">Total Unsubscribed: {unsubscribedUsers.length}</h4>
                      <p className="text-gray-600">Users who clicked the unsubscribe button in WhatsApp messages</p>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="min-w-full">
                        <thead className="bg-gradient-to-r from-red-50 to-red-100">
                          <tr>
                            <th className="px-6 py-3 text-left text-sm font-bold text-red-900 uppercase tracking-wider">
                              Contact
                            </th>
                            <th className="px-6 py-3 text-left text-sm font-bold text-red-900 uppercase tracking-wider">
                              Phone Number
                            </th>
                            <th className="px-6 py-3 text-left text-sm font-bold text-red-900 uppercase tracking-wider">
                              Unsubscribed Date
                            </th>
                            <th className="px-6 py-3 text-left text-sm font-bold text-red-900 uppercase tracking-wider">
                              Campaign Mode
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white/60 divide-y divide-red-200/50">
                          {unsubscribedUsers.map((user) => (
                            <tr key={user.id} className="hover:bg-red-50/80 transition-colors duration-200">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center">
                                  <div className="w-10 h-10 bg-gradient-to-r from-red-100 to-red-200 rounded-2xl flex items-center justify-center mr-3">
                                    <span className="text-red-700 font-bold text-sm">
                                      {user.name.charAt(0).toUpperCase()}
                                    </span>
                                  </div>
                                  <div className="text-sm font-semibold text-gray-900">{user.name}</div>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm text-gray-900 font-mono bg-gray-100 px-3 py-1 rounded-xl inline-block">
                                  {user.phone}
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                {new Date(user.unsubscribedAt).toLocaleDateString('en-US', {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className="inline-flex px-3 py-1 text-xs font-semibold rounded-xl bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-800 capitalize">
                                  {user.submission?.mode || 'BULK'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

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
          .delay-300 { animation-delay: 300ms; }
          .delay-400 { animation-delay: 400ms; }
          .delay-1000 { animation-delay: 1000ms; }
          
          .line-clamp-3 {
            display: -webkit-box;
            -webkit-line-clamp: 3;
            -webkit-box-orient: vertical;
            overflow: hidden;
          }
        `}</style>
      </div>

    </div>
  )
}
