import { NextResponse } from 'next/server'

// Replace this with your Apps Script web app URL
const GOOGLE_APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyyEcNpv7x-0C5saw43Dvj_j3b5xjSGLSbGJ4iBo-Uw8cp3Tv9CuRxGFhLb7Cpi_ZVdpg/exec'

export async function OPTIONS() {
  // Handle preflight from browsers if needed
  return NextResponse.json(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    // Forward the request server-side to avoid CORS in the browser
    const externalRes = await fetch(GOOGLE_APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })

    const text = await externalRes.text()

    // Mirror the response from the external service
    return NextResponse.json(
      { ok: externalRes.ok, status: externalRes.status, body: text },
      { status: externalRes.ok ? 200 : 502 }
    )
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? String(err) }, { status: 500 })
  }
}
