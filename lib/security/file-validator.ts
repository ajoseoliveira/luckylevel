export interface FileValidationConfig {
  maxSize: number // in bytes
  allowedTypes: string[]
  allowedExtensions: string[]
  scanForMalware?: boolean
}

export interface FileValidationResult {
  valid: boolean
  error?: string
  sanitizedName?: string
}

const FILE_CONFIGS: Record<string, FileValidationConfig> = {
  image: {
    maxSize: 5 * 1024 * 1024, // 5MB
    allowedTypes: ["image/jpeg", "image/png", "image/gif", "image/webp"],
    allowedExtensions: [".jpg", ".jpeg", ".png", ".gif", ".webp"],
  },
  document: {
    maxSize: 10 * 1024 * 1024, // 10MB
    allowedTypes: [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
    allowedExtensions: [".pdf", ".doc", ".docx"],
  },
  resume: {
    maxSize: 5 * 1024 * 1024, // 5MB
    allowedTypes: ["application/pdf"],
    allowedExtensions: [".pdf"],
  },
}

export function validateFile(file: File, configType: keyof typeof FILE_CONFIGS): FileValidationResult {
  const config = FILE_CONFIGS[configType]

  if (!config) {
    return { valid: false, error: "Invalid file configuration" }
  }

  // Check file size
  if (file.size > config.maxSize) {
    return {
      valid: false,
      error: `File size exceeds maximum allowed size of ${Math.round(config.maxSize / 1024 / 1024)}MB`,
    }
  }

  // Check MIME type
  if (!config.allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: `File type ${file.type} is not allowed. Allowed types: ${config.allowedTypes.join(", ")}`,
    }
  }

  // Check file extension
  const extension = getFileExtension(file.name).toLowerCase()
  if (!config.allowedExtensions.includes(extension)) {
    return {
      valid: false,
      error: `File extension ${extension} is not allowed. Allowed extensions: ${config.allowedExtensions.join(", ")}`,
    }
  }

  // Sanitize filename
  const sanitizedName = sanitizeFilename(file.name)

  // Basic malware detection (check for suspicious patterns)
  if (containsSuspiciousContent(file.name)) {
    return {
      valid: false,
      error: "File contains suspicious content",
    }
  }

  return {
    valid: true,
    sanitizedName,
  }
}

function getFileExtension(filename: string): string {
  const lastDotIndex = filename.lastIndexOf(".")
  return lastDotIndex === -1 ? "" : filename.substring(lastDotIndex)
}

function sanitizeFilename(filename: string): string {
  // Remove path traversal attempts
  let sanitized = filename.replace(/\.\./g, "")

  // Remove dangerous characters
  sanitized = sanitized.replace(/[<>:"/\\|?*\x00-\x1f]/g, "_")

  // Limit length
  if (sanitized.length > 255) {
    const extension = getFileExtension(sanitized)
    const nameWithoutExt = sanitized.substring(0, sanitized.lastIndexOf("."))
    sanitized = nameWithoutExt.substring(0, 255 - extension.length) + extension
  }

  return sanitized
}

function containsSuspiciousContent(filename: string): boolean {
  const suspiciousPatterns = [
    /\.exe$/i,
    /\.bat$/i,
    /\.cmd$/i,
    /\.scr$/i,
    /\.vbs$/i,
    /\.js$/i,
    /\.jar$/i,
    /\.com$/i,
    /\.pif$/i,
    /\.msi$/i,
    /\.dll$/i,
  ]

  return suspiciousPatterns.some((pattern) => pattern.test(filename))
}

export async function validateFileContent(file: File): Promise<FileValidationResult> {
  try {
    // Read first few bytes to check file signature
    const buffer = await file.slice(0, 16).arrayBuffer()
    const bytes = new Uint8Array(buffer)

    // Check for common file signatures
    const signatures: Record<string, number[]> = {
      pdf: [0x25, 0x50, 0x44, 0x46], // %PDF
      jpeg: [0xff, 0xd8, 0xff],
      png: [0x89, 0x50, 0x4e, 0x47],
      gif: [0x47, 0x49, 0x46],
    }

    const fileType = file.type.split("/")[1]
    const expectedSignature = signatures[fileType]

    if (expectedSignature) {
      const matches = expectedSignature.every((byte, index) => bytes[index] === byte)
      if (!matches) {
        return {
          valid: false,
          error: "File content does not match declared file type",
        }
      }
    }

    return { valid: true }
  } catch (error) {
    return {
      valid: false,
      error: "Failed to validate file content",
    }
  }
}
