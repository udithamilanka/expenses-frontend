import { getSession } from '@/lib/session'
import type {
  Expense,
  ExpenseCategory,
  MonthlyBreakdown,
  ExpenseSummary,
} from '@/lib/definitions'

const BASE = process.env.API_BASE_URL

async function authHeaders(): Promise<HeadersInit> {
  const session = await getSession()
  return {
    'Content-Type': 'application/json',
    ...(session ? { Authorization: `Bearer ${session.accessToken}` } : {}),
  }
}

export async function fetchExpenses(params: {
  month?: number
  year?: number
  category?: ExpenseCategory
}): Promise<Expense[]> {
  const session = await getSession()
  const query = new URLSearchParams()
  if (params.month) query.set('month', String(params.month))
  if (params.year) query.set('year', String(params.year))
  if (params.category) query.set('category', params.category)
  if (session?.user.id) query.set('userId', session.user.id)

  const res = await fetch(`${BASE}/expenses?${query}`, {
    headers: await authHeaders(),
    cache: 'no-store',
  })
  if (!res.ok) return []
  return res.json()
}

export async function fetchMonthlyBreakdown(
  year: number
): Promise<MonthlyBreakdown[]> {
  const session = await getSession()
  const query = new URLSearchParams({ year: String(year) })
  if (session?.user.id) query.set('userId', session.user.id)

  const res = await fetch(`${BASE}/expenses/monthly?${query}`, {
    headers: await authHeaders(),
    cache: 'no-store',
  })
  if (!res.ok) return []
  return res.json()
}

export async function fetchExpenseSummary(params: {
  month?: number
  year?: number
}): Promise<ExpenseSummary | null> {
  const session = await getSession()
  const query = new URLSearchParams()
  if (params.month) query.set('month', String(params.month))
  if (params.year) query.set('year', String(params.year))
  if (session?.user.id) query.set('userId', session.user.id)

  const res = await fetch(`${BASE}/expenses/summary?${query}`, {
    headers: await authHeaders(),
    cache: 'no-store',
  })
  if (!res.ok) return null
  return res.json()
}
