import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { getSession } from '@/lib/session'
import { fetchExpenses } from '@/lib/expenses'
import { ExpensesClient } from '@/components/expenses/expenses-client'

async function ExpensesData() {
  const session = await getSession()
  if (!session) redirect('/login')

  const now = new Date()
  const month = now.getMonth() + 1
  const year = now.getFullYear()

  const [expenses, yearlyExpenses] = await Promise.all([
    fetchExpenses({ month, year }),
    fetchExpenses({ year }),
  ])

  return (
    <ExpensesClient
      initialExpenses={expenses}
      yearlyExpenses={yearlyExpenses}
      currentMonth={month}
      currentYear={year}
    />
  )
}

export default function HomePage() {
  return (
    <Suspense>
      <ExpensesData />
    </Suspense>
  )
}
