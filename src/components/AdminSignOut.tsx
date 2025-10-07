"use client"

import { signOut } from "next-auth/react"

export default function AdminSignOut() {
  const handleSignOut = () => {
    signOut({ callbackUrl: "/auth/signin" })
  }

  return (
    <button
      onClick={handleSignOut}
      className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 rounded-md text-sm font-medium"
    >
      Sign Out
    </button>
  )
}