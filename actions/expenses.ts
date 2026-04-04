'use server'

import { revalidatePath } from 'next/cache'
import { getSession } from '@/lib/session'
import {
  CreateExpenseSchema,
  type CreateExpenseFormState,
} from '@/lib/definitions'

const BASE = process.env.API_BASE_URL

export async function createExpense(
  state: CreateExpenseFormState,
  formData: FormData
): Promise<CreateExpenseFormState> {
  const session = await getSession()
  if (!session) return { message: 'Not authenticated.' }

  const raw = {
    title: formData.get('title'),
    description: formData.get('description') || undefined,
    amount: formData.get('amount'),
    category: formData.get('category') || undefined,
    date: formData.get('date'),
  }

  const validated = CreateExpenseSchema.safeParse(raw)
  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors }
  }

  const { title, description, amount, category, date } = validated.data

  let response: Response
  try {
    response = await fetch(`${BASE}/expenses`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.accessToken}`,
      },
      body: JSON.stringify({
        title,
        description,
        amount,
        category,
        date,
        userId: session.user.id,
      }),
    })
  } catch {
    return { message: 'Unable to reach the server. Please try again.' }
  }

  if (!response.ok) {
    return { message: 'Failed to create expense. Please try again.' }
  }

  revalidatePath('/expenses')
  return undefined
}

export async function deleteExpense(id: string): Promise<{ error?: string }> {
  const session = await getSession()
  if (!session) return { error: 'Not authenticated.' }

  let response: Response
  try {
    response = await fetch(`${BASE}/expenses/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${session.accessToken}` },
    })
  } catch {
    return { error: 'Unable to reach the server.' }
  }

  if (!response.ok) {
    return { error: 'Failed to delete expense.' }
  }

  revalidatePath('/expenses')
  return {}
}
