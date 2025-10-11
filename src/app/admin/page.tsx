"use client"

import React, { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"

// Force client-side rendering to avoid session context issues during build
export const dynamic = 'force-dynamic'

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
  const [copySuccess, setCopySuccess] = useState<string | null>(null)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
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
        // Refresh submissions
        const submissionsRes = await fetch('/api/submissions', {
          credentials: 'include'
        })
        if (submissionsRes.ok) {
          const submissionsData = await submissionsRes.json()
          setSubmissions(submissionsData.submissions || [])
        }
        setCopySuccess(`Status updated to ${status}`)
        setTimeout(() => setCopySuccess(null), 3000)
      }
    } catch (error) {
      console.error('Error updating submission:', error)
    } finally {
      setActionLoading(null)
    }
  }

  const deleteCampaign = async (campaignId: string) => {
    if (!confirm('Are you sure you want to delete this campaign?')) return

    setActionLoading(`delete-${campaignId}`)
    try {
      const res = await fetch(`/api/campaigns/${campaignId}`, {
        method: 'DELETE',
        credentials: 'include'
      })

      if (res.ok) {
        setCampaigns(campaigns.filter(c => c.id !== campaignId))
        setCopySuccess('Campaign deleted successfully')
        setTimeout(() => setCopySuccess(null), 3000)
      }
    } catch (error) {
      console.error('Error deleting campaign:', error)
    } finally {
      setActionLoading(null)
    }
  }

  const downloadCampaignData = async (campaignId: string) => {
    setActionLoading(`download-${campaignId}`)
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

      setCopySuccess('Campaign data downloaded successfully')
      setTimeout(() => setCopySuccess(null), 3000)
    } catch (error) {
      console.error('Error downloading campaign data:', error)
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
    setActionLoading('create-user')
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
        setCopySuccess('User created successfully')
        setTimeout(() => setCopySuccess(null), 3000)
      } else {
        const error = await res.json()
        alert(error.error || 'Failed to create user')
      }
    } catch (error) {
      console.error('Error creating user:', error)
      alert('Failed to create user')
    } finally {
      setActionLoading(null)
    }
  }

  const updateUserRole = async (userId: string, newRole: 'USER' | 'ADMIN') => {
    setActionLoading(`role-${userId}`)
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
        setCopySuccess('User role updated successfully')
        setTimeout(() => setCopySuccess(null), 3000)
      } else {
        const error = await res.json()
        alert(error.error || 'Failed to update user')
      }
    } catch (error) {
      console.error('Error updating user:', error)
      alert('Failed to update user')
    } finally {
      setActionLoading(null)
    }
  }

  const deleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      return
    }

    setActionLoading(`delete-user-${userId}`)
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
        credentials: 'include'
      })

      if (res.ok) {
        setUsers(users.filter(user => user.id !== userId))
        setCopySuccess('User deleted successfully')
        setTimeout(() => setCopySuccess(null), 3000)
      } else {
        const error = await res.json()
        alert(error.error || 'Failed to delete user')
      }
    } catch (error) {
      console.error('Error deleting user:', error)
      alert('Failed to delete user')
    } finally {
      setActionLoading(null)
    }
  }

  const updateUserPassword = async () => {
    if (!selectedUser || !newPassword) return

    setActionLoading('update-password')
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
        setCopySuccess('Password updated successfully')
        setTimeout(() => setCopySuccess(null), 3000)
      } else {
        const error = await res.json()
        alert(error.error || 'Failed to update password')
      }
    } catch (error) {
      console.error('Error updating password:', error)
      alert('Failed to update password')
    } finally {
      setActionLoading(null)
    }
  }

  const openPasswordModal = (user: User) => {
    setSelectedUser(user)
    setNewPassword('')
    setShowPasswordModal(true)
  }

  if (status === 'loading' || loading || !sessionChecked) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 relative overflow-hidden flex items-center justify-center">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-200/30 to-green-200/30 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-green-200/30 to-blue-200/30 rounded-full blur-3xl animate-pulse delay-1000"></div>
        </div>
        
        <div className="text-center relative z-10">
          <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-green-500 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl">
            <svg className="animate-spin h-10 w-10 text-white" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Loading Admin Dashboard</h2>
          <p className="text-gray-600 mb-6 text-lg">Please wait while we fetch your administrative data...</p>
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
            <p className="text-sm text-gray-600">
              Status: <span className="font-semibold">{status}</span> | 
              Session: <span className="font-semibold">{session?.user?.id ? 'Available ✅' : 'Checking... ⏳'}</span>
            </p>
          </div>
        </div>
      </div>
    )
  }

  if (status === 'unauthenticated') {
    return null
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 relative overflow-hidden flex items-center justify-center">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-200/30 to-green-200/30 rounded-full blur-3xl animate-pulse"></div>
        </div>
        
        <div className="text-center relative z-10">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-green-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl">
            <svg className="animate-spin h-8 w-8 text-white" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Authenticating</h2>
          <p className="text-gray-600">Verifying your credentials...</p>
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
      <div className="bg-white/80 backdrop-blur-xl shadow-2xl border-b border-white/20 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-8">
            <div className="animate-fade-in-up">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-3xl flex items-center justify-center mr-4 shadow-2xl">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
                    Admin Dashboard
                  </h1>
                  <p className="text-xl text-gray-600 mt-1">Complete campaign and user management center</p>
                </div>
              </div>
            </div>
            <div className="text-right animate-fade-in-up delay-200">
              <div className="bg-gradient-to-r from-purple-100 to-indigo-100 rounded-3xl p-6 border border-purple-200/50 shadow-lg">
                <p className="text-sm text-gray-600 mb-2">Administrator Access</p>
                <p className="text-lg font-bold text-gray-900">{session.user?.name || session.user?.email}</p>
                <div className="mt-2 flex items-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                  <span className="text-sm text-green-700 font-medium">Online</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Success Toast */}
      {copySuccess && (
        <div className="fixed top-24 right-6 bg-gradient-to-r from-green-500 to-green-600 text-white px-8 py-4 rounded-2xl shadow-2xl z-50 animate-fade-in-up transform hover:scale-105 transition-all duration-300">
          <div className="flex items-center">
            <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span className="font-medium">{copySuccess}</span>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative z-10">
        {/* Dashboard Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12 animate-fade-in-up">
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/20 hover:shadow-3xl transition-all duration-300 transform hover:scale-105">
            <div className="flex items-center">
              <div className="w-14 h-14 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <div className="ml-6">
                <p className="text-3xl font-bold text-gray-900">{campaigns.length}</p>
                <p className="text-blue-600 font-medium">Total Campaigns</p>
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/20 hover:shadow-3xl transition-all duration-300 transform hover:scale-105">
            <div className="flex items-center">
              <div className="w-14 h-14 bg-gradient-to-r from-green-500 to-green-600 rounded-2xl flex items-center justify-center shadow-lg">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div className="ml-6">
                <p className="text-3xl font-bold text-gray-900">{submissions.length}</p>
                <p className="text-green-600 font-medium">Submissions</p>
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/20 hover:shadow-3xl transition-all duration-300 transform hover:scale-105">
            <div className="flex items-center">
              <div className="w-14 h-14 bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                </svg>
              </div>
              <div className="ml-6">
                <p className="text-3xl font-bold text-gray-900">{users.length}</p>
                <p className="text-purple-600 font-medium">Total Users</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-10 animate-fade-in-up delay-300">
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 p-3">
            <nav className="flex space-x-3">
              {[
                { key: 'campaigns', label: `Campaigns (${campaigns.length})`, icon: '📊', color: 'from-blue-500 to-blue-600' },
                { key: 'submissions', label: `Submissions (${submissions.length})`, icon: '📝', color: 'from-green-500 to-green-600' },
                { key: 'users', label: `Users (${users.length})`, icon: '👥', color: 'from-purple-500 to-purple-600' }
              ].map(({ key, label, icon, color }) => (
                <button
                  key={key}
                  onClick={() => setActiveTab(key as any)}
                  className={`flex-1 flex items-center justify-center px-8 py-4 rounded-2xl font-bold text-lg transition-all duration-300 transform hover:scale-105 ${
                    activeTab === key
                      ? `bg-gradient-to-r ${color} text-white shadow-xl`
                      : 'text-gray-600 hover:bg-white/60 hover:text-gray-900'
                  }`}
                >
                  <span className="mr-3 text-xl">{icon}</span>
                  <span>{label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Campaigns Tab */}
        {activeTab === 'campaigns' && (
          <div className="bg-white/80 backdrop-blur-xl shadow-2xl rounded-3xl overflow-hidden border border-white/20 animate-fade-in-up delay-400">
            <div className="px-8 py-6 border-b border-gray-200/50 bg-gradient-to-r from-blue-50 to-indigo-50">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mr-4 shadow-lg">
                  <span className="text-white text-lg">📊</span>
                </div>
                <h3 className="text-2xl font-bold text-gray-900">All Campaigns</h3>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                  <tr>
                    <th className="px-8 py-4 text-left text-sm font-bold text-gray-900 uppercase tracking-wider">Campaign</th>
                    <th className="px-8 py-4 text-left text-sm font-bold text-gray-900 uppercase tracking-wider">User</th>
                    <th className="px-8 py-4 text-left text-sm font-bold text-gray-900 uppercase tracking-wider">Contacts</th>
                    <th className="px-8 py-4 text-left text-sm font-bold text-gray-900 uppercase tracking-wider">Status</th>
                    <th className="px-8 py-4 text-left text-sm font-bold text-gray-900 uppercase tracking-wider">Created</th>
                    <th className="px-8 py-4 text-left text-sm font-bold text-gray-900 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white/60 divide-y divide-gray-200/50">
                  {campaigns.map((campaign) => (
                    <tr key={campaign.id} className="hover:bg-blue-50/80 transition-colors duration-200">
                      <td className="px-8 py-6">
                        <div className="flex items-center">
                          <div className="w-12 h-12 bg-gradient-to-r from-blue-100 to-blue-200 rounded-2xl flex items-center justify-center mr-4 shadow-md">
                            <span className="text-blue-700 font-bold text-sm">
                              {campaign.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <div className="text-lg font-bold text-gray-900">{campaign.name}</div>
                            {campaign.description && (
                              <div className="text-sm text-gray-600 mt-1">{campaign.description}</div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="text-sm font-semibold text-gray-900">{campaign.user.name}</div>
                        <div className="text-sm text-gray-600">{campaign.user.email}</div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center space-x-3">
                          <div className="bg-gradient-to-r from-green-100 to-green-200 px-3 py-1 rounded-xl">
                            <span className="text-green-800 font-bold">{campaign._count.contacts}</span>
                            <span className="text-green-700 text-sm ml-1">contacts</span>
                          </div>
                          {campaign._count.contacts > 0 && (
                            <button
                              onClick={() => copyContactNumbers(campaign.id)}
                              className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-2 rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-300 transform hover:scale-110 shadow-md"
                              title="Copy contact numbers"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                              </svg>
                            </button>
                          )}
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <span className={`inline-flex px-4 py-2 text-sm font-bold rounded-2xl ${
                          campaign.status === 'ACTIVE'
                            ? 'bg-gradient-to-r from-green-400 to-green-500 text-green-900'
                            : campaign.status === 'COMPLETED'
                            ? 'bg-gradient-to-r from-blue-400 to-blue-500 text-blue-900'
                            : 'bg-gradient-to-r from-gray-400 to-gray-500 text-gray-900'
                        }`}>
                          {campaign.status}
                        </span>
                      </td>
                      <td className="px-8 py-6 text-sm text-gray-600">
                        {new Date(campaign.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => router.push(`/admin/campaigns/${campaign.id}`)}
                            className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-300 transform hover:scale-105 shadow-md font-medium text-sm"
                          >
                            👁️ View
                          </button>
                          <button
                            onClick={() => downloadCampaignData(campaign.id)}
                            disabled={actionLoading === `download-${campaign.id}`}
                            className="bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-2 rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-300 transform hover:scale-105 shadow-md font-medium text-sm disabled:opacity-50"
                          >
                            {actionLoading === `download-${campaign.id}` ? (
                              <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                            ) : (
                              <>⬇️ Download</>
                            )}
                          </button>
                          <button
                            onClick={() => deleteCampaign(campaign.id)}
                            disabled={actionLoading === `delete-${campaign.id}`}
                            className="bg-gradient-to-r from-red-500 to-red-600 text-white px-4 py-2 rounded-xl hover:from-red-600 hover:to-red-700 transition-all duration-300 transform hover:scale-105 shadow-md font-medium text-sm disabled:opacity-50"
                          >
                            {actionLoading === `delete-${campaign.id}` ? (
                              <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                            ) : (
                              <>🗑️ Delete</>
                            )}
                          </button>
                        </div>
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
            <div className="px-8 py-6 border-b border-gray-200/50 bg-gradient-to-r from-green-50 to-emerald-50">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-green-600 rounded-2xl flex items-center justify-center mr-4 shadow-lg">
                  <span className="text-white text-lg">📝</span>
                </div>
                <h3 className="text-2xl font-bold text-gray-900">Campaign Submissions</h3>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Campaign</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Message</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Interactive Elements</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Submitted</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white/60 divide-y divide-gray-200/50">
                  {submissions.map((submission) => (
                    <tr key={submission.id} className="hover:bg-green-50/80 transition-colors duration-200">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-gradient-to-r from-green-100 to-green-200 rounded-2xl flex items-center justify-center mr-3">
                            <span className="text-green-700 font-bold text-sm">
                              {submission.user.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">{submission.user.name}</div>
                            <div className="text-sm text-gray-500">{submission.user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{submission.campaign.name}</div>
                        <div className="text-sm text-gray-500">{submission.campaign._count.contacts} contacts</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-2">
                          <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-3 max-w-xs">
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
                          {(submission.url || submission.callNumber || submission.buttonTypes) && (
                            <div className="text-xs space-y-2">
                              {submission.url && (
                                <div className="flex items-center space-x-2 bg-blue-50 p-2 rounded-xl">
                                  <span className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-3 py-1 rounded-lg text-xs font-bold">
                                    🔗 URL
                                  </span>
                                  <span className="truncate max-w-xs text-blue-800 font-medium">{submission.url}</span>
                                  <button
                                    onClick={() => copyUrl(submission.url)}
                                    className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-100"
                                    title="Copy URL"
                                  >
                                    📋
                                  </button>
                                </div>
                              )}
                              {submission.callNumber && (
                                <div className="flex items-center space-x-2 bg-green-50 p-2 rounded-xl">
                                  <span className="bg-gradient-to-r from-green-500 to-green-600 text-white px-3 py-1 rounded-lg text-xs font-bold">
                                    📞 Call
                                  </span>
                                  <span className="text-green-800 font-medium">{submission.callNumber}</span>
                                  <button
                                    onClick={() => copyCallNumber(submission.callNumber)}
                                    className="text-green-600 hover:text-green-900 p-1 rounded hover:bg-green-100"
                                    title="Copy call number"
                                  >
                                    📋
                                  </button>
                                </div>
                              )}
                              {submission.buttonTypes && (
                                <div className="flex items-center space-x-2 bg-purple-50 p-2 rounded-xl">
                                  <span className="bg-gradient-to-r from-purple-500 to-purple-600 text-white px-3 py-1 rounded-lg text-xs font-bold">
                                    💬 Reply
                                  </span>
                                  <span className="truncate max-w-xs text-purple-800 font-medium">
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
                                    className="text-purple-600 hover:text-purple-900 p-1 rounded hover:bg-purple-100"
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
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(submission.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex space-x-2">
                          {submission.status === 'PENDING' && (
                            <>
                              <button
                                onClick={() => updateSubmissionStatus(submission.id, 'APPROVED')}
                                disabled={actionLoading === submission.id}
                                className="bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-2 rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-300 transform hover:scale-105 shadow-md font-medium text-sm disabled:opacity-50"
                              >
                                {actionLoading === submission.id ? (
                                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                  </svg>
                                ) : (
                                  '✅ Approve'
                                )}
                              </button>
                              <button
                                onClick={() => updateSubmissionStatus(submission.id, 'REJECTED')}
                                disabled={actionLoading === submission.id}
                                className="bg-gradient-to-r from-red-500 to-red-600 text-white px-4 py-2 rounded-xl hover:from-red-600 hover:to-red-700 transition-all duration-300 transform hover:scale-105 shadow-md font-medium text-sm disabled:opacity-50"
                              >
                                ❌ Reject
                              </button>
                            </>
                          )}
                          {submission.status === 'APPROVED' && (
                            <button
                              onClick={() => updateSubmissionStatus(submission.id, 'SENT')}
                              disabled={actionLoading === submission.id}
                              className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-300 transform hover:scale-105 shadow-md font-medium text-sm disabled:opacity-50"
                            >
                              {actionLoading === submission.id ? (
                                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                              ) : (
                                '🚀 Mark as Sent'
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

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="space-y-8 animate-fade-in-up delay-400">
            {/* Add User Button */}
            <div className="bg-white/80 backdrop-blur-xl shadow-2xl rounded-3xl p-8 border border-white/20">
              <div className="flex justify-between items-center">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mr-4 shadow-lg">
                    <span className="text-white text-lg">👥</span>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900">User Management</h3>
                </div>
                <button
                  onClick={() => setShowAddUserModal(true)}
                  className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white px-8 py-4 rounded-2xl font-bold transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-2xl flex items-center"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Add New User
                </button>
              </div>
            </div>

            {/* Users Table */}
            <div className="bg-white/80 backdrop-blur-xl shadow-2xl rounded-3xl overflow-hidden border border-white/20">
              <div className="px-8 py-6 border-b border-gray-200/50 bg-gradient-to-r from-purple-50 to-indigo-50">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mr-4 shadow-lg">
                    <span className="text-white text-lg">👥</span>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900">All Users</h3>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Campaigns</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Submissions</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Joined</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white/60 divide-y divide-gray-200/50">
                    {users.map((user) => (
                      <tr key={user.id} className="hover:bg-purple-50/80 transition-colors duration-200">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-12 h-12 bg-gradient-to-r from-purple-100 to-purple-200 rounded-2xl flex items-center justify-center mr-4 shadow-md">
                              <span className="text-purple-700 font-bold text-lg">
                                {user.name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <div>
                              <div className="text-sm font-medium text-gray-900">{user.name}</div>
                              <div className="text-sm text-gray-500">{user.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <select
                            value={user.role}
                            onChange={(e) => updateUserRole(user.id, e.target.value as 'USER' | 'ADMIN')}
                            disabled={actionLoading === `role-${user.id}` || user.id === session?.user?.id}
                            className="bg-gradient-to-r from-white to-gray-50 border-2 border-gray-200 rounded-xl px-4 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent disabled:opacity-50 transition-all duration-300"
                          >
                            <option value="USER">👤 User</option>
                            <option value="ADMIN">👑 Admin</option>
                          </select>
                          {actionLoading === `role-${user.id}` && (
                            <div className="mt-1">
                              <svg className="animate-spin h-4 w-4 text-purple-600" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="bg-gradient-to-r from-blue-100 to-blue-200 px-4 py-2 rounded-xl text-center">
                            <span className="text-blue-800 font-bold text-lg">{user._count?.campaigns || 0}</span>
                            <div className="text-blue-700 text-xs">campaigns</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="bg-gradient-to-r from-green-100 to-green-200 px-4 py-2 rounded-xl text-center">
                            <span className="text-green-800 font-bold text-lg">{user._count?.submissions || 0}</span>
                            <div className="text-green-700 text-xs">submissions</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(user.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => openPasswordModal(user)}
                              className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-300 transform hover:scale-105 shadow-md font-medium text-sm"
                            >
                              🔑 Password
                            </button>
                            {user.id !== session?.user?.id && (
                              <button
                                onClick={() => deleteUser(user.id)}
                                disabled={actionLoading === `delete-user-${user.id}`}
                                className="bg-gradient-to-r from-red-500 to-red-600 text-white px-4 py-2 rounded-xl hover:from-red-600 hover:to-red-700 transition-all duration-300 transform hover:scale-105 shadow-md font-medium text-sm disabled:opacity-50"
                              >
                                {actionLoading === `delete-user-${user.id}` ? (
                                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                  </svg>
                                ) : (
                                  '🗑️ Delete'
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
          </div>
        )}

        {/* Empty States */}
        {activeTab === 'campaigns' && campaigns.length === 0 && (
          <div className="text-center py-20 animate-fade-in-up delay-500">
            <div className="w-24 h-24 bg-gradient-to-r from-blue-200 to-blue-300 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl">
              <svg className="h-12 w-12 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">No Campaigns Yet</h3>
            <p className="text-gray-600 text-lg max-w-md mx-auto">
              Users haven't created any campaigns yet. They will appear here once created.
            </p>
          </div>
        )}

        {activeTab === 'submissions' && submissions.length === 0 && (
          <div className="text-center py-20 animate-fade-in-up delay-500">
            <div className="w-24 h-24 bg-gradient-to-r from-green-200 to-green-300 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl">
              <svg className="h-12 w-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">No Submissions Pending</h3>
            <p className="text-gray-600 text-lg max-w-md mx-auto">
              All submissions have been processed or no submissions have been made yet.
            </p>
          </div>
        )}

        {activeTab === 'users' && users.length === 0 && (
          <div className="text-center py-20 animate-fade-in-up delay-500">
            <div className="w-24 h-24 bg-gradient-to-r from-purple-200 to-purple-300 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl">
              <svg className="h-12 w-12 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">No Users Found</h3>
            <p className="text-gray-600 text-lg max-w-md mx-auto">
              Start by adding your first user to the platform.
            </p>
          </div>
        )}
      </div>

      {/* Add User Modal */}
      {showAddUserModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white/90 backdrop-blur-xl rounded-3xl max-w-md w-full shadow-2xl border border-white/20 animate-fade-in-up">
            <div className="flex justify-between items-center p-6 border-b border-gray-200/50">
              <h3 className="text-xl font-bold text-gray-900 flex items-center">
                <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl flex items-center justify-center mr-3">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                </div>
                Add New User
              </h3>
              <button
                onClick={() => {
                  setShowAddUserModal(false)
                  setNewUser({ name: '', email: '', password: '', role: 'USER' })
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors duration-300 p-2 hover:bg-gray-100 rounded-xl"
              >
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </button>
            </div>

            <div className="p-6">
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                  <input
                    type="text"
                    value={newUser.name}
                    onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                    className="w-full px-4 py-3 bg-white/60 backdrop-blur-sm border border-gray-200/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                    placeholder="Enter full name"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
                  <input
                    type="email"
                    value={newUser.email}
                    onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                    className="w-full px-4 py-3 bg-white/60 backdrop-blur-sm border border-gray-200/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                    placeholder="Enter email address"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
                  <input
                    type="password"
                    value={newUser.password}
                    onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                    className="w-full px-4 py-3 bg-white/60 backdrop-blur-sm border border-gray-200/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                    placeholder="Enter password"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">User Role</label>
                  <select
                    value={newUser.role}
                    onChange={(e) => setNewUser({ ...newUser, role: e.target.value as 'USER' | 'ADMIN' })}
                    className="w-full px-4 py-3 bg-white/60 backdrop-blur-sm border border-gray-200/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                  >
                    <option value="USER">👤 Regular User</option>
                    <option value="ADMIN">👑 Administrator</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-8 border-t border-gray-200/50 mt-8">
                <button
                  onClick={() => {
                    setShowAddUserModal(false)
                    setNewUser({ name: '', email: '', password: '', role: 'USER' })
                  }}
                  className="px-6 py-3 text-sm font-medium text-gray-700 bg-white/80 border border-gray-200 rounded-2xl hover:bg-white transition-all duration-300"
                >
                  Cancel
                </button>
                <button
                  onClick={createUser}
                  disabled={actionLoading === 'create-user' || !newUser.name || !newUser.email || !newUser.password}
                  className="px-6 py-3 text-sm font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 border border-transparent rounded-2xl hover:from-purple-700 hover:to-indigo-700 transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                >
                  {actionLoading === 'create-user' ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Creating...
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                      Create User
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Update Password Modal */}
      {showPasswordModal && selectedUser && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white/90 backdrop-blur-xl rounded-3xl max-w-md w-full shadow-2xl border border-white/20 animate-fade-in-up">
            <div className="flex justify-between items-center p-6 border-b border-gray-200/50">
              <h3 className="text-xl font-bold text-gray-900 flex items-center">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mr-3">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                Update Password
              </h3>
              <button
                onClick={() => {
                  setShowPasswordModal(false)
                  setSelectedUser(null)
                  setNewPassword('')
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors duration-300 p-2 hover:bg-gray-100 rounded-xl"
              >
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </button>
            </div>

            <div className="p-6">
              <div className="mb-6">
                <div className="flex items-center p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-200/50">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-100 to-blue-200 rounded-2xl flex items-center justify-center mr-3">
                    <span className="text-blue-700 font-bold">
                      {selectedUser.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">{selectedUser.name}</div>
                    <div className="text-sm text-gray-600">{selectedUser.email}</div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">New Password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-white/60 backdrop-blur-sm border border-gray-200/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                    placeholder="Enter new password"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-8 border-t border-gray-200/50 mt-8">
                <button
                  onClick={() => {
                    setShowPasswordModal(false)
                    setSelectedUser(null)
                    setNewPassword('')
                  }}
                  className="px-6 py-3 text-sm font-medium text-gray-700 bg-white/80 border border-gray-200 rounded-2xl hover:bg-white transition-all duration-300"
                >
                  Cancel
                </button>
                <button
                  onClick={updateUserPassword}
                  disabled={actionLoading === 'update-password' || !newPassword}
                  className="px-6 py-3 text-sm font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 border border-transparent rounded-2xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                >
                  {actionLoading === 'update-password' ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Updating...
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      Update Password
                    </>
                  )}
                </button>
              </div>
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
