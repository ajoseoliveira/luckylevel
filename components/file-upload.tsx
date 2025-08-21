"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Progress } from "@/components/ui/progress"
import { Upload, FileText, ImageIcon } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface FileUploadProps {
  endpoint: string
  accept?: string
  maxSize?: number
  category?: string
  onUploadComplete?: (result: any) => void
  onUploadError?: (error: string) => void
  className?: string
  children?: React.ReactNode
}

export function FileUpload({
  endpoint,
  accept = "*/*",
  maxSize = 10 * 1024 * 1024, // 10MB default
  category,
  onUploadComplete,
  onUploadError,
  className = "",
  children,
}: FileUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()

  const handleFileSelect = (file: File) => {
    if (file.size > maxSize) {
      const maxSizeMB = Math.round(maxSize / (1024 * 1024))
      const error = `File size must be less than ${maxSizeMB}MB`
      onUploadError?.(error)
      toast({
        title: "File too large",
        description: error,
        variant: "destructive",
      })
      return
    }

    uploadFile(file)
  }

  const uploadFile = async (file: File) => {
    setUploading(true)
    setProgress(0)

    try {
      const formData = new FormData()
      formData.append("file", file)
      if (category) {
        formData.append("category", category)
      }

      // Simulate progress
      const progressInterval = setInterval(() => {
        setProgress((prev) => Math.min(prev + 10, 90))
      }, 200)

      const response = await fetch(endpoint, {
        method: "POST",
        body: formData,
      })

      clearInterval(progressInterval)
      setProgress(100)

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Upload failed")
      }

      const result = await response.json()
      onUploadComplete?.(result)

      toast({
        title: "Upload successful",
        description: `${file.name} has been uploaded successfully.`,
      })
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Upload failed"
      onUploadError?.(errorMessage)
      toast({
        title: "Upload failed",
        description: errorMessage,
        variant: "destructive",
      })
    } finally {
      setUploading(false)
      setProgress(0)
    }
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      handleFileSelect(files[0])
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      handleFileSelect(files[0])
    }
  }

  const getFileIcon = (accept: string) => {
    if (accept.includes("image")) return <ImageIcon className="h-8 w-8" />
    return <FileText className="h-8 w-8" />
  }

  if (children) {
    return (
      <div className={className}>
        <input ref={fileInputRef} type="file" accept={accept} onChange={handleInputChange} className="hidden" />
        <div onClick={() => fileInputRef.current?.click()}>{children}</div>
        {uploading && (
          <div className="mt-4">
            <Progress value={progress} className="w-full" />
            <p className="text-sm text-gray-600 mt-2">Uploading... {progress}%</p>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className={`relative ${className}`}>
      <input ref={fileInputRef} type="file" accept={accept} onChange={handleInputChange} className="hidden" />

      <div
        className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
          dragActive ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-gray-400"
        } ${uploading ? "pointer-events-none opacity-50" : "cursor-pointer"}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <div className="flex flex-col items-center space-y-4">
          {uploading ? (
            <div className="animate-spin">
              <Upload className="h-8 w-8 text-blue-500" />
            </div>
          ) : (
            getFileIcon(accept)
          )}

          <div>
            <p className="text-lg font-medium">{uploading ? "Uploading..." : "Drop files here or click to browse"}</p>
            <p className="text-sm text-gray-500 mt-1">Max size: {Math.round(maxSize / (1024 * 1024))}MB</p>
          </div>
        </div>

        {uploading && (
          <div className="mt-4">
            <Progress value={progress} className="w-full" />
            <p className="text-sm text-gray-600 mt-2">{progress}% complete</p>
          </div>
        )}
      </div>
    </div>
  )
}
