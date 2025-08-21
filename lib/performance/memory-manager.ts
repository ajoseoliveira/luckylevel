import type { MemoryInfo } from "some-module" // Assuming MemoryInfo is imported from a module

export class MemoryManager {
  private observers = new Set<MutationObserver>()
  private intervals = new Set<NodeJS.Timeout>()
  private eventListeners = new Map<EventTarget, Map<string, EventListener>>()
  private abortControllers = new Set<AbortController>()

  // Memory leak prevention
  addObserver(observer: MutationObserver): void {
    this.observers.add(observer)
  }

  addInterval(interval: NodeJS.Timeout): void {
    this.intervals.add(interval)
  }

  addEventListener(
    target: EventTarget,
    event: string,
    listener: EventListener,
    options?: AddEventListenerOptions,
  ): void {
    target.addEventListener(event, listener, options)

    if (!this.eventListeners.has(target)) {
      this.eventListeners.set(target, new Map())
    }
    this.eventListeners.get(target)!.set(event, listener)
  }

  createAbortController(): AbortController {
    const controller = new AbortController()
    this.abortControllers.add(controller)
    return controller
  }

  // Cleanup all managed resources
  cleanup(): void {
    // Disconnect observers
    this.observers.forEach((observer) => observer.disconnect())
    this.observers.clear()

    // Clear intervals
    this.intervals.forEach((interval) => clearInterval(interval))
    this.intervals.clear()

    // Remove event listeners
    this.eventListeners.forEach((listeners, target) => {
      listeners.forEach((listener, event) => {
        target.removeEventListener(event, listener)
      })
    })
    this.eventListeners.clear()

    // Abort ongoing requests
    this.abortControllers.forEach((controller) => controller.abort())
    this.abortControllers.clear()
  }

  // Memory usage monitoring
  getMemoryUsage(): MemoryInfo | null {
    if ("memory" in performance) {
      return (performance as any).memory
    }
    return null
  }

  // Garbage collection hint (Chrome only)
  forceGarbageCollection(): void {
    if ("gc" in window && typeof (window as any).gc === "function") {
      ;(window as any).gc()
    }
  }

  // Monitor memory leaks
  startMemoryMonitoring(intervalMs = 30000): void {
    const monitor = setInterval(() => {
      const memory = this.getMemoryUsage()
      if (memory) {
        const usedMB = Math.round(memory.usedJSHeapSize / 1024 / 1024)
        const totalMB = Math.round(memory.totalJSHeapSize / 1024 / 1024)
        const limitMB = Math.round(memory.jsHeapSizeLimit / 1024 / 1024)

        console.log(`Memory Usage: ${usedMB}MB / ${totalMB}MB (Limit: ${limitMB}MB)`)

        // Warn if memory usage is high
        if (usedMB > limitMB * 0.8) {
          console.warn("High memory usage detected. Consider cleaning up resources.")
        }
      }
    }, intervalMs)

    this.addInterval(monitor)
  }
}

export const memoryManager = new MemoryManager()

// React hook for memory management
export function useMemoryCleanup(cleanupFn: () => void): void {
  if (typeof window !== "undefined") {
    window.addEventListener("beforeunload", cleanupFn)

    return () => {
      window.removeEventListener("beforeunload", cleanupFn)
    }
  }
}

// Performance monitoring
export function measurePerformance(name: string, fn: () => void): void {
  if ("performance" in window) {
    performance.mark(`${name}-start`)
    fn()
    performance.mark(`${name}-end`)
    performance.measure(name, `${name}-start`, `${name}-end`)

    const measure = performance.getEntriesByName(name)[0]
    console.log(`${name} took ${measure.duration.toFixed(2)}ms`)
  } else {
    fn()
  }
}
