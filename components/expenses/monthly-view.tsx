import type { Expense, ExpenseCategory } from '@/lib/definitions'

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

const CATEGORY_COLORS: Record<ExpenseCategory, { bar: string; text: string }> = {
  food:          { bar: 'bg-orange-400', text: 'text-orange-700' },
  transport:     { bar: 'bg-blue-400',   text: 'text-blue-700' },
  accommodation: { bar: 'bg-purple-400', text: 'text-purple-700' },
  entertainment: { bar: 'bg-pink-400',   text: 'text-pink-700' },
  utilities:     { bar: 'bg-yellow-400', text: 'text-yellow-700' },
  health:        { bar: 'bg-green-400',  text: 'text-green-700' },
  other:         { bar: 'bg-gray-400',   text: 'text-gray-600' },
}

function fmt(amount: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(amount)
}

type MonthData = {
  month: number
  total: number
  count: number
  byCategory: Partial<Record<ExpenseCategory, number>>
}

function buildMonthlyData(expenses: Expense[]): MonthData[] {
  const map = new Map<number, MonthData>()

  for (const e of expenses) {
    const m = new Date(e.date).getMonth() + 1
    if (!map.has(m)) {
      map.set(m, { month: m, total: 0, count: 0, byCategory: {} })
    }
    const entry = map.get(m)!
    const amt = Number(e.amount)
    entry.total += amt
    entry.count += 1
    const cat: ExpenseCategory = e.category ?? 'other'
    entry.byCategory[cat] = (entry.byCategory[cat] ?? 0) + amt
  }

  return Array.from(map.values()).sort((a, b) => b.month - a.month)
}

export function MonthlyView({
  expenses,
  year,
}: {
  expenses: Expense[]
  year: number
}) {
  if (expenses.length === 0) {
    return (
      <p className="text-center text-muted-foreground text-sm py-12">
        No expenses recorded for {year}.
      </p>
    )
  }

  const months = buildMonthlyData(expenses)
  const yearTotal = months.reduce((s, m) => s + m.total, 0)
  const maxMonthTotal = Math.max(...months.map((m) => m.total), 1)

  return (
    <div className="space-y-4">
      {/* Year total */}
      <div className="flex justify-between items-baseline px-1">
        <span className="text-sm text-muted-foreground">
          {year} · {months.length} month{months.length !== 1 ? 's' : ''}
        </span>
        <span className="font-semibold tabular-nums">{fmt(yearTotal)}</span>
      </div>

      {/* Month cards */}
      {months.map((m) => {
        const categories = Object.entries(m.byCategory) as [
          ExpenseCategory,
          number,
        ][]
        categories.sort((a, b) => b[1] - a[1])

        return (
          <div
            key={m.month}
            className="rounded-xl border bg-card p-4 space-y-3 shadow-xs"
          >
            {/* Month header */}
            <div className="flex items-baseline justify-between">
              <span className="font-semibold text-sm">
                {MONTH_NAMES[m.month - 1]}
              </span>
              <div className="text-right">
                <span className="font-semibold tabular-nums">{fmt(m.total)}</span>
                <span className="text-xs text-muted-foreground ml-2">
                  {m.count} item{m.count !== 1 ? 's' : ''}
                </span>
              </div>
            </div>

            {/* Month bar (relative to year max) */}
            <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
              <div
                className="h-full bg-primary/60 rounded-full transition-all duration-500"
                style={{ width: `${(m.total / maxMonthTotal) * 100}%` }}
              />
            </div>

            {/* Per-category breakdown */}
            <div className="space-y-2">
              {categories.map(([cat, amt]) => {
                const pct = (amt / m.total) * 100
                const colors = CATEGORY_COLORS[cat]
                return (
                  <div key={cat}>
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className={`text-xs font-medium capitalize ${colors.text}`}
                      >
                        {cat}
                      </span>
                      <span className="text-xs tabular-nums text-muted-foreground">
                        {fmt(amt)}
                        <span className="ml-1 opacity-60">
                          ({Math.round(pct)}%)
                        </span>
                      </span>
                    </div>
                    <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${colors.bar}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
