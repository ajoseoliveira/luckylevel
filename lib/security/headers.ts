import { NextResponse } from "next/server"

export function addSecurityHeaders(response: NextResponse): NextResponse {
  // Prevent XSS attacks
  response.headers.set("X-Content-Type-Options", "nosniff")
  response.headers.set("X-Frame-Options", "DENY")
  response.headers.set("X-XSS-Protection", "1; mode=block")

  // Prevent clickjacking
  response.headers.set(
    "Content-Security-Policy",
    "frame-ancestors 'none'; " +
      "default-src 'self'; " +
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'; " +
      "style-src 'self' 'unsafe-inline'; " +
      "img-src 'self' data: blob: https:; " +
      "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://global.transak.com https://*.transak.com; " +
      "font-src 'self' data:; " +
      "object-src 'none'; " +
      "base-uri 'self'; " +
      "form-action 'self';",
  )

  // Force HTTPS
  response.headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains")

  // Prevent MIME type sniffing
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin")

  // Remove server information
  response.headers.delete("Server")
  response.headers.delete("X-Powered-By")

  return response
}

export function createSecureResponse(data: any, status = 200): NextResponse {
  const response = NextResponse.json(data, { status })
  return addSecurityHeaders(response)
}

export function createErrorResponse(message: string, status = 400): NextResponse {
  const response = NextResponse.json({ error: message }, { status })
  return addSecurityHeaders(response)
}
