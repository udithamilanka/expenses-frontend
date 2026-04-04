import { cn } from '@/lib/utils'
import type { ExpenseCategory } from '@/lib/definitions'

const styles: Record<ExpenseCategory, string> = {
  food: 'bg-orange-100 text-orange-700',
  transport: 'bg-blue-100 text-blue-700',
  accommodation: 'bg-purple-100 text-purple-700',
  entertainment: 'bg-pink-100 text-pink-700',
  utilities: 'bg-yellow-100 text-yellow-700',
  health: 'bg-green-100 text-green-700',
  other: 'bg-gray-100 text-gray-600',
}

const labels: Record<ExpenseCategory, string> = {
  food: 'Food',
  transport: 'Transport',
  accommodation: 'Stay',
  entertainment: 'Fun',
  utilities: 'Utilities',
  health: 'Health',
  other: 'Other',
}

export function CategoryBadge({ category }: { category?: ExpenseCategory }) {
  const cat = category ?? 'other'
  return (
    <span
      className={cn(
        'inline-block rounded-full px-2 py-0.5 text-xs font-medium',
        styles[cat]
      )}
    >
      {labels[cat]}
    </span>
  )
}
