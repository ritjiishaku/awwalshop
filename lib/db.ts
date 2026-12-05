import 'server-only'
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    // In development Prisma logs query errors with `console.error`, which the
    // Next.js dev overlay treats as a page error even when we handle it. Leave
    // error reporting to `withDbFallback`, which uses a non-overlay warning.
    log: process.env.NODE_ENV === 'development' ? ['query', 'warn'] : ['error'],
  })

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}

// =============================================================================
// FAIL-SOFT READS
// =============================================================================
// Admin and storefront pages read the catalogue through Prisma. When the
// Supabase project is paused (or the database is otherwise unreachable), every
// query throws and the whole route fails. Read helpers
// return an empty fallback instead so the UI keeps rendering. Write paths are
// intentionally NOT wrapped: a failed save must surface as an error.

const DATABASE_UNAVAILABLE_CODES = new Set([
  'P1001', // Can't reach database server
  'P1002', // Database server reached but timed out
  'P1008', // Operation timed out
  'P1017', // Server has closed the connection
  'P2024', // Timed out fetching a connection from the pool
])

const DATABASE_UNAVAILABLE_MESSAGE =
  /(?:can'?t|cannot) reach database server|connection (?:refused|closed|terminated|reset|timed out)|server has closed the connection|timed out fetching a new connection|ECONNREFUSED|ECONNRESET|ETIMEDOUT|ENOTFOUND|EAI_AGAIN/i

/**
 * True when an error means the database could not be reached, as opposed to a
 * bug in a query or data shape. Only these errors are safe to swallow.
 */
export function isDatabaseUnavailable(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false

  const candidate = error as {
    code?: unknown
    message?: unknown
  }

  if (
    typeof candidate.code === 'string' &&
    DATABASE_UNAVAILABLE_CODES.has(candidate.code)
  ) {
    return true
  }

  return (
    typeof candidate.message === 'string' &&
    DATABASE_UNAVAILABLE_MESSAGE.test(candidate.message)
  )
}

/**
 * A short, single-line description of a connection failure. Prisma's message
 * includes the generated code frame, which is noisy in dev logs.
 */
export function describeDatabaseError(error: unknown): string {
  if (!(error instanceof Error)) {
    return String(error).replace(/\s+/g, ' ').trim().slice(0, 200)
  }

  const lines = error.message
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)

  const meaningful = lines.find((line) =>
    /reach database server|timed out|connection|ECONNREFUSED|ECONNRESET|ETIMEDOUT|ENOTFOUND|EAI_AGAIN/i.test(
      line
    )
  )

  return (meaningful ?? lines[0] ?? 'Unknown database error').slice(0, 200)
}

/**
 * Run a read operation, returning `fallback` when the database is unavailable.
 * Non-connection errors are re-thrown so real bugs are not hidden behind empty
 * states.
 */
export async function withDbFallback<T>(
  operation: () => Promise<T>,
  fallback: T,
  label?: string
): Promise<T> {
  try {
    return await operation()
  } catch (error) {
    if (!isDatabaseUnavailable(error)) throw error

    // A paused/unreachable database is an expected, handled state — not a page
    // error. Log a single-line warning so the dev overlay stays quiet and
    // production logs remain readable.
    console.warn(
      `[db] Database unavailable${label ? ` (${label})` : ''}. Returning an empty result: ${describeDatabaseError(error)}`
    )
    return fallback
  }
}
