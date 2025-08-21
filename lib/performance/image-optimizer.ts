export interface ImageOptimizationOptions {
  width?: number
  height?: number
  quality?: number
  format?: "webp" | "jpeg" | "png"
  blur?: boolean
}

export function optimizeImageUrl(src: string, options: ImageOptimizationOptions = {}): string {
  const { width, height, quality = 80, format = "webp", blur = false } = options

  // If it's already an optimized URL, return as is
  if (src.includes("/_next/image") || src.includes("w_") || src.includes("q_")) {
    return src
  }

  // For external URLs, use Next.js Image Optimization API
  const params = new URLSearchParams()
  params.set("url", src)
  params.set("q", quality.toString())

  if (width) params.set("w", width.toString())
  if (height) params.set("h", height.toString())
  if (format) params.set("f", format)
  if (blur) params.set("blur", "true")

  return `/_next/image?${params.toString()}`
}

export function generateImageSrcSet(src: string, sizes: number[] = [320, 640, 768, 1024, 1280]): string {
  return sizes.map((size) => `${optimizeImageUrl(src, { width: size })} ${size}w`).join(", ")
}

export function generateImageSizes(
  breakpoints: Record<string, string> = {
    "(max-width: 768px)": "100vw",
    "(max-width: 1024px)": "50vw",
    default: "33vw",
  },
): string {
  const entries = Object.entries(breakpoints)
  const mediaQueries = entries.slice(0, -1).map(([query, size]) => `${query} ${size}`)
  const defaultSize = entries[entries.length - 1][1]

  return [...mediaQueries, defaultSize].join(", ")
}

// Lazy loading intersection observer
export class LazyImageLoader {
  private observer: IntersectionObserver
  private images = new Set<HTMLImageElement>()

  constructor() {
    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const img = entry.target as HTMLImageElement
            this.loadImage(img)
          }
        })
      },
      {
        rootMargin: "50px",
        threshold: 0.1,
      },
    )
  }

  observe(img: HTMLImageElement): void {
    this.images.add(img)
    this.observer.observe(img)
  }

  unobserve(img: HTMLImageElement): void {
    this.images.delete(img)
    this.observer.unobserve(img)
  }

  private loadImage(img: HTMLImageElement): void {
    const src = img.dataset.src
    if (src) {
      img.src = src
      img.removeAttribute("data-src")
      img.classList.remove("lazy")
      img.classList.add("loaded")
    }
    this.observer.unobserve(img)
  }

  destroy(): void {
    this.observer.disconnect()
    this.images.clear()
  }
}

export const lazyImageLoader = new LazyImageLoader()
