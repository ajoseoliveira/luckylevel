// Dynamic imports for code splitting
export const DynamicComponents = {
  // Heavy components that should be loaded on demand
  TransakWidget: () => import("@/components/transak-payment-widget"),
  Web3Provider: () => import("@/components/web3/web3-provider"),
  ChartComponents: () => import("@/components/ui/chart"),
  CarouselComponents: () => import("@/components/ui/carousel"),

  // Page-specific components
  ProfileEditForm: () => import("@/components/profile-edit-form"),
  JobCreationForm: () => import("@/components/create-job-form"),
  PaymentMethodCard: () => import("@/components/payment-method-card"),

  // Admin components
  BlogAdminDashboard: () => import("@/app/blog/admin/dashboard/page"),

  // Heavy libraries
  DatePicker: () => import("react-datepicker"),
  RichTextEditor: () => import("@/components/rich-text-editor"),
}

// Preload critical components
export function preloadCriticalComponents(): void {
  if (typeof window !== "undefined") {
    // Preload components that are likely to be needed soon
    const criticalComponents = [DynamicComponents.Web3Provider, DynamicComponents.ProfileEditForm]

    criticalComponents.forEach((componentLoader) => {
      componentLoader().catch(() => {
        // Silently fail preloading
      })
    })
  }
}

// Bundle analysis utilities
export function measureBundleSize(): void {
  if (typeof window !== "undefined" && "performance" in window) {
    window.addEventListener("load", () => {
      const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming

      console.log("Bundle Performance Metrics:", {
        domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
        loadComplete: navigation.loadEventEnd - navigation.loadEventStart,
        totalSize: navigation.transferSize,
        resourceCount: performance.getEntriesByType("resource").length,
      })
    })
  }
}

// Tree shaking utilities
export function removeUnusedImports(): void {
  // This would be handled by build tools, but we can provide runtime checks
  if (process.env.NODE_ENV === "development") {
    console.warn("Development mode: All imports are included")
  }
}

// Critical CSS inlining
export function inlineCriticalCSS(): string {
  return `
    /* Critical CSS for above-the-fold content */
    .loading-skeleton {
      background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
      background-size: 200% 100%;
      animation: loading 1.5s infinite;
    }
    
    @keyframes loading {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }
    
    .fade-in {
      opacity: 0;
      animation: fadeIn 0.3s ease-in-out forwards;
    }
    
    @keyframes fadeIn {
      to { opacity: 1; }
    }
  `
}
