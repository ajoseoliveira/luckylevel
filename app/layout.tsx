import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import "./globals.css"
import MonacoSetup from "@/components/monaco-setup"
import { ErrorBoundary } from "@/components/error-boundary"
import { Toaster } from "@/components/ui/toaster"

export const metadata: Metadata = {
  title: "Lucky Level - Web3 Freelancer Platform",
  description:
    "Professional freelancer management platform with Web3 escrow security, multi-chain payments, and KYC verification",
  generator: "Lucky Level",
  keywords: ["freelancer", "web3", "escrow", "blockchain", "payments", "jobs"],
  authors: [{ name: "Lucky Level Team" }],
  creator: "Lucky Level",
  publisher: "Lucky Level",
  robots: "index, follow",
  openGraph: {
    title: "Lucky Level - Web3 Freelancer Platform",
    description: "Professional freelancer management platform with Web3 escrow security",
    url: "https://luckylevel.com",
    siteName: "Lucky Level",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Lucky Level - Web3 Freelancer Platform",
    description: "Professional freelancer management platform with Web3 escrow security",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <style>{`
html {
  font-family: ${GeistSans.style.fontFamily};
  --font-sans: ${GeistSans.variable};
  --font-mono: ${GeistMono.variable};
}
        `}</style>
      </head>
      <body>
        <ErrorBoundary>
          <MonacoSetup />
          {children}
          <Toaster />
        </ErrorBoundary>
      </body>
    </html>
  )
}
