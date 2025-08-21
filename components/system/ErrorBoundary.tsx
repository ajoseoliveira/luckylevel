"use client"
import React from "react"

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean; error?: any }> {
  constructor(p: any) {
    super(p)
    this.state = { hasError: false }
  }
  static getDerivedStateFromError(error: any) {
    return { hasError: true, error }
  }
  componentDidCatch(error: any, info: any) {
    console.error(error, info)
  }
  render() {
    return this.state.hasError ? (
      <div role="alert" className="p-4 text-center text-red-600">
        Algo deu errado. Tente novamente.
      </div>
    ) : (
      this.props.children
    )
  }
}
