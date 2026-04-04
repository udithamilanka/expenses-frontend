import { z } from 'zod'

export const LoginFormSchema = z.object({
  email: z.email({ error: 'Please enter a valid email address.' }).trim(),
  password: z.string().min(1, { error: 'Password is required.' }),
})

export type LoginFormState =
  | {
      errors?: {
        email?: string[]
        password?: string[]
      }
      message?: string
    }
  | undefined

export type User = {
  id: string
  email: string
  name: string
  isActive: boolean
  clientId: string | null
}

export type Session = {
  user: User
  accessToken: string
  refreshToken: string
  expiresAt: number
}

// Expenses

export const EXPENSE_CATEGORIES = [
  'food',
  'transport',
  'accommodation',
  'entertainment',
  'utilities',
  'health',
  'other',
] as const

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number]

export type Expense = {
  id: string
  title: string
  description?: string
  amount: number
  category?: ExpenseCategory
  date: string
  userId: string
  createdAt: string
  updatedAt: string
}

export type MonthlyBreakdown = {
  month: number
  year: number
  total: number
  count: number
}

export type ExpenseSummary = {
  total: number
  count: number
  byCategory: Partial<Record<ExpenseCategory, number>>
}

export const CreateExpenseSchema = z.object({
  title: z.string().min(1, { error: 'Title is required.' }).trim(),
  description: z.string().optional(),
  amount: z.coerce
    .number({ error: 'Amount must be a number.' })
    .positive({ error: 'Amount must be greater than zero.' }),
  category: z.enum(EXPENSE_CATEGORIES).optional(),
  date: z.string().min(1, { error: 'Date is required.' }),
})

export type CreateExpenseFormState =
  | {
      errors?: {
        title?: string[]
        description?: string[]
        amount?: string[]
        category?: string[]
        date?: string[]
      }
      message?: string
    }
  | undefined

export type SortField = 'date' | 'amount' | 'category'
export type SortOrder = 'asc' | 'desc'
