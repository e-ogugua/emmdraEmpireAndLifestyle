import { NextRequest, NextResponse } from 'next/server'
import { timingSafeEqual } from 'crypto'

/**
 * Gate for diagnostic/setup API routes.
 *
 * These routes (setup-tables, debug-env, env-check, seed-content) expose
 * schema mutation, environment disclosure and outbound email. They must never
 * be publicly reachable in production.
 *
 * Access requires header `x-admin-token: <ADMIN_API_KEY>`.
 * If ADMIN_API_KEY is unset, access is denied in ALL environments except
 * local development (NODE_ENV=development), where the routes remain usable
 * for legitimate local setup.
 */
export function requireAdmin(request: NextRequest): NextResponse | null {
  const isDev = process.env.NODE_ENV === 'development'
  const key = process.env.ADMIN_API_KEY
  if (!key) {
    return isDev
      ? null
      : NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
  const provided = request.headers.get('x-admin-token') || ''
  const a = Buffer.from(provided)
  const b = Buffer.from(key)
  const ok = a.length === b.length && timingSafeEqual(a, b)
  return ok
    ? null
    : NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
}
