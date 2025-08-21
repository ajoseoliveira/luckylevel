import DOMPurify from "isomorphic-dompurify"

export interface SanitizeOptions {
  allowHtml?: boolean
  maxLength?: number
  trimWhitespace?: boolean
  removeEmptyLines?: boolean
}

export function sanitizeString(input: string, options: SanitizeOptions = {}): string {
  const { allowHtml = false, maxLength = 10000, trimWhitespace = true, removeEmptyLines = false } = options

  if (typeof input !== "string") {
    return ""
  }

  let sanitized = input

  // Trim whitespace if requested
  if (trimWhitespace) {
    sanitized = sanitized.trim()
  }

  // Remove empty lines if requested
  if (removeEmptyLines) {
    sanitized = sanitized.replace(/^\s*[\r\n]/gm, "")
  }

  // Sanitize HTML content
  if (allowHtml) {
    sanitized = DOMPurify.sanitize(sanitized, {
      ALLOWED_TAGS: ["b", "i", "em", "strong", "a", "p", "br", "ul", "ol", "li"],
      ALLOWED_ATTR: ["href", "target"],
      ALLOW_DATA_ATTR: false,
    })
  } else {
    // Strip all HTML tags
    sanitized = DOMPurify.sanitize(sanitized, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] })
  }

  // Enforce maximum length
  if (sanitized.length > maxLength) {
    sanitized = sanitized.substring(0, maxLength)
  }

  return sanitized
}

export function sanitizeEmail(email: string): string {
  const sanitized = sanitizeString(email, { trimWhitespace: true, maxLength: 254 })

  // Basic email format validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(sanitized)) {
    throw new Error("Invalid email format")
  }

  return sanitized.toLowerCase()
}

export function sanitizeUrl(url: string): string {
  const sanitized = sanitizeString(url, { trimWhitespace: true, maxLength: 2048 })

  try {
    const urlObj = new URL(sanitized)

    // Only allow http and https protocols
    if (!["http:", "https:"].includes(urlObj.protocol)) {
      throw new Error("Invalid URL protocol")
    }

    return urlObj.toString()
  } catch {
    throw new Error("Invalid URL format")
  }
}

export function sanitizeFilename(filename: string): string {
  const sanitized = sanitizeString(filename, { trimWhitespace: true, maxLength: 255 })

  // Remove dangerous characters
  return sanitized.replace(/[<>:"/\\|?*\x00-\x1f]/g, "_")
}

export function sanitizeObject<T extends Record<string, any>>(
  obj: T,
  fieldOptions: Record<keyof T, SanitizeOptions> = {},
): T {
  const sanitized = {} as T

  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === "string") {
      const options = fieldOptions[key as keyof T] || {}
      sanitized[key as keyof T] = sanitizeString(value, options) as T[keyof T]
    } else if (value !== null && value !== undefined) {
      sanitized[key as keyof T] = value
    }
  }

  return sanitized
}
