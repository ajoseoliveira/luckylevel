import DOMPurify from "isomorphic-dompurify"

export interface ValidationRule {
  required?: boolean
  minLength?: number
  maxLength?: number
  pattern?: RegExp
  type?: "email" | "url" | "number" | "string" | "boolean"
  sanitize?: boolean
}

export interface ValidationSchema {
  [key: string]: ValidationRule
}

export interface ValidationResult {
  isValid: boolean
  errors: { [key: string]: string }
  sanitizedData: { [key: string]: any }
}

export class InputValidator {
  static validate(data: any, schema: ValidationSchema): ValidationResult {
    const errors: { [key: string]: string } = {}
    const sanitizedData: { [key: string]: any } = {}

    for (const [field, rule] of Object.entries(schema)) {
      const value = data[field]

      // Check required fields
      if (rule.required && (value === undefined || value === null || value === "")) {
        errors[field] = `${field} is required`
        continue
      }

      // Skip validation for optional empty fields
      if (!rule.required && (value === undefined || value === null || value === "")) {
        sanitizedData[field] = value
        continue
      }

      // Type validation
      if (rule.type) {
        const typeError = this.validateType(value, rule.type, field)
        if (typeError) {
          errors[field] = typeError
          continue
        }
      }

      // Length validation
      if (typeof value === "string") {
        if (rule.minLength && value.length < rule.minLength) {
          errors[field] = `${field} must be at least ${rule.minLength} characters`
          continue
        }
        if (rule.maxLength && value.length > rule.maxLength) {
          errors[field] = `${field} must be no more than ${rule.maxLength} characters`
          continue
        }
      }

      // Pattern validation
      if (rule.pattern && typeof value === "string" && !rule.pattern.test(value)) {
        errors[field] = `${field} format is invalid`
        continue
      }

      // Sanitization
      let sanitizedValue = value
      if (rule.sanitize && typeof value === "string") {
        sanitizedValue = this.sanitizeString(value)
      }

      sanitizedData[field] = sanitizedValue
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
      sanitizedData,
    }
  }

  private static validateType(value: any, type: string, field: string): string | null {
    switch (type) {
      case "email":
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(value)) {
          return `${field} must be a valid email address`
        }
        break
      case "url":
        try {
          new URL(value)
        } catch {
          return `${field} must be a valid URL`
        }
        break
      case "number":
        if (isNaN(Number(value))) {
          return `${field} must be a number`
        }
        break
      case "boolean":
        if (typeof value !== "boolean") {
          return `${field} must be a boolean`
        }
        break
      case "string":
        if (typeof value !== "string") {
          return `${field} must be a string`
        }
        break
    }
    return null
  }

  private static sanitizeString(input: string): string {
    // Remove potentially dangerous HTML/script content
    const sanitized = DOMPurify.sanitize(input, {
      ALLOWED_TAGS: [],
      ALLOWED_ATTR: [],
    })

    // Additional sanitization for SQL injection prevention
    return sanitized
      .replace(/['"\\]/g, "") // Remove quotes and backslashes
      .replace(/[<>]/g, "") // Remove angle brackets
      .trim()
  }

  // Predefined schemas for common use cases
  static schemas = {
    userProfile: {
      full_name: { required: true, type: "string" as const, minLength: 2, maxLength: 100, sanitize: true },
      bio: { type: "string" as const, maxLength: 500, sanitize: true },
      website: { type: "url" as const },
      location: { type: "string" as const, maxLength: 100, sanitize: true },
    },
    jobPost: {
      title: { required: true, type: "string" as const, minLength: 5, maxLength: 200, sanitize: true },
      description: { required: true, type: "string" as const, minLength: 50, maxLength: 5000, sanitize: true },
      company_name: { required: true, type: "string" as const, minLength: 2, maxLength: 100, sanitize: true },
      location: { type: "string" as const, maxLength: 100, sanitize: true },
      salary_min: { type: "number" as const },
      salary_max: { type: "number" as const },
    },
    feedPost: {
      content: { required: true, type: "string" as const, minLength: 1, maxLength: 2000, sanitize: true },
      type: { required: true, type: "string" as const, pattern: /^(text|job|service)$/ },
    },
  }
}

// Utility function for API routes
export function validateRequest(data: any, schema: ValidationSchema) {
  const result = InputValidator.validate(data, schema)
  if (!result.isValid) {
    throw new Error(`Validation failed: ${Object.values(result.errors).join(", ")}`)
  }
  return result.sanitizedData
}
