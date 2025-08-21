"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"

interface JobSelectProps {
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
}

const MOCK_JOBS = [
  { id: "job-1", title: "Mobile Game UI Design", client: "GameStudio Inc", budget: 2500 },
  { id: "job-2", title: "3D Character Modeling", client: "Indie Games Co", budget: 1800 },
  { id: "job-3", title: "Game Backend Development", client: "MetaGames Ltd", budget: 5000 },
  { id: "job-4", title: "Sound Design & Music", client: "Audio Pro", budget: 1200 },
  { id: "job-5", title: "Game Testing & QA", client: "QualityFirst", budget: 800 },
]

export function JobSelect({ label, value, onChange, error }: JobSelectProps) {
  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium">{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className={error ? "border-red-500" : ""}>
          <SelectValue placeholder="Select job" />
        </SelectTrigger>
        <SelectContent>
          {MOCK_JOBS.map((job) => (
            <SelectItem key={job.id} value={job.id}>
              <div className="flex flex-col">
                <span className="font-medium">{job.title}</span>
                <span className="text-sm text-gray-500">
                  {job.client} • ${job.budget.toLocaleString()}
                </span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  )
}
