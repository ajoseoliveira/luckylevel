import { PLATFORM_CONFIG, getChainConfig } from "@/lib/config/chains"

export interface EscrowTransaction {
  id: string
  chainId: string
  tokenAddress: string
  amount: string
  sender: string
  receiver: string
  status: "pending" | "funded" | "released" | "disputed" | "cancelled"
  txHash?: string
  createdAt: Date
  updatedAt: Date
}

export class EscrowService {
  private chainId: string
  private config: any

  constructor(chainId = "polygon") {
    this.chainId = chainId
    this.config = getChainConfig(chainId)

    if (!this.config) {
      throw new Error(`Unsupported chain: ${chainId}`)
    }
  }

  async createEscrow(params: {
    amount: string
    tokenAddress: string
    receiver: string
    description: string
  }): Promise<EscrowTransaction> {
    const { amount, tokenAddress, receiver, description } = params

    // Validate amount against user limits
    await this.validateTransactionLimits(amount)

    // Calculate fees
    const fee = this.calculateFee(amount, "escrow")
    const totalAmount = (Number.parseFloat(amount) + fee).toString()

    // Create transaction record in database
    const transaction: EscrowTransaction = {
      id: crypto.randomUUID(),
      chainId: this.chainId,
      tokenAddress,
      amount: totalAmount,
      sender: "", // Will be set from authenticated user
      receiver,
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    return transaction
  }

  async fundEscrow(transactionId: string, txHash: string): Promise<void> {
    // This would update the database record and verify the transaction on-chain
  }

  async releaseEscrow(transactionId: string): Promise<void> {
    // Verify authorization and execute release transaction
  }

  async disputeEscrow(transactionId: string, reason: string): Promise<void> {
    // Create dispute record and notify arbitrators
  }

  private calculateFee(amount: string, type: "escrow" | "dispute" | "withdrawal"): number {
    const feePercentage = PLATFORM_CONFIG.fees[type]
    return (Number.parseFloat(amount) * feePercentage) / 100
  }

  private async validateTransactionLimits(amount: string): Promise<void> {
    const numericAmount = Number.parseFloat(amount)

    // This would check user's current plan and KYC level
    // and validate against appropriate limits

    if (numericAmount <= 0) {
      throw new Error("Invalid transaction amount")
    }
  }

  switchChain(newChainId: string): void {
    this.chainId = newChainId
    this.config = getChainConfig(newChainId)

    if (!this.config) {
      throw new Error(`Unsupported chain: ${newChainId}`)
    }
  }
}

export const escrowService = new EscrowService()
