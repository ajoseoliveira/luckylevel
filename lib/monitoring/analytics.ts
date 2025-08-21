interface AnalyticsEvent {
  name: string
  properties?: Record<string, any>
  userId?: string
  timestamp?: string
}

class Analytics {
  private events: AnalyticsEvent[] = []
  private batchSize = 10
  private flushInterval = 30000 // 30 seconds

  constructor() {
    if (typeof window !== "undefined") {
      // Flush events periodically
      setInterval(() => {
        this.flush()
      }, this.flushInterval)

      // Flush on page unload
      window.addEventListener("beforeunload", () => {
        this.flush()
      })
    }
  }

  track(name: string, properties?: Record<string, any>, userId?: string): void {
    const event: AnalyticsEvent = {
      name,
      properties,
      userId,
      timestamp: new Date().toISOString(),
    }

    this.events.push(event)

    // Auto-flush if batch is full
    if (this.events.length >= this.batchSize) {
      this.flush()
    }
  }

  // Common tracking methods
  trackPageView(page: string, userId?: string): void {
    this.track("page_view", { page }, userId)
  }

  trackUserAction(action: string, properties?: Record<string, any>, userId?: string): void {
    this.track("user_action", { action, ...properties }, userId)
  }

  trackError(error: Error, context?: Record<string, any>): void {
    this.track("error", {
      message: error.message,
      stack: error.stack,
      ...context,
    })
  }

  trackPerformance(metric: string, value: number, unit = "ms"): void {
    this.track("performance", { metric, value, unit })
  }

  private async flush(): Promise<void> {
    if (this.events.length === 0) return

    const eventsToSend = [...this.events]
    this.events = []

    try {
      await fetch("/api/analytics", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ events: eventsToSend }),
      })
    } catch (error) {
      console.error("Failed to send analytics events:", error)
      // Re-add events to queue for retry
      this.events.unshift(...eventsToSend)
    }
  }
}

export const analytics = new Analytics()

// React hook for analytics
export function useAnalytics() {
  return {
    track: analytics.track.bind(analytics),
    trackPageView: analytics.trackPageView.bind(analytics),
    trackUserAction: analytics.trackUserAction.bind(analytics),
    trackError: analytics.trackError.bind(analytics),
    trackPerformance: analytics.trackPerformance.bind(analytics),
  }
}
