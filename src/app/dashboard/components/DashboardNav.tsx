"use client"

import React from "react"
import { signOut } from "next-auth/react"
import Link from "next/link"

interface DashboardNavProps {
  user: {
    id: string
    email: string
    name: string
    role: string
  }
}

interface CreditInfo {
  premiumSms: number
  smsCredits: number
  creditsUsed: number
  voiceCredits: number
  emailCredits: string
}

interface DashboardNavProps {
  user: {
    id: string
    email: string
    name: string
    role: string
  }
  credits?: Partial<CreditInfo>
  onSignOut?: () => void
}

export function DashboardNav({ user, credits, onSignOut }: DashboardNavProps) {
  // Default credit values
  const defaultCredits: CreditInfo = {
    premiumSms: 0,
    smsCredits: 92728,
    creditsUsed: 0,
    voiceCredits: 0,
    emailCredits: "NA"
  }

  const creditInfo = { ...defaultCredits, ...credits }

  const handleSignOut = () => {
    if (onSignOut) {
      onSignOut()
    } else {
      signOut({ callbackUrl: "/" })
    }
  }

  // Error handling for missing user data
  if (!user) {
    console.error("DashboardNav: user prop is required")
    return null
  }

  return (
    <div className="bg-white shadow-sm">
      {/* Header with credits information */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-3">
            <div className="flex flex-wrap items-center justify-between text-sm">
              <div className="flex flex-wrap items-center space-x-4 space-y-1">
                <span>Premium Promotional SMS: {creditInfo.premiumSms}</span>
                <span>SMS Credits: {creditInfo.smsCredits.toLocaleString()}</span>
                <span>Credits Used: {creditInfo.creditsUsed}</span>
                <span>Username: {user.name || "Unknown"}</span>
                <a
                  href="#"
                  className="text-yellow-300 underline"
                  aria-label="View latest credits"
                >
                  (Click here to see the Latest Credits)
                </a>
              </div>
              <div className="flex items-center space-x-4 mt-2 sm:mt-0">
                <span>Voice Credits: {creditInfo.voiceCredits}</span>
                <span>Email Credits: {creditInfo.emailCredits}</span>
                <div className="flex items-center space-x-2">
                  <span>whatsapp</span>
                  <a
                    href="#"
                    className="bg-green-500 text-white px-2 py-1 rounded text-xs"
                    aria-label="Get WhatsApp Business Green Tick"
                  >
                    Get your WhatsApp Business Green Tick in 2 Mins
                  </a>
                  <span className="bg-orange-500 text-white px-1 rounded text-xs">
                    NEW
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="bg-white shadow" role="navigation" aria-label="Main navigation">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex space-x-8">
              <Link
                href="/dashboard"
                className="border-b-2 border-blue-500 text-blue-600 px-1 pt-1 pb-4 text-sm font-medium"
                aria-current="page"
              >
                Home
              </Link>

              <Link
                href="/dashboard"
                className="border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 px-1 pt-1 pb-4 text-sm font-medium"
              >
                Bulk WhatsApp
              </Link>
              <Link
                href="/dashboard/reports"
                className="border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 px-1 pt-1 pb-4 text-sm font-medium"
              >
                Reports
              </Link>
              <a
                href="#"
                className="border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 px-1 pt-1 pb-4 text-sm font-medium"
              >
                Profile
              </a>
              <a
                href="#"
                className="border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 px-1 pt-1 pb-4 text-sm font-medium"
              >
                Complaint Box
              </a>
              <button
                onClick={handleSignOut}
                className="border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 px-1 pt-1 pb-4 text-sm font-medium"
                aria-label="Sign out"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </nav>
    </div>
  )
}