'use client'

import { useState, useTransition } from 'react'
import { Trash2 } from 'lucide-react'
import { CategoryBadge } from './category-badge'
import { deleteExpense } from '@/actions/expenses'
import type { Expense } from '@/lib/definitions'

function formatAmount(amount: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function ExpenseCard({ expense }: { expense: Expense }) {
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string>()

  function handleDelete() {
    if (!confirm(`Delete "${expense.title}"?`)) return
    startTransition(async () => {
      const result = await deleteExpense(expense.id)
      if (result.error) setError(result.error)
    })
  }

  return (
    <div className="flex items-center gap-3 rounded-xl bg-card border px-4 py-3 shadow-xs active:bg-accent/50 transition-colors">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-medium text-sm truncate">{expense.title}</span>
          <CategoryBadge category={expense.category} />
        </div>
        {expense.description && (
          <p className="text-xs text-muted-foreground mt-0.5 truncate">
            {expense.description}
          </p>
        )}
        <p className="text-xs text-muted-foreground mt-0.5">
          {formatDate(expense.date)}
        </p>
        {error && <p className="text-xs text-destructive mt-1">{error}</p>}
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <span className="font-semibold text-base tabular-nums">
          {formatAmount(Number(expense.amount))}
        </span>
        <button
          onClick={handleDelete}
          disabled={isPending}
          className="text-muted-foreground hover:text-destructive disabled:opacity-40 transition-colors p-1 -mr-1"
          aria-label="Delete expense"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  )
}
