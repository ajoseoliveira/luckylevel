interface CacheEntry<T> {
  data: T
  timestamp: number
  ttl: number
}

class CacheManager {
  private cache = new Map<string, CacheEntry<any>>()
  private maxSize = 1000
  private cleanupInterval: NodeJS.Timeout

  constructor() {
    // Clean up expired entries every 5 minutes
    this.cleanupInterval = setInterval(
      () => {
        this.cleanup()
      },
      5 * 60 * 1000,
    )
  }

  set<T>(key: string, data: T, ttlMs = 5 * 60 * 1000): void {
    // Remove oldest entries if cache is full
    if (this.cache.size >= this.maxSize) {
      const oldestKey = this.cache.keys().next().value
      this.cache.delete(oldestKey)
    }

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl: ttlMs,
    })
  }

  get<T>(key: string): T | null {
    const entry = this.cache.get(key)
    if (!entry) return null

    const now = Date.now()
    if (now - entry.timestamp > entry.ttl) {
      this.cache.delete(key)
      return null
    }

    return entry.data
  }

  delete(key: string): boolean {
    return this.cache.delete(key)
  }

  clear(): void {
    this.cache.clear()
  }

  private cleanup(): void {
    const now = Date.now()
    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp > entry.ttl) {
        this.cache.delete(key)
      }
    }
  }

  destroy(): void {
    clearInterval(this.cleanupInterval)
    this.clear()
  }
}

export const cacheManager = new CacheManager()

// Cache decorators for API responses
export function withCache<T>(key: string, fetcher: () => Promise<T>, ttlMs = 5 * 60 * 1000): Promise<T> {
  const cached = cacheManager.get<T>(key)
  if (cached) {
    return Promise.resolve(cached)
  }

  return fetcher().then((data) => {
    cacheManager.set(key, data, ttlMs)
    return data
  })
}

// Cache keys generator
export const CacheKeys = {
  userProfile: (userId: string) => `user:profile:${userId}`,
  jobsList: (page: number, filters: string) => `jobs:list:${page}:${filters}`,
  feedPosts: (page: number) => `feed:posts:${page}`,
  userStats: (userId: string) => `user:stats:${userId}`,
  companyJobs: (companyId: string) => `company:jobs:${companyId}`,
}
