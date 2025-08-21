"use client"

import type React from "react"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

interface AmountInputProps {
  label: string
  value: string
  onChange: (value: string) => void
  currency?: string
  placeholder?: string
  error?: string
  className?: string
}

export function AmountInput({ label, value, onChange, currency, placeholder, error, className }: AmountInputProps) {
  const [focused, setFocused] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value
    // Allow only numbers and decimal point
    if (/^\d*\.?\d*$/.test(inputValue)) {
      onChange(inputValue)
    }
  }

  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={label} className="text-sm font-medium">
        {label}
      </Label>
      <div className="relative">
        <Input
          id={label}
          type="text"
          value={value}
          onChange={handleChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          className={cn(
            "text-right pr-16 font-mono text-lg",
            error && "border-red-500 focus:border-red-500",
            focused && "ring-2 ring-teal-500/20",
          )}
        />
        {currency && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-500">{currency}</div>
        )}
      </div>
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  )
}
