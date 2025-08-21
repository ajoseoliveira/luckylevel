"use client"

export default function MonacoSetup() {
  if (typeof window !== "undefined" && !(window as any).MonacoEnvironment) {
    ;(window as any).MonacoEnvironment = {
      getWorker(_moduleId: string, label: string) {
        // For v0 environment, return a mock worker to prevent errors
        return {
          postMessage: () => {},
          terminate: () => {},
          addEventListener: () => {},
          removeEventListener: () => {},
        }
      },
    }
  }
  return null
}
