import { onCLS, onINP, onLCP } from "web-vitals/attribution"

export function initWebVitals() {
  const send = (metric: any) => {
    if (navigator.sendBeacon) {
      navigator.sendBeacon("/api/vitals", JSON.stringify(metric))
    }
  }

  onLCP(send)
  onCLS(send)
  onINP(send)
}
