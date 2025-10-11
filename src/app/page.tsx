"use client" // Add this to make it a Client Component

import Link from "next/link"
import React from "react"
import SiteHeader from "@/components/SiteHeader"
import SiteFooter from "@/components/SiteFooter"
import { useSession } from "next-auth/react" // Add this import

// Force client-side rendering to avoid session context issues during build
export const dynamic = 'force-dynamic'

export default function Home() {
  // Handle server-side rendering where session context might not be available
  const { data: session } = useSession() // Add this to check if user is logged in

  // Handle case where session context is not available during SSR
  if (typeof window === 'undefined' && !session) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 relative overflow-hidden">
        <SiteHeader />
        <div className="max-w-7xl mx-auto py-20 px-4 sm:px-6 lg:py-32 lg:px-8 relative">
          <div className="text-center">
            <h1 className="text-6xl font-extrabold text-gray-900 sm:text-7xl md:text-8xl leading-tight">
              <span className="block">Loading...</span>
            </h1>
          </div>
        </div>
        <SiteFooter />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-200/30 to-green-200/30 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-green-200/30 to-blue-200/30 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-blue-100/20 to-green-100/20 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>

      <SiteHeader />

      {/* Hero Section with DDG Attribution */}
      <div className="max-w-7xl mx-auto py-20 px-4 sm:px-6 lg:py-32 lg:px-8 relative">
        <div className="text-center">
          {/* Floating Icons */}
          <div className="absolute top-10 left-10 opacity-20 animate-bounce delay-100">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-400 to-green-400 rounded-2xl flex items-center justify-center">
              <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347" />
              </svg>
            </div>
          </div>

          <div className="absolute top-20 right-20 opacity-20 animate-bounce delay-300">
            <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-blue-400 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0c-6.627 0-12 5.373-12 12 0 2.25.631 4.35 1.717 6.156l-1.698 5.844 6.134-1.612c1.732.946 3.735 1.478 5.847 1.478 6.627 0 12-5.373 12-12s-5.373-12-12-12z" />
              </svg>
            </div>
          </div>

          {/* DDG Attribution Badge - minimal background and fixed alignment */}
          <div className="inline-flex items-center mb-8 px-6 py-3 bg-white/80 rounded-full border border-gray-200 shadow-lg backdrop-blur-sm">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0">
                <img
                  src="https://www.designdelivergrow.store/ilogo.png"
                  alt="Design Deliver Grow Logo"
                  className="w-10 h-10 object-contain"
                />
              </div>
              <div className="text-left">
                <p className="text-xs text-gray-600 leading-none">Developed & Maintained by</p>
                <a
                  href="https://www.designdelivergrow.store"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-purple-600 hover:text-purple-700 transition-colors"
                >
                  DesignDeliverGrow
                </a>
              </div>
            </div>
          </div>

          {/* Conditional content based on login status */}
          {session?.user ? (
            // Content for logged-in users
            <>
              <h1 className="text-6xl font-extrabold text-gray-900 sm:text-7xl md:text-8xl leading-tight">
                <span className="block animate-fade-in-up">Welcome Back,</span>
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-green-600 animate-gradient-x animate-fade-in-up delay-200">
                  {session.user.email}
                </span>
              </h1>

              <p className="mt-8 max-w-3xl mx-auto text-xl text-gray-600 sm:text-2xl md:mt-10 animate-fade-in-up delay-400 leading-relaxed">
                Ready to send more WhatsApp messages? Continue managing your campaigns from your dashboard.
              </p>

              <div className="mt-12 max-w-md mx-auto sm:flex sm:justify-center md:mt-16 animate-fade-in-up delay-600">
                <div className="rounded-2xl shadow-2xl">
                  <Link
                    href="/dashboard"
                    className="w-full flex items-center justify-center px-10 py-5 border border-transparent text-lg font-semibold rounded-2xl text-white bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700 transition-all duration-300 transform hover:scale-105 shadow-2xl hover:shadow-3xl"
                  >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                    Go to Dashboard
                  </Link>
                </div>
                <div className="mt-4 rounded-2xl shadow-lg sm:mt-0 sm:ml-4">
                  <Link
                    href="/dashboard/reports"
                    className="w-full flex items-center justify-center px-10 py-5 border border-gray-200 text-lg font-semibold rounded-2xl text-gray-700 bg-white/80 backdrop-blur-sm hover:bg-white transition-all duration-300 hover:shadow-xl"
                  >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    View Reports
                  </Link>
                </div>
              </div>
            </>
          ) : (
            // Content for non-logged-in users (original content)
            <>
              <h1 className="text-6xl font-extrabold text-gray-900 sm:text-7xl md:text-8xl leading-tight">
                <span className="block animate-fade-in-up">Bulk WhatsApp</span>
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-green-600 animate-gradient-x animate-fade-in-up delay-200">
                  Messaging Platform
                </span>
              </h1>

              <p className="mt-8 max-w-3xl mx-auto text-xl text-gray-600 sm:text-2xl md:mt-10 animate-fade-in-up delay-400 leading-relaxed">
                Send personalized WhatsApp messages to thousands of contacts instantly.
                Upload your list, compose your message, and reach your audience with ease.
              </p>

              <div className="mt-12 max-w-md mx-auto sm:flex sm:justify-center md:mt-16 animate-fade-in-up delay-600">
                <div className="rounded-2xl shadow-2xl">
                  <Link
                    href="/contact"
                    className="w-full flex items-center justify-center px-10 py-5 border border-transparent text-lg font-semibold rounded-2xl text-white bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700 transition-all duration-300 transform hover:scale-105 shadow-2xl hover:shadow-3xl"
                  >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    Contact
                  </Link>
                </div>
                <div className="mt-4 rounded-2xl shadow-lg sm:mt-0 sm:ml-4">
                  <Link
                    href="/auth/signin"
                    className="w-full flex items-center justify-center px-10 py-5 border border-gray-200 text-lg font-semibold rounded-2xl text-gray-700 bg-white/80 backdrop-blur-sm hover:bg-white transition-all duration-300 hover:shadow-xl"
                  >
                    Sign In
                  </Link>
                </div>
              </div>
            </>
          )}

          {/* Stats Section */}
          <div className="mt-20 grid grid-cols-1 gap-8 sm:grid-cols-3 animate-fade-in-up delay-800">
            <div className="text-center">
              <div className="text-4xl font-bold text-gray-900 bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">10M+</div>
              <div className="text-gray-600 mt-2">Messages Sent</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-gray-900 bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">50K+</div>
              <div className="text-gray-600 mt-2">Happy Customers</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-gray-900 bg-gradient-to-r from-purple-600 to-green-600 bg-clip-text text-transparent">99.9%</div>
              <div className="text-gray-600 mt-2">Delivery Rate</div>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div className="mt-32">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-bold text-gray-900 sm:text-5xl animate-fade-in-up">
              Everything you need for bulk messaging
            </h2>
            <p className="mt-6 text-xl text-gray-600 animate-fade-in-up delay-200">
              Powerful features to help you reach your audience effectively
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: "M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10",
                title: "Easy Upload",
                description: "Upload Excel files with names and phone numbers. Support for multiple formats.",
                gradient: "from-blue-500 to-blue-600",
                delay: "100"
              },
              {
                icon: "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z",
                title: "Rich Messages",
                description: "Add URLs, call buttons, and unsubscribe links to your messages.",
                gradient: "from-green-500 to-green-600",
                delay: "200"
              },
              {
                icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
                title: "Admin Approval",
                description: "All campaigns go through admin review for quality control.",
                gradient: "from-purple-500 to-purple-600",
                delay: "300"
              },
              {
                icon: "M13 10V3L4 14h7v7l9-11h-7z",
                title: "Instant Delivery",
                description: "Messages are delivered instantly to all contacts in your list.",
                gradient: "from-orange-500 to-orange-600",
                delay: "400"
              },
              {
                icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
                title: "Analytics",
                description: "Track delivery status and campaign performance.",
                gradient: "from-red-500 to-red-600",
                delay: "500"
              },
              {
                icon: "M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z",
                title: "Secure",
                description: "Enterprise-grade security with role-based access control.",
                gradient: "from-indigo-500 to-indigo-600",
                delay: "600"
              }
            ].map((feature, index) => (
              <div
                key={index}
                className={`bg-white/80 backdrop-blur-sm overflow-hidden shadow-xl rounded-3xl hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 animate-fade-in-up delay-${feature.delay} group`}
              >
                <div className="p-10">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className={`w-16 h-16 bg-gradient-to-r ${feature.gradient} rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-110`}>
                        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={feature.icon} />
                        </svg>
                      </div>
                    </div>
                    <div className="ml-6">
                      <h3 className="text-2xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors duration-300">
                        {feature.title}
                      </h3>
                      <p className="mt-3 text-gray-600 leading-relaxed">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sample Excel Section */}
        <div className="mt-24 bg-gradient-to-r from-white/90 to-gray-50/90 backdrop-blur-sm shadow-2xl rounded-3xl p-10 border border-white/20 animate-fade-in-up delay-700">
          <div className="flex items-start space-x-6">
            <div className="flex-shrink-0">
              <div className="w-16 h-16 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
            </div>
            <div className="flex-1">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Sample Excel Format
              </h2>
              <p className="text-gray-600 mb-6 text-lg">
                Download our sample Excel file to see the correct format:
              </p>
              <a
                href="/sample-contacts.xlsx"
                download
                className="inline-flex items-center px-8 py-4 border border-transparent text-lg font-semibold rounded-2xl text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
              >
                <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Download Sample Excel
              </a>
              <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white/60 rounded-2xl p-6 border border-gray-200/50">
                  <h4 className="font-bold text-gray-900 mb-3 flex items-center">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                    Format Requirements
                  </h4>
                  <ul className="space-y-2 text-gray-600">
                    <li className="flex items-center"><span className="w-1 h-1 bg-gray-400 rounded-full mr-2"></span>First column: Name (text)</li>
                    <li className="flex items-center"><span className="w-1 h-1 bg-gray-400 rounded-full mr-2"></span>Second column: Phone (numbers only)</li>
                  </ul>
                </div>
                <div className="bg-white/60 rounded-2xl p-6 border border-gray-200/50">
                  <h4 className="font-bold text-gray-900 mb-3 flex items-center">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                    File Specifications
                  </h4>
                  <ul className="space-y-2 text-gray-600">
                    <li className="flex items-center"><span className="w-1 h-1 bg-gray-400 rounded-full mr-2"></span>Maximum 1000 contacts per file</li>
                    <li className="flex items-center"><span className="w-1 h-1 bg-gray-400 rounded-full mr-2"></span>Only .xlsx or .xls files accepted</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* DDG Showcase Section */}
        <div className="mt-32 bg-gradient-to-br from-purple-50/90 to-blue-50/90 backdrop-blur-sm shadow-2xl rounded-3xl p-6 md:p-12 border border-purple-200/50 animate-fade-in-up delay-800">
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-16 h-16 md:w-20 md:h-20 rounded-2xl md:rounded-3xl mb-6 shadow-xl mx-auto">
              <img
                src="https://www.designdelivergrow.store/ilogo.png"
                alt="Design Deliver Grow Logo"
                className="w-16 h-16 object-contain"
              />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Crafted by
              <a
                href="https://www.designdelivergrow.store"
                target="_blank"
                rel="noopener noreferrer"
                className="text-purple-600 hover:text-purple-700 transition-colors ml-2"
              >
                DesignDeliverGrow
              </a>
            </h2>
            <div className="text-lg md:text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              <p className="mb-4">
                Zapra is proudly developed and maintained by DesignDeliverGrow - where ideas transform into reality through innovative web solutions, strategic branding, and cutting-edge project development.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            <div className="text-center p-6 bg-white/60 rounded-2xl border border-purple-200/30">
              <div className="w-12 h-12 md:w-16 md:h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl md:rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                <svg className="w-6 h-6 md:w-8 md:h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m0-9v9m0 9c-5 0-9-4-9-9s4-9 9-9" />
                </svg>
              </div>
              <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-2">Web Development</h3>
              <p className="text-gray-600 text-sm md:text-base">Modern, scalable web solutions built with cutting-edge technology</p>
            </div>

            <div className="text-center p-6 bg-white/60 rounded-2xl border border-purple-200/30">
              <div className="w-12 h-12 md:w-16 md:h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl md:rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                <svg className="w-6 h-6 md:w-8 md:h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-2">Project Guidance</h3>
              <p className="text-gray-600 text-sm md:text-base">Expert guidance from concept to deployment and beyond</p>
            </div>

            <div className="text-center p-6 bg-white/60 rounded-2xl border border-purple-200/30">
              <div className="w-12 h-12 md:w-16 md:h-16 bg-gradient-to-r from-green-500 to-blue-500 rounded-xl md:rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                <svg className="w-6 h-6 md:w-8 md:h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-2">Skill Development</h3>
              <p className="text-gray-600 text-sm md:text-base">Empowering teams with workshops and training programs</p>
            </div>
          </div>

          <div className="text-center mt-10">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-2 mb-6">
              <div className="flex items-center">
                <img
                  src="https://www.designdelivergrow.store/ilogo.png"
                  alt="Design Deliver Grow Logo"
                  className="w-6 h-6 object-contain"
                />
                <span className="font-semibold text-gray-600 ml-2">Motto:</span>
              </div>
              <span className="text-gray-600 text-sm md:text-base">"From idea to impact — we design it, deliver it, and help it grow."</span>
            </div>
            <a
              href="https://www.designdelivergrow.store"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-6 py-3 md:px-8 md:py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold rounded-2xl hover:from-purple-700 hover:to-blue-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl text-sm md:text-base"
            >
              <svg className="w-4 h-4 md:w-5 md:h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
              Visit DesignDeliverGrow
            </a>
          </div>
        </div>
      </div>

      {/* Pricing Section */}
      <div className="mt-32 bg-gradient-to-br from-gray-50/90 to-blue-50/90 py-24 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-64 h-64 bg-gradient-to-r from-blue-200/20 to-green-200/20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-gradient-to-r from-green-200/20 to-purple-200/20 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-bold text-gray-900 sm:text-5xl animate-fade-in-up">
              Simple, Transparent Pricing
            </h2>
            <p className="mt-6 text-xl text-gray-600 animate-fade-in-up delay-200">
              Choose the plan that fits your messaging needs
            </p>
          </div>

          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                name: "Starter",
                price: "₹599",
                description: "Perfect for small businesses",
                features: ["1,000 messages/month", "Excel file upload", "Basic analytics", "Email support"],
                popular: false,
                delay: "100"
              },
              {
                name: "Professional",
                price: "₹799",
                description: "For growing businesses",
                features: ["10,000 messages/month", "Advanced analytics", "Priority support", "Custom branding"],
                popular: true,
                delay: "200"
              },
              {
                name: "Enterprise",
                price: "₹1,999",
                description: "For large organizations",
                features: ["Unlimited messages", "White-label solution", "Dedicated support", "API access"],
                popular: false,
                delay: "300"
              }
            ].map((plan, index) => (
              <div
                key={index}
                className={`bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl overflow-hidden transition-all duration-500 transform hover:scale-105 hover:-translate-y-4 animate-fade-in-up delay-${plan.delay} ${plan.popular ? 'border-4 border-blue-500 relative' : 'border border-gray-200/50'}`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-gradient-to-r from-blue-500 to-green-500 text-white px-6 py-2 rounded-full text-sm font-bold shadow-lg">
                      Most Popular
                    </span>
                  </div>
                )}
                <div className="p-10">
                  <h3 className="text-3xl font-bold text-gray-900">{plan.name}</h3>
                  <p className="mt-3 text-gray-600">{plan.description}</p>
                  <div className="mt-6">
                    <span className="text-5xl font-bold text-gray-900 bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
                      {plan.price}
                    </span>
                    <span className="text-gray-600 text-xl">/month</span>
                  </div>
                  <ul className="mt-8 space-y-4">
                    {plan.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-center">
                        <svg className="w-6 h-6 text-green-500 mr-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        <span className="text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Link href="/contact">
                    <button
                      className={`mt-10 w-full py-4 px-8 rounded-2xl font-bold text-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl ${
                        plan.popular
                          ? 'bg-gradient-to-r from-blue-600 to-green-600 text-white hover:from-blue-700 hover:to-green-700'
                          : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                      }`}
                    >
                      {plan.name === 'Enterprise' ? 'Contact Sales' : 'Get Started'}
                    </button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <SiteFooter />
    </div>
  )
}