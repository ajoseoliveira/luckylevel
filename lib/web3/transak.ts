"use client"

export interface TransakConfig {
  fiatCurrency: string
  cryptoCurrency: string
  amount: number
  walletAddress: string
  // New fields for job payments
  jobId?: string
  contractId?: string
  milestoneId?: string
  paymentType?: "deposit" | "milestone" | "final" | "escrow"
  metadata?: Record<string, any>
}

export interface TransakBuyConfig extends TransakConfig {
  // Additional buy-specific config
  redirectURL?: string
  webhookURL?: string
  partnerCustomerId?: string
}

export interface TransakSellConfig extends TransakConfig {
  // Additional sell-specific config
  bankAccount?: string
  withdrawalMethod?: "bank" | "card"
}

export interface TransakResult {
  orderId?: string
  amount?: number
  asset?: string
  status: "success" | "canceled" | "error" | "pending"
  error?: string
  transactionHash?: string
  estimatedTime?: number
  fees?: {
    transak: number
    network: number
    total: number
  }
  exchangeRate?: number
}

export const TRANSAK_ENV = process.env.NEXT_PUBLIC_TRANSAK_ENV || "staging"
export const TRANSAK_API_KEY = process.env.NEXT_PUBLIC_TRANSAK_API_KEY || "015427fc-4107-4d12-9bae-30a160a3e4fb"
export const TRANSAK_API_SECRET = process.env.NEXT_PUBLIC_TRANSAK_API_SECRET || "qzIVmE0uFN9rlMWxjSSn9A=="

export const SUPPORTED_FIAT_CURRENCIES = [
  { code: "USD", name: "US Dollar", symbol: "$", flag: "🇺🇸" },
  { code: "EUR", name: "Euro", symbol: "€", flag: "🇪🇺" },
  { code: "BRL", name: "Brazilian Real", symbol: "R$", flag: "🇧🇷" },
  { code: "GBP", name: "British Pound", symbol: "£", flag: "🇬🇧" },
  { code: "CAD", name: "Canadian Dollar", symbol: "C$", flag: "🇨🇦" },
  { code: "AUD", name: "Australian Dollar", symbol: "A$", flag: "🇦🇺" },
  { code: "JPY", name: "Japanese Yen", symbol: "¥", flag: "🇯🇵" },
]

export const SUPPORTED_CRYPTO_CURRENCIES = [
  { code: "USDC", name: "USD Coin", symbol: "USDC", network: "polygon", decimals: 6 },
  { code: "USDT", name: "Tether", symbol: "USDT", network: "polygon", decimals: 6 },
  { code: "DAI", name: "Dai Stablecoin", symbol: "DAI", network: "polygon", decimals: 18 },
  { code: "MATIC", name: "Polygon", symbol: "MATIC", network: "polygon", decimals: 18 },
  { code: "ETH", name: "Ethereum", symbol: "ETH", network: "polygon", decimals: 18 },
]

export function openTransakBuy(config: TransakBuyConfig): Promise<TransakResult> {
  return new Promise((resolve, reject) => {
    console.log("Opening Transak BUY widget with config:", config)

    try {
      // Load Transak SDK dynamically
      const script = document.createElement("script")
      script.src = "https://global.transak.com/sdk/v1.2/transak.js"
      script.onload = () => {
        const transak = new (window as any).TransakSDK({
          apiKey: TRANSAK_API_KEY,
          environment: TRANSAK_ENV,
          defaultCryptoCurrency: config.cryptoCurrency,
          defaultFiatCurrency: config.fiatCurrency,
          defaultFiatAmount: config.amount,
          walletAddress: config.walletAddress,
          redirectURL: config.redirectURL || window.location.origin + "/finance/success",
          webhookURL: config.webhookURL || window.location.origin + "/api/transak/webhook",
          partnerCustomerId: config.partnerCustomerId,
          // Job-specific metadata
          ...(config.jobId && { partnerOrderId: `job_${config.jobId}_${Date.now()}` }),
          ...(config.metadata && { metadata: JSON.stringify(config.metadata) }),
          widgetHeight: "625px",
          widgetWidth: "500px",
          themeColor: "0891b2", // Cyan-600
        })

        transak.init()

        // Handle Transak events
        transak.on("TRANSAK_ORDER_SUCCESSFUL", (orderData: any) => {
          resolve({
            status: "success",
            orderId: orderData.status.id,
            amount: orderData.status.cryptoAmount,
            asset: orderData.status.cryptoCurrency,
            transactionHash: orderData.status.transactionHash,
            estimatedTime: 300,
            fees: {
              transak: orderData.status.totalFeeInFiat || config.amount * 0.015,
              network: orderData.status.networkFee || 2.5,
              total: (orderData.status.totalFeeInFiat || config.amount * 0.015) + (orderData.status.networkFee || 2.5),
            },
            exchangeRate: orderData.status.conversionPrice,
          })
        })

        transak.on("TRANSAK_ORDER_CANCELLED", () => {
          resolve({
            status: "canceled",
            error: "Transaction was canceled by user",
          })
        })

        transak.on("TRANSAK_ORDER_FAILED", (orderData: any) => {
          resolve({
            status: "error",
            error: orderData.status.statusReason || "Transaction failed",
          })
        })

        transak.on("TRANSAK_WIDGET_CLOSE", () => {
          // Widget closed without completion
          resolve({
            status: "canceled",
            error: "Widget closed without completion",
          })
        })
      }

      script.onerror = () => {
        reject(new Error("Failed to load Transak SDK"))
      }

      document.head.appendChild(script)
    } catch (error) {
      reject(error)
    }
  })
}

export function openTransakSell(config: TransakSellConfig): Promise<TransakResult> {
  return new Promise((resolve, reject) => {
    console.log("Opening Transak SELL widget with config:", config)

    try {
      const script = document.createElement("script")
      script.src = "https://global.transak.com/sdk/v1.2/transak.js"
      script.onload = () => {
        const transak = new (window as any).TransakSDK({
          apiKey: TRANSAK_API_KEY,
          environment: TRANSAK_ENV,
          defaultCryptoCurrency: config.cryptoCurrency,
          defaultFiatCurrency: config.fiatCurrency,
          defaultCryptoAmount: config.amount,
          walletAddress: config.walletAddress,
          redirectURL: config.redirectURL || window.location.origin + "/finance/success",
          webhookURL: config.webhookURL || window.location.origin + "/api/transak/webhook",
          exchangeScreenTitle: "Sell Crypto",
          isSellOrBuy: "SELL",
          widgetHeight: "625px",
          widgetWidth: "500px",
          themeColor: "0891b2",
        })

        transak.init()

        transak.on("TRANSAK_ORDER_SUCCESSFUL", (orderData: any) => {
          resolve({
            status: "success",
            orderId: orderData.status.id,
            amount: orderData.status.fiatAmount,
            asset: orderData.status.fiatCurrency,
            estimatedTime: 1800,
            fees: {
              transak: orderData.status.totalFeeInFiat || config.amount * 0.02,
              network: orderData.status.networkFee || 1.0,
              total: (orderData.status.totalFeeInFiat || config.amount * 0.02) + (orderData.status.networkFee || 1.0),
            },
            exchangeRate: orderData.status.conversionPrice,
          })
        })

        transak.on("TRANSAK_ORDER_CANCELLED", () => {
          resolve({
            status: "canceled",
            error: "Sell transaction was canceled",
          })
        })

        transak.on("TRANSAK_ORDER_FAILED", (orderData: any) => {
          resolve({
            status: "error",
            error: orderData.status.statusReason || "Sell transaction failed",
          })
        })
      }

      script.onerror = () => {
        reject(new Error("Failed to load Transak SDK"))
      }

      document.head.appendChild(script)
    } catch (error) {
      reject(error)
    }
  })
}

export function openTransakJobPayment(
  config: TransakBuyConfig & {
    jobTitle: string
    freelancerAddress: string
    employerAddress: string
  },
): Promise<TransakResult> {
  return new Promise((resolve, reject) => {
    console.log("Opening Transak for job payment:", config)

    const jobPaymentConfig = {
      ...config,
      partnerOrderId: `job_${config.jobId}_${config.paymentType}_${Date.now()}`,
      metadata: {
        ...config.metadata,
        jobTitle: config.jobTitle,
        freelancerAddress: config.freelancerAddress,
        employerAddress: config.employerAddress,
        paymentType: config.paymentType,
      },
    }

    try {
      const script = document.createElement("script")
      script.src = "https://global.transak.com/sdk/v1.2/transak.js"
      script.onload = () => {
        const transak = new (window as any).TransakSDK({
          apiKey: TRANSAK_API_KEY,
          environment: TRANSAK_ENV,
          defaultCryptoCurrency: config.cryptoCurrency,
          defaultFiatCurrency: config.fiatCurrency,
          defaultFiatAmount: config.amount,
          walletAddress: config.walletAddress,
          redirectURL: config.redirectURL || window.location.origin + "/finance/success",
          webhookURL: config.webhookURL || window.location.origin + "/api/transak/webhook",
          partnerOrderId: jobPaymentConfig.partnerOrderId,
          metadata: JSON.stringify(jobPaymentConfig.metadata),
          exchangeScreenTitle: `Payment for ${config.jobTitle}`,
          widgetHeight: "625px",
          widgetWidth: "500px",
          themeColor: "0891b2",
        })

        transak.init()

        transak.on("TRANSAK_ORDER_SUCCESSFUL", (orderData: any) => {
          resolve({
            status: "success",
            orderId: orderData.status.id,
            amount: orderData.status.cryptoAmount,
            asset: orderData.status.cryptoCurrency,
            transactionHash: orderData.status.transactionHash,
            estimatedTime: 420,
            fees: {
              transak: orderData.status.totalFeeInFiat || config.amount * 0.012,
              network: orderData.status.networkFee || 2.0,
              total: (orderData.status.totalFeeInFiat || config.amount * 0.012) + (orderData.status.networkFee || 2.0),
            },
            exchangeRate: orderData.status.conversionPrice,
          })
        })

        transak.on("TRANSAK_ORDER_CANCELLED", () => {
          resolve({
            status: "canceled",
            error: "Job payment was canceled",
          })
        })

        transak.on("TRANSAK_ORDER_FAILED", (orderData: any) => {
          resolve({
            status: "error",
            error: orderData.status.statusReason || "Job payment failed",
          })
        })
      }

      script.onerror = () => {
        reject(new Error("Failed to load Transak SDK"))
      }

      document.head.appendChild(script)
    } catch (error) {
      reject(error)
    }
  })
}

export function openTransakKYC(): Promise<{ status: "completed" | "canceled" | "error" }> {
  return new Promise((resolve, reject) => {
    console.log("Opening Transak KYC widget")

    try {
      const script = document.createElement("script")
      script.src = "https://global.transak.com/sdk/v1.2/transak.js"
      script.onload = () => {
        const transak = new (window as any).TransakSDK({
          apiKey: TRANSAK_API_KEY,
          environment: TRANSAK_ENV,
          exchangeScreenTitle: "Complete KYC Verification",
          widgetHeight: "625px",
          widgetWidth: "500px",
          themeColor: "0891b2",
        })

        transak.init()

        transak.on("TRANSAK_KYC_COMPLETED", () => {
          resolve({ status: "completed" })
        })

        transak.on("TRANSAK_KYC_CANCELLED", () => {
          resolve({ status: "canceled" })
        })

        transak.on("TRANSAK_KYC_FAILED", () => {
          resolve({ status: "error" })
        })
      }

      script.onerror = () => {
        reject(new Error("Failed to load Transak SDK"))
      }

      document.head.appendChild(script)
    } catch (error) {
      reject(error)
    }
  })
}

export function calculateTransakFees(
  amount: number,
  paymentType = "standard",
): {
  transak: number
  network: number
  total: number
} {
  const transakRate = paymentType === "job" ? 0.012 : 0.015 // Lower fees for job payments
  const networkFee = 2.5

  return {
    transak: amount * transakRate,
    network: networkFee,
    total: amount * transakRate + networkFee,
  }
}

export function getEstimatedReceiveAmount(fiatAmount: number, fiatCurrency: string, cryptoCurrency: string): number {
  // Mock exchange rate calculation
  const baseRate = 0.998
  const currencyMultiplier = fiatCurrency === "USD" ? 1 : 0.95
  return fiatAmount * baseRate * currencyMultiplier
}

export interface TransakWebhookData {
  eventID: string
  webhookData: {
    id: string
    status: string
    fiatCurrency: string
    cryptoCurrency: string
    fiatAmount: number
    cryptoAmount: number
    walletAddress: string
    partnerOrderId?: string
    transactionHash?: string
    metadata?: string
  }
}

export function handleTransakWebhook(data: TransakWebhookData): {
  jobId?: string
  paymentType?: string
  success: boolean
} {
  try {
    const metadata = data.webhookData.metadata ? JSON.parse(data.webhookData.metadata) : {}
    const partnerOrderId = data.webhookData.partnerOrderId || ""

    // Extract job information from partner order ID
    const jobMatch = partnerOrderId.match(/job_(\w+)_(\w+)_/)

    return {
      jobId: jobMatch?.[1],
      paymentType: jobMatch?.[2],
      success: data.webhookData.status === "COMPLETED",
    }
  } catch (error) {
    console.error("Error parsing Transak webhook:", error)
    return { success: false }
  }
}
