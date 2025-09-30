"use client"

import React, { useState } from "react"
import { signOut } from "next-auth/react"
import Link from "next/link"

interface DashboardNavProps {
  user: {
    id: string
    email: string
    name: string
    role: string
  }
  onSignOut?: () => void
}

export function DashboardNav({ user, onSignOut }: DashboardNavProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [showCreditsModal, setShowCreditsModal] = useState(false)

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

  const mockCredits = {
    whatsappCredits: 5000,
    smsCredits: 92728,
    emailCredits: 1500,
    voiceCredits: 200,
    usedCredits: 2272
  }

  return (
    <div className="relative">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-64 h-32 bg-gradient-to-l from-blue-200/20 to-green-200/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-48 h-24 bg-gradient-to-r from-green-200/20 to-blue-200/20 rounded-full blur-3xl"></div>
      </div>

      {/* Header with credits information */}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-green-600 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/90 to-green-600/90 backdrop-blur-sm"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="py-4">
            <div className="flex flex-wrap items-center justify-between">
              <div className="flex flex-wrap items-center space-x-6">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <span className="text-sm font-medium">
                    Welcome, <span className="text-yellow-300 font-semibold">{user.name || "User"}</span>
                  </span>
                </div>
                <button
                  onClick={() => setShowCreditsModal(true)}
                  className="text-yellow-300 hover:text-yellow-200 underline text-sm font-medium transition-all duration-300 transform hover:scale-105 flex items-center space-x-1"
                  aria-label="View latest credits"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                  </svg>
                  <span>View Credits</span>
                </button>
              </div>

              <div className="flex items-center space-x-4 mt-2 lg:mt-0">
                <div className="flex items-center space-x-3 bg-white/10 backdrop-blur-sm rounded-2xl px-4 py-2 border border-white/20">
                  <div className="flex items-center space-x-2">
                    <svg className="w-5 h-5 text-green-300" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347"/>
                    </svg>
                    <span className="text-sm font-medium">WhatsApp Business</span>
                  </div>
                  <a
                    href="#"
                    className="bg-green-500 hover:bg-green-400 text-white px-3 py-1 rounded-xl text-xs font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                    aria-label="Get WhatsApp Business Green Tick"
                  >
                    Get Green Tick
                  </a>
                  <span className="bg-orange-500 text-white px-2 py-1 rounded-full text-xs font-bold animate-pulse">
                    NEW
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="bg-white/90 backdrop-blur-xl shadow-lg border-b border-white/20 sticky top-0 z-30" role="navigation" aria-label="Main navigation">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            {/* Desktop Navigation */}
            <div className="hidden md:flex space-x-8">
              <Link
                href="/dashboard"
                className="border-b-2 border-blue-500 text-blue-600 px-1 pt-1 pb-4 text-sm font-semibold transition-all duration-300 relative group"
                aria-current="page"
              >
                <div className="flex items-center space-x-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                  </svg>
                  <span>Home</span>
                </div>
              </Link>

              <Link
                href="/dashboard"
                className="border-b-2 border-transparent text-gray-500 hover:text-blue-600 hover:border-blue-300 px-1 pt-1 pb-4 text-sm font-medium transition-all duration-300 group"
              >
                <div className="flex items-center space-x-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  <span>Bulk WhatsApp</span>
                </div>
              </Link>

              <Link
                href="/dashboard/reports"
                className="border-b-2 border-transparent text-gray-500 hover:text-green-600 hover:border-green-300 px-1 pt-1 pb-4 text-sm font-medium transition-all duration-300 group"
              >
                <div className="flex items-center space-x-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  <span>Reports</span>
                </div>
              </Link>

              <a
                href="#"
                className="border-b-2 border-transparent text-gray-500 hover:text-purple-600 hover:border-purple-300 px-1 pt-1 pb-4 text-sm font-medium transition-all duration-300 group"
              >
                <div className="flex items-center space-x-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Profile</span>
                </div>
              </a>

              <a
                href="#"
                className="border-b-2 border-transparent text-gray-500 hover:text-orange-600 hover:border-orange-300 px-1 pt-1 pb-4 text-sm font-medium transition-all duration-300 group"
              >
                <div className="flex items-center space-x-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 4v-4z" />
                  </svg>
                  <span>Support</span>
                </div>
              </a>

              <button
                onClick={handleSignOut}
                className="border-b-2 border-transparent text-gray-500 hover:text-red-600 hover:border-red-300 px-1 pt-1 pb-4 text-sm font-medium transition-all duration-300 group"
                aria-label="Sign out"
              >
                <div className="flex items-center space-x-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  <span>Sign out</span>
                </div>
              </button>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="text-gray-500 hover:text-gray-700 focus:outline-none focus:text-gray-700 transition-colors duration-300"
                aria-label="Toggle mobile menu"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  {isMobileMenuOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  )}
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white/95 backdrop-blur-xl border-t border-gray-200/50 shadow-xl">
            <div className="px-4 pt-2 pb-3 space-y-1">
              <Link
                href="/dashboard"
                className="bg-blue-50 border-l-4 border-blue-500 text-blue-700 block pl-3 pr-4 py-3 text-base font-semibold"
                aria-current="page"
              >
                🏠 Home
              </Link>
              <Link
                href="/dashboard"
                className="text-gray-600 hover:bg-gray-50 hover:text-gray-900 block pl-3 pr-4 py-3 text-base font-medium rounded-lg transition-all duration-300"
              >
                💬 Bulk WhatsApp
              </Link>
              <Link
                href="/dashboard/reports"
                className="text-gray-600 hover:bg-gray-50 hover:text-gray-900 block pl-3 pr-4 py-3 text-base font-medium rounded-lg transition-all duration-300"
              >
                📊 Reports
              </Link>
              <a
                href="#"
                className="text-gray-600 hover:bg-gray-50 hover:text-gray-900 block pl-3 pr-4 py-3 text-base font-medium rounded-lg transition-all duration-300"
              >
                👤 Profile
              </a>
              <a
                href="#"
                className="text-gray-600 hover:bg-gray-50 hover:text-gray-900 block pl-3 pr-4 py-3 text-base font-medium rounded-lg transition-all duration-300"
              >
                💬 Support
              </a>
              <button
                onClick={handleSignOut}
                className="text-red-600 hover:bg-red-50 hover:text-red-700 block w-full text-left pl-3 pr-4 py-3 text-base font-medium rounded-lg transition-all duration-300"
                aria-label="Sign out"
              >
                🚪 Sign out
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* Credits Modal */}
      {showCreditsModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white/90 backdrop-blur-xl rounded-3xl max-w-2xl w-full shadow-2xl border border-white/20 animate-fade-in-up">
            <div className="flex justify-between items-center p-6 border-b border-gray-200/50">
              <h3 className="text-2xl font-bold text-gray-900 flex items-center">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-green-500 rounded-xl flex items-center justify-center mr-3">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                  </svg>
                </div>
                Your Credits Overview
              </h3>
              <button
                onClick={() => setShowCreditsModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors duration-300"
              >
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </button>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  { name: 'WhatsApp Credits', value: mockCredits.whatsappCredits, icon: '💬', color: 'from-green-500 to-green-600' },
                  { name: 'SMS Credits', value: mockCredits.smsCredits, icon: '📱', color: 'from-blue-500 to-blue-600' },
                  { name: 'Email Credits', value: mockCredits.emailCredits, icon: '📧', color: 'from-purple-500 to-purple-600' },
                  { name: 'Voice Credits', value: mockCredits.voiceCredits, icon: '📞', color: 'from-orange-500 to-orange-600' }
                ].map((credit, index) => (
                  <div key={index} className="bg-gradient-to-br from-white/80 to-gray-50/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-200/50 shadow-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className={`w-12 h-12 bg-gradient-to-r ${credit.color} rounded-2xl flex items-center justify-center shadow-lg mb-3`}>
                          <span className="text-white text-lg">{credit.icon}</span>
                        </div>
                        <h4 className="font-semibold text-gray-900 mb-1">{credit.name}</h4>
                        <p className="text-3xl font-bold text-gray-800">{credit.value.toLocaleString()}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-green-50 rounded-2xl border border-blue-200/50">
                <h4 className="font-bold text-gray-900 mb-3 flex items-center">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                  Usage Summary
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <span className="text-gray-600">Total Credits Used:</span>
                    <span className="ml-2 font-bold text-red-600">{mockCredits.usedCredits.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Remaining Credits:</span>
                    <span className="ml-2 font-bold text-green-600">{(mockCredits.whatsappCredits + mockCredits.smsCredits - mockCredits.usedCredits).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200/50 mt-6">
                <button
                  onClick={() => setShowCreditsModal(false)}
                  className="px-6 py-3 text-sm font-medium text-gray-700 bg-white/80 border border-gray-200 rounded-2xl hover:bg-white transition-all duration-300"
                >
                  Close
                </button>
                <button className="px-6 py-3 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-green-600 border border-transparent rounded-2xl hover:from-blue-700 hover:to-green-700 transition-all duration-300 shadow-lg hover:shadow-xl">
                  Buy More Credits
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
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-fade-in-up {
          animation: fade-in-up 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  )
}
