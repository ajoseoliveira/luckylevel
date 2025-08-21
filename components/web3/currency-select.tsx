"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { SUPPORTED_FIAT_CURRENCIES, SUPPORTED_CRYPTO_CURRENCIES } from "@/lib/web3/transak"

interface CurrencySelectProps {
  label: string
  value: string
  onChange: (value: string) => void
  type: "fiat" | "crypto"
  error?: string
}

export function CurrencySelect({ label, value, onChange, type, error }: CurrencySelectProps) {
  const currencies = type === "fiat" ? SUPPORTED_FIAT_CURRENCIES : SUPPORTED_CRYPTO_CURRENCIES

  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium">{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className={error ? "border-red-500" : ""}>
          <SelectValue placeholder={`Select ${type}`} />
        </SelectTrigger>
        <SelectContent>
          {currencies.map((currency) => (
            <SelectItem key={currency.code} value={currency.code}>
              <div className="flex items-center gap-2">
                <span className="font-medium">{currency.symbol}</span>
                <span>{currency.name}</span>
                <span className="text-gray-500">({currency.code})</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  )
}
