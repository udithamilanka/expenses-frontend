'use client'

import { useActionState, useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { createExpense } from '@/actions/expenses'
import { EXPENSE_CATEGORIES } from '@/lib/definitions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface Props {
  open: boolean
  onClose: () => void
}

const today = new Date().toISOString().split('T')[0]

export function CreateExpenseDialog({ open, onClose }: Props) {
  const formRef = useRef<HTMLFormElement>(null)
  const [state, action, pending] = useActionState(createExpense, undefined)

  useEffect(() => {
    if (state === undefined && !pending && formRef.current) {
      // successful submission resets state to undefined
      // but we need to distinguish initial undefined from post-success undefined
      // We'll handle close via a dedicated effect on success
    }
  }, [state, pending])

  // Close and reset on success (state becomes undefined after a successful revalidation)
  const prevPendingRef = useRef(false)
  useEffect(() => {
    if (prevPendingRef.current && !pending && state === undefined) {
      onClose()
      formRef.current?.reset()
    }
    prevPendingRef.current = pending
  }, [pending, state, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
        aria-hidden
      />

      {/* Sheet */}
      <div className="relative z-10 w-full sm:max-w-md bg-background rounded-t-2xl sm:rounded-2xl shadow-xl p-5 pb-8 sm:pb-5 max-h-[92dvh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold">New expense</h2>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground p-1 -mr-1"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <form ref={formRef} action={action} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              name="title"
              placeholder="Coffee, groceries…"
              aria-invalid={!!state?.errors?.title}
              autoFocus
            />
            {state?.errors?.title && (
              <p className="text-destructive text-xs">{state.errors.title[0]}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="amount">Amount</Label>
            <Input
              id="amount"
              name="amount"
              type="number"
              inputMode="decimal"
              min="0.01"
              step="0.01"
              placeholder="0.00"
              aria-invalid={!!state?.errors?.amount}
            />
            {state?.errors?.amount && (
              <p className="text-destructive text-xs">{state.errors.amount[0]}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              name="date"
              type="date"
              defaultValue={today}
              aria-invalid={!!state?.errors?.date}
            />
            {state?.errors?.date && (
              <p className="text-destructive text-xs">{state.errors.date[0]}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="category">Category</Label>
            <select
              id="category"
              name="category"
              className="w-full h-9 rounded-md border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">— none —</option>
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">Description (optional)</Label>
            <Input
              id="description"
              name="description"
              placeholder="Extra details…"
            />
          </div>

          {state?.message && (
            <p className="text-destructive bg-destructive/10 rounded-md px-3 py-2 text-sm">
              {state.message}
            </p>
          )}

          <Button type="submit" disabled={pending} className="w-full h-11 mt-2">
            {pending ? 'Saving…' : 'Add expense'}
          </Button>
        </form>
      </div>
    </div>
  )
}
