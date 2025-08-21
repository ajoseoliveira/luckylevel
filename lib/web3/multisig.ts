"use client"

export interface MultisigWallet {
  address: string
  name: string
  owners: string[]
  threshold: number
  balance: {
    [token: string]: number
  }
  pendingTransactions: MultisigTransaction[]
}

export interface MultisigTransaction {
  id: string
  to: string
  value: number
  token: string
  data?: string
  description: string
  confirmations: string[]
  rejections: string[]
  threshold: number
  status: "pending" | "executed" | "rejected" | "expired"
  createdAt: Date
  expiresAt: Date
  jobId?: string
  milestoneId?: string
  transactionType: "payment" | "refund" | "dispute" | "milestone"
  metadata?: {
    jobTitle?: string
    freelancerAddress?: string
    employerAddress?: string
    milestoneDescription?: string
  }
}

export interface CreateMultisigConfig {
  owners: string[]
  threshold: number
  name: string
  jobId?: string
  initialDeposit?: {
    amount: number
    token: string
  }
}

export interface ProposeTransactionConfig {
  walletAddress: string
  to: string
  amount: number
  token: string
  description: string
  jobId?: string
  milestoneId?: string
  transactionType: "payment" | "refund" | "dispute" | "milestone"
  metadata?: Record<string, any>
}

export interface MultisigResult {
  success: boolean
  transactionId?: string
  walletAddress?: string
  error?: string
  gasEstimate?: number
}

// Mock multisig wallets for demo
const mockMultisigWallets: MultisigWallet[] = [
  {
    address: "0x1234567890123456789012345678901234567890",
    name: "Web Development Project Escrow",
    owners: [
      "0xEmployer123456789012345678901234567890",
      "0xFreelancer123456789012345678901234567890",
      "0xArbitrator123456789012345678901234567890",
    ],
    threshold: 2,
    balance: {
      USDC: 2500,
      USDT: 0,
      DAI: 0,
    },
    pendingTransactions: [],
  },
]

export function createMultisigWallet(config: CreateMultisigConfig): Promise<MultisigResult> {
  return new Promise((resolve) => {
    console.log("Creating multisig wallet with config:", config)

    // Simulate smart contract deployment
    setTimeout(() => {
      const success = Math.random() > 0.1 // 90% success rate

      if (success) {
        const walletAddress = `0x${Math.random().toString(16).substr(2, 40)}`

        // Add to mock storage
        const newWallet: MultisigWallet = {
          address: walletAddress,
          name: config.name,
          owners: config.owners,
          threshold: config.threshold,
          balance: config.initialDeposit
            ? { [config.initialDeposit.token]: config.initialDeposit.amount }
            : { USDC: 0, USDT: 0, DAI: 0 },
          pendingTransactions: [],
        }
        mockMultisigWallets.push(newWallet)

        resolve({
          success: true,
          walletAddress,
          gasEstimate: 0.025, // ~$25 in gas
        })
      } else {
        resolve({
          success: false,
          error: "Failed to deploy multisig contract",
        })
      }
    }, 3000)
  })
}

export function proposeTransaction(config: ProposeTransactionConfig): Promise<MultisigResult> {
  return new Promise((resolve) => {
    console.log("Proposing multisig transaction:", config)

    setTimeout(() => {
      const success = Math.random() > 0.05 // 95% success rate

      if (success) {
        const transactionId = `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

        // Find wallet and add pending transaction
        const wallet = mockMultisigWallets.find((w) => w.address === config.walletAddress)
        if (wallet) {
          const newTransaction: MultisigTransaction = {
            id: transactionId,
            to: config.to,
            value: config.amount,
            token: config.token,
            description: config.description,
            confirmations: [],
            rejections: [],
            threshold: wallet.threshold,
            status: "pending",
            createdAt: new Date(),
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
            jobId: config.jobId,
            milestoneId: config.milestoneId,
            transactionType: config.transactionType,
            metadata: config.metadata,
          }
          wallet.pendingTransactions.push(newTransaction)
        }

        resolve({
          success: true,
          transactionId,
          gasEstimate: 0.008, // ~$8 in gas
        })
      } else {
        resolve({
          success: false,
          error: "Failed to propose transaction",
        })
      }
    }, 2000)
  })
}

export function confirmTransaction(
  walletAddress: string,
  transactionId: string,
  signerAddress: string,
): Promise<MultisigResult> {
  return new Promise((resolve) => {
    console.log("Confirming transaction:", { walletAddress, transactionId, signerAddress })

    setTimeout(() => {
      const success = Math.random() > 0.05

      if (success) {
        const wallet = mockMultisigWallets.find((w) => w.address === walletAddress)
        const transaction = wallet?.pendingTransactions.find((tx) => tx.id === transactionId)

        if (wallet && transaction) {
          // Add confirmation if not already confirmed by this signer
          if (!transaction.confirmations.includes(signerAddress)) {
            transaction.confirmations.push(signerAddress)
          }

          // Check if threshold is met
          if (transaction.confirmations.length >= transaction.threshold) {
            transaction.status = "executed"
            // Update wallet balance
            wallet.balance[transaction.token] -= transaction.value
          }
        }

        resolve({
          success: true,
          gasEstimate: 0.005, // ~$5 in gas
        })
      } else {
        resolve({
          success: false,
          error: "Failed to confirm transaction",
        })
      }
    }, 1500)
  })
}

export function rejectTransaction(
  walletAddress: string,
  transactionId: string,
  signerAddress: string,
): Promise<MultisigResult> {
  return new Promise((resolve) => {
    console.log("Rejecting transaction:", { walletAddress, transactionId, signerAddress })

    setTimeout(() => {
      const success = Math.random() > 0.05

      if (success) {
        const wallet = mockMultisigWallets.find((w) => w.address === walletAddress)
        const transaction = wallet?.pendingTransactions.find((tx) => tx.id === transactionId)

        if (wallet && transaction) {
          // Add rejection if not already rejected by this signer
          if (!transaction.rejections.includes(signerAddress)) {
            transaction.rejections.push(signerAddress)
          }

          // Check if enough rejections to cancel
          const maxRejections = wallet.owners.length - transaction.threshold + 1
          if (transaction.rejections.length >= maxRejections) {
            transaction.status = "rejected"
          }
        }

        resolve({
          success: true,
          gasEstimate: 0.003, // ~$3 in gas
        })
      } else {
        resolve({
          success: false,
          error: "Failed to reject transaction",
        })
      }
    }, 1500)
  })
}

export function getMultisigWallets(ownerAddress?: string): MultisigWallet[] {
  if (ownerAddress) {
    return mockMultisigWallets.filter((wallet) => wallet.owners.includes(ownerAddress))
  }
  return mockMultisigWallets
}

export function getMultisigWallet(address: string): MultisigWallet | undefined {
  return mockMultisigWallets.find((wallet) => wallet.address === address)
}

export function calculateMultisigGasCosts(): {
  deployment: number
  propose: number
  confirm: number
  reject: number
} {
  return {
    deployment: 0.025, // ~$25
    propose: 0.008, // ~$8
    confirm: 0.005, // ~$5
    reject: 0.003, // ~$3
  }
}

export function getRecommendedMultisigSetup(
  jobValue: number,
  trustLevel: "low" | "medium" | "high",
): {
  threshold: number
  owners: string[]
  description: string
} {
  if (jobValue < 1000) {
    return {
      threshold: 2,
      owners: ["employer", "freelancer"],
      description: "2-of-2 multisig for small projects",
    }
  } else if (jobValue < 5000) {
    return {
      threshold: 2,
      owners: ["employer", "freelancer", "arbitrator"],
      description: "2-of-3 multisig with arbitrator for medium projects",
    }
  } else {
    return {
      threshold: 3,
      owners: ["employer", "freelancer", "arbitrator", "platform"],
      description: "3-of-4 multisig with platform oversight for large projects",
    }
  }
}
