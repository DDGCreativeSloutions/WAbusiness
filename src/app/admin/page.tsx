"use client"

import React, { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"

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
  }>
  _count: {
    contacts: number
    submissions: number
  }
}

interface Submission {
  id: string
  message: string
  url: string | null
  callNumber: string | null
  buttonTypes: string | null
  status: string
  createdAt: string
  user: {
    id: string
    name: string
    email: string
  }
  campaign: {
    id: string
    name: string
    contacts: Array<{
      id: string
      name: string
      phone: string
    }>
    _count: {
      contacts: number
    }
  }
}

interface User {
  id: string
  name: string
  email: string
  role: string
  createdAt: string
  _count: {
    campaigns: number
    submissions: number
  }
}

interface NewUser {
  name: string
  email: string
  password: string
  role: 'USER' | 'ADMIN'
}

export default function AdminDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'campaigns' | 'submissions' | 'users'>('campaigns')
  const [sessionChecked, setSessionChecked] = useState(false)
  const [showAddUserModal, setShowAddUserModal] = useState(false)
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [newPassword, setNewPassword] = useState('')
  const [newUser, setNewUser] = useState<NewUser>({
    name: '',
    email: '',
    password: '',
    role: 'USER'
  })

  useEffect(() => {
    console.log('Admin page - Session status:', status, 'Session:', session?.user?.id ? 'exists' : 'null')

    if (status === 'loading') {
      setSessionChecked(false)
      return
    }

    setSessionChecked(true)

    // If no session and not loading, redirect to signin
    if (!session && status === 'unauthenticated') {
      console.log('Admin page - Redirecting to signin (unauthenticated)')
      router.push('/auth/signin')
      return
    }

    // If session exists, check if user is admin
    if (session?.user) {
      console.log('Admin page - User authenticated, role:', session.user.role)
      if (session.user.role === 'ADMIN') {
        fetchData()
      } else {
        console.log('Admin page - User not admin, redirecting to dashboard')
        router.push('/dashboard')
      }
    }
  }, [session, status, router])

  // Additional check for session persistence
  useEffect(() => {
    const checkSessionPersistence = () => {
      // Check if we have session data in localStorage or cookies
      const hasSessionToken = document.cookie.includes('next-auth.session-token') ||
                             localStorage.getItem('nextauth.message') ||
                             sessionStorage.getItem('nextauth.message')

      console.log('Admin page - Session persistence check:', {
        hasCookie: document.cookie.includes('next-auth.session-token'),
        hasLocalStorage: !!localStorage.getItem('nextauth.message'),
        hasSessionStorage: !!sessionStorage.getItem('nextauth.message'),
        currentStatus: status
      })

      // If we have session tokens but no session object, force a page reload
      if (hasSessionToken && !session && status !== 'loading') {
        console.log('Admin page - Found session tokens but no session, forcing reload')
        window.location.reload()
      }
    }

    // Check session persistence after a short delay
    const timer = setTimeout(checkSessionPersistence, 1000)

    return () => clearTimeout(timer)
  }, [session, status])

  // Additional effect to handle session recovery after refresh
  useEffect(() => {
    let timeoutId: NodeJS.Timeout

    if (status === 'loading') {
      // Add a small delay to allow session to recover
      timeoutId = setTimeout(() => {
        if (status === 'loading') {
          console.log('Admin page - Session stuck in loading, forcing reload')
          // Force a session check if it's stuck in loading
          window.location.reload()
        }
      }, 3000) // Increased timeout to 3 seconds
    }

    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId)
      }
    }
  }, [status])

  // Session recovery mechanism
  useEffect(() => {
    const recoverSession = async () => {
      try {
        // Try to fetch session data directly from the API
        const response = await fetch('/api/auth/session', {
          credentials: 'include'
        })

        if (response.ok) {
          const sessionData = await response.json()
          console.log('Admin page - Session recovery attempt:', sessionData)

          // If we have session data but NextAuth doesn't see it, force a reload
          if (sessionData?.user && !session?.user) {
            console.log('Admin page - Session data found via API, forcing reload')
            window.location.reload()
          }
        }
      } catch (error) {
        console.error('Admin page - Session recovery failed:', error)
      }
    }

    // Try to recover session if we're in an inconsistent state
    if (status === 'unauthenticated' && sessionChecked) {
      const timer = setTimeout(recoverSession, 500)
      return () => clearTimeout(timer)
    }
  }, [status, sessionChecked, session])

  const fetchData = async () => {
    try {
      // Fetch campaigns with session cookie
      const campaignsRes = await fetch('/api/campaigns', {
        credentials: 'include'
      })
      if (campaignsRes.ok) {
        const campaignsData = await campaignsRes.json()
        setCampaigns(campaignsData.campaigns || [])
      } else {
        console.error('Failed to fetch campaigns:', campaignsRes.status, campaignsRes.statusText)
        // If unauthorized, redirect to signin
        if (campaignsRes.status === 401) {
          router.push('/auth/signin')
          return
        }
      }

      // Fetch submissions with session cookie
      const submissionsRes = await fetch('/api/submissions', {
        credentials: 'include'
      })
      if (submissionsRes.ok) {
        const submissionsData = await submissionsRes.json()
        setSubmissions(submissionsData.submissions || [])
      } else {
        console.error('Failed to fetch submissions:', submissionsRes.status, submissionsRes.statusText)
        // If unauthorized, redirect to signin
        if (submissionsRes.status === 401) {
          router.push('/auth/signin')
          return
        }
      }

      // Fetch users with session cookie
      const usersRes = await fetch('/api/admin/users', {
        credentials: 'include'
      })
      if (usersRes.ok) {
        const usersData = await usersRes.json()
        setUsers(usersData.users || [])
      } else {
        console.error('Failed to fetch users:', usersRes.status, usersRes.statusText)
        // If unauthorized, redirect to signin
        if (usersRes.status === 401) {
          router.push('/auth/signin')
          return
        }
      }
    } catch (error) {
      console.error('Error fetching data:', error)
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
        // Refresh submissions
        const submissionsRes = await fetch('/api/submissions', {
          credentials: 'include'
        })
        if (submissionsRes.ok) {
          const submissionsData = await submissionsRes.json()
          setSubmissions(submissionsData.submissions || [])
        }
      }
    } catch (error) {
      console.error('Error updating submission:', error)
    }
  }

  const deleteCampaign = async (campaignId: string) => {
    if (!confirm('Are you sure you want to delete this campaign?')) return

    try {
      const res = await fetch(`/api/campaigns/${campaignId}`, {
        method: 'DELETE',
        credentials: 'include'
      })

      if (res.ok) {
        setCampaigns(campaigns.filter(c => c.id !== campaignId))
      }
    } catch (error) {
      console.error('Error deleting campaign:', error)
    }
  }

  const downloadCampaignData = async (campaignId: string) => {
    try {
      // Download Excel file
      const excelRes = await fetch(`/api/campaigns/${campaignId}/download?format=excel`, {
        credentials: 'include'
      })
      if (excelRes.ok) {
        const blob = await excelRes.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.style.display = 'none'
        a.href = url
        a.download = `campaign_${campaignId}.xlsx`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      }

      // Download images if available
      const imagesRes = await fetch(`/api/campaigns/${campaignId}/download?format=images`, {
        credentials: 'include'
      })
      if (imagesRes.ok) {
        const blob = await imagesRes.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.style.display = 'none'
        a.href = url
        a.download = `campaign_${campaignId}_media.zip`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      }
    } catch (error) {
      console.error('Error downloading campaign data:', error)
    }
  }

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text)
      // You could add a toast notification here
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

  const copyContactNumbers = async (campaignId: string) => {
    try {
      const campaign = campaigns.find(c => c.id === campaignId)
      if (campaign && campaign.contacts.length > 0) {
        const phoneNumbers = campaign.contacts.map(contact => contact.phone).join(', ')
        await copyToClipboard(phoneNumbers, 'Contact numbers')
      }
    } catch (error) {
      console.error('Failed to copy contact numbers:', error)
    }
  }

  const copyUrl = async (url: string | null) => {
    if (url) {
      await copyToClipboard(url, 'URL')
    }
  }

  const copyCallNumber = async (callNumber: string | null) => {
    if (callNumber) {
      await copyToClipboard(callNumber, 'Call number')
    }
  }

  const copyButtonTypes = async (buttonTypes: string | null) => {
    if (buttonTypes) {
      try {
        const buttonTypesObj = JSON.parse(buttonTypes)
        const buttonTypesText = Object.entries(buttonTypesObj)
          .filter(([key, value]) => value === true)
          .map(([key]) => key)
          .join(', ')
        await copyToClipboard(buttonTypesText, 'Button types')
      } catch (error) {
        console.error('Failed to parse button types:', error)
      }
    }
  }

  const createUser = async () => {
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newUser),
        credentials: 'include'
      })

      if (res.ok) {
        const data = await res.json()
        setUsers([data.user, ...users])
        setShowAddUserModal(false)
        setNewUser({ name: '', email: '', password: '', role: 'USER' })
      } else {
        const error = await res.json()
        alert(error.error || 'Failed to create user')
      }
    } catch (error) {
      console.error('Error creating user:', error)
      alert('Failed to create user')
    }
  }

  const updateUserRole = async (userId: string, newRole: 'USER' | 'ADMIN') => {
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ role: newRole }),
        credentials: 'include'
      })

      if (res.ok) {
        const data = await res.json()
        setUsers(users.map(user =>
          user.id === userId ? { ...user, role: data.user.role } : user
        ))
      } else {
        const error = await res.json()
        alert(error.error || 'Failed to update user')
      }
    } catch (error) {
      console.error('Error updating user:', error)
      alert('Failed to update user')
    }
  }

  const deleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      return
    }

    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
        credentials: 'include'
      })

      if (res.ok) {
        setUsers(users.filter(user => user.id !== userId))
      } else {
        const error = await res.json()
        alert(error.error || 'Failed to delete user')
      }
    } catch (error) {
      console.error('Error deleting user:', error)
      alert('Failed to delete user')
    }
  }

  const updateUserPassword = async () => {
    if (!selectedUser || !newPassword) return

    try {
      const res = await fetch(`/api/admin/users/${selectedUser.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ password: newPassword }),
        credentials: 'include'
      })

      if (res.ok) {
        setShowPasswordModal(false)
        setNewPassword('')
        setSelectedUser(null)
        alert('Password updated successfully')
      } else {
        const error = await res.json()
        alert(error.error || 'Failed to update password')
      }
    } catch (error) {
      console.error('Error updating password:', error)
      alert('Failed to update password')
    }
  }

  const openPasswordModal = (user: User) => {
    setSelectedUser(user)
    setNewPassword('')
    setShowPasswordModal(true)
  }

  if (status === 'loading' || loading || !sessionChecked) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading admin dashboard...</p>
          <p className="mt-2 text-sm text-gray-500">
            Status: {status} | Session: {session?.user?.id ? 'Available' : 'None'}
          </p>
        </div>
      </div>
    )
  }

  if (status === 'unauthenticated') {
    return null
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Authenticating...</p>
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
              <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-gray-600">Manage campaigns and submissions</p>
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
                onClick={() => setActiveTab('campaigns')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'campaigns'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Campaigns ({campaigns.length})
              </button>
              <button
                onClick={() => setActiveTab('submissions')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'submissions'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Submissions ({submissions.length})
              </button>
              <button
                onClick={() => setActiveTab('users')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'users'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Users ({users.length})
              </button>
            </nav>
          </div>
        </div>

        {/* Campaigns Tab */}
        {activeTab === 'campaigns' && (
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">All Campaigns</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Campaign
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Contacts
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Created
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {campaigns.map((campaign) => (
                    <tr key={campaign.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{campaign.name}</div>
                          {campaign.description && (
                            <div className="text-sm text-gray-500">{campaign.description}</div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{campaign.user.name}</div>
                        <div className="text-sm text-gray-500">{campaign.user.email}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div className="flex items-center space-x-2">
                          <span>{campaign._count.contacts} contacts</span>
                          {campaign._count.contacts > 0 && (
                            <button
                              onClick={() => copyContactNumbers(campaign.id)}
                              className="text-blue-600 hover:text-blue-900 text-xs"
                              title="Copy contact numbers"
                            >
                              📋
                            </button>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          campaign.status === 'ACTIVE'
                            ? 'bg-green-100 text-green-800'
                            : campaign.status === 'COMPLETED'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {campaign.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(campaign.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => router.push(`/admin/campaigns/${campaign.id}`)}
                          className="text-blue-600 hover:text-blue-900 mr-4"
                        >
                          View
                        </button>
                        <button
                          onClick={() => downloadCampaignData(campaign.id)}
                          className="text-green-600 hover:text-green-900 mr-4"
                        >
                          Download
                        </button>
                        <button
                          onClick={() => deleteCampaign(campaign.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Delete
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
                      User
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Campaign
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Message
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Interactive Elements
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Submitted
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {submissions.map((submission) => (
                    <tr key={submission.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{submission.user.name}</div>
                        <div className="text-sm text-gray-500">{submission.user.email}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{submission.campaign.name}</div>
                        <div className="text-sm text-gray-500">{submission.campaign._count.contacts} contacts</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-2">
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
                          {(submission.url || submission.callNumber || submission.buttonTypes) && (
                            <div className="text-xs text-gray-600 space-y-1">
                              {submission.url && (
                                <div className="flex items-center space-x-1">
                                  <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                                    URL Button
                                  </span>
                                  <span className="truncate max-w-xs">{submission.url}</span>
                                  <button
                                    onClick={() => copyUrl(submission.url)}
                                    className="text-blue-600 hover:text-blue-900"
                                    title="Copy URL"
                                  >
                                    📋
                                  </button>
                                </div>
                              )}
                              {submission.callNumber && (
                                <div className="flex items-center space-x-1">
                                  <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">
                                    Call Button
                                  </span>
                                  <span>{submission.callNumber}</span>
                                  <button
                                    onClick={() => copyCallNumber(submission.callNumber)}
                                    className="text-green-600 hover:text-green-900"
                                    title="Copy call number"
                                  >
                                    📋
                                  </button>
                                </div>
                              )}
                              {submission.buttonTypes && (
                                <div className="flex items-center space-x-1">
                                  <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-xs">
                                    Quick Reply
                                  </span>
                                  <span className="truncate max-w-xs">
                                    {(() => {
                                      try {
                                        const buttonTypesObj = JSON.parse(submission.buttonTypes!)
                                        const activeTypes = Object.entries(buttonTypesObj)
                                          .filter(([key, value]) => value === true)
                                          .map(([key]) => key)
                                        return activeTypes.join(', ')
                                      } catch (error) {
                                        return 'Invalid format'
                                      }
                                    })()}
                                  </span>
                                  <button
                                    onClick={() => copyButtonTypes(submission.buttonTypes)}
                                    className="text-purple-600 hover:text-purple-900"
                                    title="Copy button types"
                                  >
                                    📋
                                  </button>
                                </div>
                              )}
                            </div>
                          )}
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

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            {/* Add User Button */}
            <div className="bg-white shadow rounded-lg p-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium text-gray-900">User Management</h3>
                <button
                  onClick={() => setShowAddUserModal(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                >
                  Add New User
                </button>
              </div>
            </div>

            {/* Users Table */}
            <div className="bg-white shadow rounded-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">All Users</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        User
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Role
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Campaigns
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Submissions
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Joined
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {users.map((user) => (
                      <tr key={user.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{user.name}</div>
                          <div className="text-sm text-gray-500">{user.email}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <select
                            value={user.role}
                            onChange={(e) => updateUserRole(user.id, e.target.value as 'USER' | 'ADMIN')}
                            className={`text-xs font-semibold rounded-full px-2 py-1 ${
                              user.role === 'ADMIN'
                                ? 'bg-purple-100 text-purple-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}
                            disabled={user.id === session?.user?.id}
                          >
                            <option value="USER">USER</option>
                            <option value="ADMIN">ADMIN</option>
                          </select>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {user._count.campaigns}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {user._count.submissions}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(user.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => openPasswordModal(user)}
                              className="text-blue-600 hover:text-blue-900"
                            >
                              Reset Password
                            </button>
                            {user.id !== session?.user?.id && (
                              <button
                                onClick={() => deleteUser(user.id)}
                                className="text-red-600 hover:text-red-900"
                              >
                                Delete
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
          </div>
        )}

        {/* Add User Modal */}
        {showAddUserModal && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Add New User</h3>
                <form onSubmit={(e) => { e.preventDefault(); createUser(); }}>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Name
                    </label>
                    <input
                      type="text"
                      value={newUser.name}
                      onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      value={newUser.email}
                      onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Password
                    </label>
                    <input
                      type="password"
                      value={newUser.password}
                      onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                      minLength={6}
                    />
                  </div>
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Role
                    </label>
                    <select
                      value={newUser.role}
                      onChange={(e) => setNewUser({...newUser, role: e.target.value as 'USER' | 'ADMIN'})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="USER">User</option>
                      <option value="ADMIN">Admin</option>
                    </select>
                  </div>
                  <div className="flex justify-end space-x-3">
                    <button
                      type="button"
                      onClick={() => setShowAddUserModal(false)}
                      className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                    >
                      Create User
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Reset Password Modal */}
        {showPasswordModal && selectedUser && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Reset Password for {selectedUser.name}
                </h3>
                <form onSubmit={(e) => { e.preventDefault(); updateUserPassword(); }}>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      New Password
                    </label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                      minLength={6}
                      placeholder="Enter new password"
                    />
                  </div>
                  <div className="mb-4 text-sm text-gray-600">
                    <p>• Password must be at least 6 characters long</p>
                    <p>• User will need to login with the new password</p>
                  </div>
                  <div className="flex justify-end space-x-3">
                    <button
                      type="button"
                      onClick={() => {
                        setShowPasswordModal(false)
                        setNewPassword('')
                        setSelectedUser(null)
                      }}
                      className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                    >
                      Update Password
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}