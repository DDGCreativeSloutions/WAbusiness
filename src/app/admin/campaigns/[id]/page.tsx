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

export default function AdminCampaignView() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const params = useParams()
  const [campaign, setCampaign] = useState<Campaign | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'details' | 'contacts' | 'submissions' | 'media'>('details')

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

  const updateSubmissionStatus = async (submissionId: string, status: string, rejectionReason?: string) => {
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
        fetchCampaign()
      }
    } catch (error) {
      console.error('Error updating submission:', error)
    }
  }

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text)
      console.log(`${type} copied to clipboard`)
    } catch (error) {
      console.error('Failed to copy to clipboard:', error)
      // Fallback for older browsers
      const textArea = document.createElement('textarea')
      textArea.value = text
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand('copy')
      document.body.removeChild(textArea)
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
      }
    } catch (error) {
      console.error('Error downloading campaign data:', error)
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading campaign details...</p>
        </div>
      </div>
    )
  }

  if (!session || !campaign) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Campaign not found or access denied.</p>
          <button
            onClick={() => router.push('/admin')}
            className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            Back to Admin Dashboard
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <button
                onClick={() => router.push('/admin')}
                className="text-blue-600 hover:text-blue-900 mb-2 flex items-center"
              >
                ← Back to Admin Dashboard
              </button>
              <h1 className="text-2xl font-bold text-gray-900">{campaign.name}</h1>
              <p className="text-gray-600">Campaign Details and Management</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Logged in as</p>
              <p className="text-sm font-medium text-gray-900">{session.user?.name || session.user?.email}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="mb-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('details')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'details'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Details
              </button>
              <button
                onClick={() => setActiveTab('contacts')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'contacts'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Contacts ({campaign._count?.contacts || 0})
              </button>
              <button
                onClick={() => setActiveTab('submissions')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'submissions'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Submissions ({campaign._count?.submissions || 0})
              </button>
              <button
                onClick={() => setActiveTab('media')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'media'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Media Files
              </button>
            </nav>
          </div>
        </div>

        {/* Details Tab */}
        {activeTab === 'details' && (
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Campaign Information</h3>
            <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
              <div>
                <dt className="text-sm font-medium text-gray-500">Campaign Name</dt>
                <dd className="mt-1 text-sm text-gray-900">{campaign.name}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Status</dt>
                <dd className="mt-1">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    campaign.status === 'ACTIVE'
                      ? 'bg-green-100 text-green-800'
                      : campaign.status === 'COMPLETED'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {campaign.status}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Created By</dt>
                <dd className="mt-1 text-sm text-gray-900">{campaign.user.name}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">User Email</dt>
                <dd className="mt-1 text-sm text-gray-900">{campaign.user.email}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Created Date</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {new Date(campaign.createdAt).toLocaleDateString()}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Total Contacts</dt>
                <dd className="mt-1 text-sm text-gray-900">{campaign._count?.contacts || 0}</dd>
              </div>
              {campaign.description && (
                <div className="sm:col-span-2">
                  <dt className="text-sm font-medium text-gray-500">Description</dt>
                  <dd className="mt-1 text-sm text-gray-900">{campaign.description}</dd>
                </div>
              )}
            </dl>

            <div className="mt-6 flex space-x-4">
              <button
                onClick={() => downloadCampaignData('excel')}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                Download Excel
              </button>
              <button
                onClick={() => downloadCampaignData('images')}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                Download Media
              </button>
            </div>
          </div>
        )}

        {/* Contacts Tab */}
        {activeTab === 'contacts' && (
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-medium text-gray-900">Contact List</h3>
              {campaign.contacts.length > 0 && (
                <button
                  onClick={copyContactNumbers}
                  className="text-blue-600 hover:text-blue-900 text-sm"
                  title="Copy all contact numbers"
                >
                  📋 Copy All Numbers
                </button>
              )}
            </div>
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
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {campaign.contacts.map((contact) => (
                    <tr key={contact.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {contact.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {contact.phone}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => copyToClipboard(contact.phone, 'Phone number')}
                          className="text-blue-600 hover:text-blue-900"
                          title="Copy phone number"
                        >
                          📋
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
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Campaign Submissions</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Message
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Submitted Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {campaign.submissions.map((submission) => (
                    <tr key={submission.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <div className="text-sm text-gray-900 max-w-xs truncate">
                            {submission.message}
                          </div>
                          <button
                            onClick={() => copyToClipboard(submission.message, 'Message')}
                            className="text-blue-600 hover:text-blue-900 text-xs"
                            title="Copy message"
                          >
                            📋
                          </button>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          submission.status === 'APPROVED'
                            ? 'bg-green-100 text-green-800'
                            : submission.status === 'REJECTED'
                            ? 'bg-red-100 text-red-800'
                            : submission.status === 'SENT'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {submission.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(submission.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {submission.status === 'PENDING' && (
                          <>
                            <button
                              onClick={() => updateSubmissionStatus(submission.id, 'APPROVED')}
                              className="text-green-600 hover:text-green-900 mr-2"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => updateSubmissionStatus(submission.id, 'REJECTED')}
                              className="text-red-600 hover:text-red-900"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {submission.status === 'APPROVED' && (
                          <button
                            onClick={() => updateSubmissionStatus(submission.id, 'SENT')}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            Mark as Sent
                          </button>
                        )}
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
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Media Files</h3>
            {campaign.submissions.filter(s => s.mediaFile).length === 0 ? (
              <p className="text-gray-500">No media files found for this campaign.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {campaign.submissions
                  .filter(submission => submission.mediaFile)
                  .map((submission, index) => (
                    <div key={submission.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="aspect-video bg-gray-100 rounded-lg flex items-center justify-center mb-2">
                        {submission.mediaFile?.match(/\.(jpg|jpeg|png|gif)$/i) ? (
                          <Image
                            src={`/uploads/campaigns/${submission.mediaFile}`}
                            alt={`Media file ${index + 1}`}
                            width={300}
                            height={200}
                            className="rounded-lg object-cover"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement
                              target.style.display = 'none'
                              const fallback = target.nextElementSibling as HTMLElement
                              if (fallback) fallback.style.display = 'flex'
                            }}
                          />
                        ) : (
                          <div className="text-center">
                            <div className="text-4xl mb-2">📁</div>
                            <p className="text-sm text-gray-500">Media File</p>
                          </div>
                        )}
                        <div className="hidden items-center justify-center text-center">
                          <div className="text-4xl mb-2">📁</div>
                          <p className="text-sm text-gray-500">Media File</p>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 truncate">
                        {submission.mediaFile}
                      </p>
                      <button
                        onClick={() => copyToClipboard(submission.mediaFile || '', 'Media filename')}
                        className="mt-2 text-blue-600 hover:text-blue-900 text-xs"
                        title="Copy filename"
                      >
                        📋 Copy Filename
                      </button>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}