"use client"

export const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_ID || "demo-project-id"

// Mock chain configurations for browser compatibility
export const polygon = {
  id: 137,
  name: "Polygon",
  network: "polygon",
  nativeCurrency: { name: "MATIC", symbol: "MATIC", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://polygon-rpc.com"] },
    public: { http: ["https://polygon-rpc.com"] },
  },
  blockExplorers: {
    default: { name: "PolygonScan", url: "https://polygonscan.com" },
  },
}

export const bsc = {
  id: 56,
  name: "BNB Smart Chain",
  network: "bsc",
  nativeCurrency: { name: "BNB", symbol: "BNB", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://bsc-dataseed.binance.org"] },
    public: { http: ["https://bsc-dataseed.binance.org"] },
  },
  blockExplorers: {
    default: { name: "BscScan", url: "https://bscscan.com" },
  },
}

// Mock wagmi config for browser compatibility
export const config = {
  chains: [polygon, bsc],
  projectId,
  metadata: {
    name: "Lucky Level",
    description: "Web3 Freelancer Management Platform",
    url: process.env.NEXT_PUBLIC_APP_URL || "https://luckylevel.app",
    icons: ["https://avatars.githubusercontent.com/u/37784886"],
  },
}

export const supportedChains = [polygon, bsc]
export const defaultChain = polygon
