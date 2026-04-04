'use client'

import { useState, useMemo } from 'react'
import { Plus, ArrowUpDown, LayoutList, BarChart2 } from 'lucide-react'
import { ExpenseCard } from './expense-card'
import { MonthlyView } from './monthly-view'
import { CreateExpenseDialog } from './create-expense-dialog'
import { EXPENSE_CATEGORIES } from '@/lib/definitions'
import type {
  Expense,
  SortField,
  SortOrder,
  ExpenseCategory,
} from '@/lib/definitions'

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

interface Props {
  initialExpenses: Expense[]
  yearlyExpenses: Expense[]
  currentMonth: number
  currentYear: number
}

export function ExpensesClient({
  initialExpenses,
  yearlyExpenses,
  currentMonth,
  currentYear,
}: Props) {
  const [view, setView] = useState<'list' | 'monthly'>('list')
  const [showCreate, setShowCreate] = useState(false)
  const [sortField, setSortField] = useState<SortField>('date')
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc')
  const [filterCategory, setFilterCategory] = useState<ExpenseCategory | ''>('')

  const sorted = useMemo(() => {
    const items = filterCategory
      ? initialExpenses.filter((e) => e.category === filterCategory)
      : initialExpenses

    return [...items].sort((a, b) => {
      let cmp = 0
      if (sortField === 'date') {
        cmp = new Date(a.date).getTime() - new Date(b.date).getTime()
      } else if (sortField === 'amount') {
        cmp = Number(a.amount) - Number(b.amount)
      } else if (sortField === 'category') {
        cmp = (a.category ?? 'other').localeCompare(b.category ?? 'other')
      }
      return sortOrder === 'asc' ? cmp : -cmp
    })
  }, [initialExpenses, sortField, sortOrder, filterCategory])

  const total = sorted.reduce((s, e) => s + Number(e.amount), 0)

  function toggleSort(field: SortField) {
    if (sortField === field) {
      setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortOrder('desc')
    }
  }

  function formatTotal(amount: number) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount)
  }

  return (
    <div className="min-h-dvh bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-background/90 backdrop-blur border-b px-4 pt-4 pb-3">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h1 className="text-xl font-bold">Expenses</h1>
              <p className="text-xs text-muted-foreground">
                {MONTHS[currentMonth - 1]} {currentYear}
              </p>
            </div>
            {view === 'list' && sorted.length > 0 && (
              <div className="text-right">
                <p className="text-xs text-muted-foreground">Total</p>
                <p className="font-semibold tabular-nums">{formatTotal(total)}</p>
              </div>
            )}
          </div>

          {/* View toggle */}
          <div className="flex gap-1 bg-secondary rounded-xl p-1">
            <button
              onClick={() => setView('list')}
              className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-sm font-medium transition-all ${
                view === 'list'
                  ? 'bg-background shadow-xs text-foreground'
                  : 'text-muted-foreground'
              }`}
            >
              <LayoutList size={15} />
              List
            </button>
            <button
              onClick={() => setView('monthly')}
              className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-sm font-medium transition-all ${
                view === 'monthly'
                  ? 'bg-background shadow-xs text-foreground'
                  : 'text-muted-foreground'
              }`}
            >
              <BarChart2 size={15} />
              Monthly
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 px-4 py-4 max-w-lg mx-auto w-full pb-24">
        {view === 'list' ? (
          <>
            {/* Sort & filter bar */}
            <div className="flex gap-2 mb-4 overflow-x-auto pb-4 -mx-4 px-4 scrollbar-none">
              {/* Category filter */}
              <select
                value={filterCategory}
                onChange={(e) =>
                  setFilterCategory(e.target.value as ExpenseCategory | '')
                }
                className="shrink-0 h-8 rounded-full border bg-background px-3 text-xs focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="">All categories</option>
                {EXPENSE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </option>
                ))}
              </select>

              {/* Sort buttons */}
              {(['date', 'amount', 'category'] as SortField[]).map((field) => (
                <button
                  key={field}
                  onClick={() => toggleSort(field)}
                  className={`shrink-0 h-8 rounded-full border px-3 text-xs flex items-center gap-1 transition-colors ${
                    sortField === field
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background text-foreground'
                  }`}
                >
                  <ArrowUpDown size={11} />
                  {field.charAt(0).toUpperCase() + field.slice(1)}
                  {sortField === field && (
                    <span>{sortOrder === 'desc' ? '↓' : '↑'}</span>
                  )}
                </button>
              ))}
            </div>

            {/* Expense list */}
            {sorted.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 gap-3 text-center">
                <p className="text-muted-foreground text-sm">
                  No expenses this month yet.
                </p>
                <button
                  onClick={() => setShowCreate(true)}
                  className="text-primary text-sm font-medium underline underline-offset-2"
                >
                  Add your first one
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {sorted.map((expense) => (
                  <ExpenseCard key={expense.id} expense={expense} />
                ))}
              </div>
            )}
          </>
        ) : (
          <MonthlyView expenses={yearlyExpenses} year={currentYear} />
        )}
      </main>

      {/* FAB */}
      <button
        onClick={() => setShowCreate(true)}
        className="fixed bottom-6 right-6 z-30 w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center active:scale-95 transition-transform"
        aria-label="Add expense"
      >
        <Plus size={24} />
      </button>

      <CreateExpenseDialog
        open={showCreate}
        onClose={() => setShowCreate(false)}
      />
    </div>
  )
}
