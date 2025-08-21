/** @type {import('next').NextConfig} */

const isProd = process.env.NODE_ENV === 'production'
const csp = `
  default-src 'self';
  img-src 'self' blob: data: https://*.supabase.co https://*.supabase.in;
  media-src 'self' blob: data: https://*.supabase.co https://*.supabase.in;
  script-src 'self' ${isProd ? '' : `'unsafe-eval'`} https://vitals.vercel-insights.com;
  style-src 'self' 'unsafe-inline';
  connect-src 'self' https://*.supabase.co https://*.supabase.in https://vitals.vercel-insights.com https://*.ingest.sentry.io https://global.transak.com https://*.transak.com https://*.walletconnect.com wss://relay.walletconnect.com;
  font-src 'self' data:;
  frame-ancestors 'none';
  base-uri 'self';
  form-action 'self';
  frame-src 'self' https://global.transak.com https://*.transak.com;
  worker-src 'self' blob:;
`.replace(/\s{2,}/g, ' ').trim()

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' }
]

const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '*.supabase.co' },
      { protocol: 'https', hostname: '*.supabase.in' }
    ],
    unoptimized: true,
  },
  async headers() {
    return [{ source: '/(.*)', headers: securityHeaders }]
  }
}

export default nextConfig
