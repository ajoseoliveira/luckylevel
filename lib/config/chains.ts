export const SUPPORTED_CHAINS = {
  polygon: {
    id: 137,
    name: "Polygon",
    symbol: "MATIC",
    rpcUrl: process.env.POLYGON_RPC_URL || "https://polygon-rpc.com",
    explorerUrl: "https://polygonscan.com",
    nativeCurrency: {
      name: "MATIC",
      symbol: "MATIC",
      decimals: 18,
    },
    tokens: {
      USDC: {
        address: process.env.POLYGON_USDC_ADDRESS || "0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174",
        decimals: 6,
        symbol: "USDC",
      },
      USDT: {
        address: process.env.POLYGON_USDT_ADDRESS || "0xc2132D05D31c914a87C6611C10748AEb04B58e8F",
        decimals: 6,
        symbol: "USDT",
      },
    },
    escrowContract: process.env.POLYGON_ESCROW_CONTRACT || "",
    feeReceiver: process.env.POLYGON_FEE_RECEIVER || "",
  },
  bsc: {
    id: 56,
    name: "BNB Smart Chain",
    symbol: "BNB",
    rpcUrl: process.env.BSC_RPC_URL || "https://bsc-dataseed1.binance.org",
    explorerUrl: "https://bscscan.com",
    nativeCurrency: {
      name: "BNB",
      symbol: "BNB",
      decimals: 18,
    },
    tokens: {
      USDC: {
        address: process.env.BSC_USDC_ADDRESS || "0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d",
        decimals: 18,
        symbol: "USDC",
      },
      USDT: {
        address: process.env.BSC_USDT_ADDRESS || "0x55d398326f99059fF775485246999027B3197955",
        decimals: 18,
        symbol: "USDT",
      },
    },
    escrowContract: process.env.BSC_ESCROW_CONTRACT || "",
    feeReceiver: process.env.BSC_FEE_RECEIVER || "",
  },
} as const

export const DEFAULT_CHAIN = "polygon"

export const PLATFORM_CONFIG = {
  fees: {
    escrow: Number.parseFloat(process.env.ESCROW_FEE_PERCENTAGE || "2.5"), // 2.5%
    dispute: Number.parseFloat(process.env.DISPUTE_FEE_PERCENTAGE || "5.0"), // 5.0%
    withdrawal: Number.parseFloat(process.env.WITHDRAWAL_FEE_PERCENTAGE || "1.0"), // 1.0%
  },
  limits: {
    starter: {
      monthly: Number.parseFloat(process.env.STARTER_MONTHLY_LIMIT || "1000"),
      transaction: Number.parseFloat(process.env.STARTER_TRANSACTION_LIMIT || "1000"),
    },
    professional: {
      monthly: Number.parseFloat(process.env.PROFESSIONAL_MONTHLY_LIMIT || "50000"),
      transaction: Number.parseFloat(process.env.PROFESSIONAL_TRANSACTION_LIMIT || "10000"),
    },
    enterprise: {
      monthly: Number.parseFloat(process.env.ENTERPRISE_MONTHLY_LIMIT || "500000"),
      transaction: Number.parseFloat(process.env.ENTERPRISE_TRANSACTION_LIMIT || "100000"),
    },
  },
  kyc: {
    levels: {
      basic: 1,
      intermediate: 2,
      advanced: 3,
    },
    limits: {
      1: Number.parseFloat(process.env.KYC_LEVEL_1_LIMIT || "1000"),
      2: Number.parseFloat(process.env.KYC_LEVEL_2_LIMIT || "10000"),
      3: Number.parseFloat(process.env.KYC_LEVEL_3_LIMIT || "100000"),
    },
  },
  transak: {
    apiKey: process.env.TRANSAK_API_KEY || "",
    environment: process.env.TRANSAK_ENVIRONMENT || "STAGING",
    webhookSecret: process.env.TRANSAK_WEBHOOK_SECRET || "",
  },
}

export function getChainConfig(chainId: string) {
  return SUPPORTED_CHAINS[chainId as keyof typeof SUPPORTED_CHAINS]
}

export function getSupportedTokens(chainId: string) {
  const chain = getChainConfig(chainId)
  return chain ? chain.tokens : {}
}

export function validateChainConfig() {
  const errors: string[] = []

  Object.entries(SUPPORTED_CHAINS).forEach(([chainId, config]) => {
    if (!config.escrowContract) {
      errors.push(`Missing escrow contract for ${chainId}`)
    }
    if (!config.feeReceiver) {
      errors.push(`Missing fee receiver for ${chainId}`)
    }
  })

  if (!PLATFORM_CONFIG.transak.apiKey) {
    errors.push("Missing Transak API key")
  }

  return errors
}
