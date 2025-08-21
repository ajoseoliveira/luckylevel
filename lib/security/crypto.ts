import { createHash, randomBytes, createHmac } from "crypto"

export function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const actualSalt = salt || randomBytes(32).toString("hex")
  const hash = createHash("sha256")
    .update(password + actualSalt)
    .digest("hex")

  return { hash, salt: actualSalt }
}

export function verifyPassword(password: string, hash: string, salt: string): boolean {
  const { hash: computedHash } = hashPassword(password, salt)
  return computedHash === hash
}

export function generateSecureToken(length = 32): string {
  return randomBytes(length).toString("hex")
}

export function generateApiKey(): string {
  const prefix = "ll_" // Lucky Level prefix
  const key = randomBytes(24).toString("base64url")
  return `${prefix}${key}`
}

export function hashApiKey(apiKey: string): string {
  return createHash("sha256").update(apiKey).digest("hex")
}

export function verifyWebhookSignature(payload: string, signature: string, secret: string): boolean {
  const expectedSignature = createHmac("sha256", secret).update(payload).digest("hex")

  return `sha256=${expectedSignature}` === signature
}

export function encryptSensitiveData(data: string, key: string): string {
  // Simple XOR encryption for demonstration
  // In production, use proper encryption like AES
  const keyBuffer = Buffer.from(key, "hex")
  const dataBuffer = Buffer.from(data, "utf8")
  const encrypted = Buffer.alloc(dataBuffer.length)

  for (let i = 0; i < dataBuffer.length; i++) {
    encrypted[i] = dataBuffer[i] ^ keyBuffer[i % keyBuffer.length]
  }

  return encrypted.toString("base64")
}

export function decryptSensitiveData(encryptedData: string, key: string): string {
  // Reverse of the XOR encryption
  const keyBuffer = Buffer.from(key, "hex")
  const encryptedBuffer = Buffer.from(encryptedData, "base64")
  const decrypted = Buffer.alloc(encryptedBuffer.length)

  for (let i = 0; i < encryptedBuffer.length; i++) {
    decrypted[i] = encryptedBuffer[i] ^ keyBuffer[i % keyBuffer.length]
  }

  return decrypted.toString("utf8")
}
