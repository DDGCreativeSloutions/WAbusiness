import React from "react"
import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/lib/auth"
import { DashboardNav } from "./components/DashboardNav"
import Link from "next/link"

interface DashboardLayoutProps {
  children: React.ReactNode
}

export default async function DashboardLayout({ children }: DashboardLayoutProps) {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect("/auth/signin")
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardNav user={session.user} />

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-56 bg-white border-r border-gray-200 shadow-sm">
          <div className="p-3">
            {/* Menu Header */}
            <div className="bg-blue-100 border-l-4 border-blue-500 p-3 mb-3 rounded-r">
              <h3 className="font-semibold text-blue-800 text-sm">
                Zapra Menu
              </h3>
            </div>

            {/* Navigation Menu */}
            <nav className="space-y-1">
              <Link href="/dashboard" className="block">
                <div className="bg-blue-500 text-white p-2 rounded text-sm hover:bg-blue-600 transition-colors">
                  <div className="flex items-center">
                    <span className="mr-2">📝</span>
                    <span>Compose Zapra</span>
                  </div>
                </div>
              </Link>

              <Link href="/dashboard?mode=bulk" className="block">
                <div className="bg-gray-100 text-gray-700 p-2 rounded text-sm hover:bg-gray-200 cursor-pointer transition-colors">
                  <div className="flex items-center">
                    <span className="mr-2">📝</span>
                    <span>Compose Zapra Bulk</span>
                  </div>
                </div>
              </Link>
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 bg-white">
          {children}
        </main>
      </div>
    </div>
  )
}