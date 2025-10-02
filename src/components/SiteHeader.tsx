"use client"

import React from "react"
import Link from "next/link"
import { useSession } from "next-auth/react"

type Props = {
  fixed?: boolean
}

export default function SiteHeader({ fixed = false }: Props) {
  const { data: session } = useSession()

  return (
    <header className={`bg-white/80 backdrop-blur-md shadow-sm border-b border-white/20 ${fixed ? 'fixed top-0 left-0 right-0 h-20 z-50' : 'sticky top-0 z-50'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center group">
            <Link href="/" className="flex items-center">
              <img
                src="/logo.png"
                alt="Zapra Logo"
                className={`${fixed ? 'ml-3 h-8' : 'h-10 w-auto'} object-contain`}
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
            <Link
              href="/about"
              className="text-gray-600 hover:text-gray-900 px-4 py-2 rounded-xl hover:bg-white/50 transition-all duration-300 text-sm font-medium"
            >
              About
            </Link>
            <Link
              href="/contact"
              className="text-gray-600 hover:text-gray-900 px-4 py-2 rounded-xl hover:bg-white/50 transition-all duration-300 text-sm font-medium"
            >
              Contact
            </Link>

            {session?.user ? (
              <div className="flex items-center space-x-3">
                <span className="text-sm text-gray-700 hidden sm:inline">{session.user.email}</span>
                <Link href="/dashboard" className="text-sm font-medium text-gray-700 hover:text-gray-900">
                  Dashboard
                </Link>
              </div>
            ) : (
              <Link
                href="/auth/signin"
                className="bg-gradient-to-r from-blue-600 to-green-600 text-white px-6 py-3 rounded-xl text-sm font-medium hover:from-blue-700 hover:to-green-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
              >
                Get Started
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
