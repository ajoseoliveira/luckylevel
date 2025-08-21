"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { SUPPORTED_CRYPTO_CURRENCIES } from "@/lib/web3/transak"

interface TokenSelectProps {
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
  exclude?: string[]
}

export function TokenSelect({ label, value, onChange, error, exclude = [] }: TokenSelectProps) {
  const availableTokens = SUPPORTED_CRYPTO_CURRENCIES.filter((token) => !exclude.includes(token.code))

  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium">{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className={error ? "border-red-500" : ""}>
          <SelectValue placeholder="Select token" />
        </SelectTrigger>
        <SelectContent>
          {availableTokens.map((token) => (
            <SelectItem key={token.code} value={token.code}>
              <div className="flex items-center gap-2">
                <span className="font-medium">{token.symbol}</span>
                <span>{token.name}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  )
}
