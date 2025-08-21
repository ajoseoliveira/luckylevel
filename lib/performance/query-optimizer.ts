import { createClient } from "@/lib/supabase/server"

export interface QueryOptions {
  page?: number
  limit?: number
  orderBy?: string
  orderDirection?: "asc" | "desc"
  select?: string
  filters?: Record<string, any>
}

export class QueryOptimizer {
  private supabase = createClient()

  async optimizedQuery(
    table: string,
    options: QueryOptions = {},
  ): Promise<{ data: any[]; count: number; hasMore: boolean }> {
    const {
      page = 1,
      limit = 20,
      orderBy = "created_at",
      orderDirection = "desc",
      select = "*",
      filters = {},
    } = options

    let query = this.supabase.from(table).select(select, { count: "exact" })

    // Apply filters
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        if (typeof value === "string" && value.includes("%")) {
          query = query.ilike(key, value)
        } else if (Array.isArray(value)) {
          query = query.in(key, value)
        } else {
          query = query.eq(key, value)
        }
      }
    })

    // Apply ordering
    query = query.order(orderBy, { ascending: orderDirection === "asc" })

    // Apply pagination
    const from = (page - 1) * limit
    const to = from + limit - 1
    query = query.range(from, to)

    const { data, error, count } = await query

    if (error) {
      throw new Error(`Query failed: ${error.message}`)
    }

    return {
      data: data || [],
      count: count || 0,
      hasMore: (count || 0) > page * limit,
    }
  }

  async batchQuery(queries: Array<{ table: string; options: QueryOptions }>): Promise<any[]> {
    const promises = queries.map(({ table, options }) => this.optimizedQuery(table, options))
    return Promise.all(promises)
  }

  // Optimized search with full-text search
  async searchQuery(
    table: string,
    searchTerm: string,
    searchColumns: string[],
    options: QueryOptions = {},
  ): Promise<{ data: any[]; count: number }> {
    const { page = 1, limit = 20, select = "*" } = options

    // Build search conditions
    const searchConditions = searchColumns.map((column) => `${column}.ilike.%${searchTerm}%`).join(",")

    let query = this.supabase.from(table).select(select, { count: "exact" }).or(searchConditions)

    // Apply pagination
    const from = (page - 1) * limit
    const to = from + limit - 1
    query = query.range(from, to)

    const { data, error, count } = await query

    if (error) {
      throw new Error(`Search failed: ${error.message}`)
    }

    return {
      data: data || [],
      count: count || 0,
    }
  }
}

export const queryOptimizer = new QueryOptimizer()

// Database connection pool optimization
export class ConnectionPool {
  private connections = new Map<string, any>()
  private maxConnections = 10
  private connectionTimeout = 30000 // 30 seconds

  async getConnection(key: string): Promise<any> {
    let connection = this.connections.get(key)

    if (!connection) {
      if (this.connections.size >= this.maxConnections) {
        // Remove oldest connection
        const oldestKey = this.connections.keys().next().value
        this.connections.delete(oldestKey)
      }

      connection = createClient()
      this.connections.set(key, connection)

      // Auto-cleanup after timeout
      setTimeout(() => {
        this.connections.delete(key)
      }, this.connectionTimeout)
    }

    return connection
  }

  closeAll(): void {
    this.connections.clear()
  }
}

export const connectionPool = new ConnectionPool()
