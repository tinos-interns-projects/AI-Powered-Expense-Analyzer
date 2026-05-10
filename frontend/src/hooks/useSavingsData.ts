import { useState, useEffect } from 'react'
import { Transaction } from '../data'

export interface SavingTrend {
  month: string
  saved: number
  target: number
  monthlySpent: number
}

export const useSavingsData = (transactions: Transaction[]) => {
  const [data, setData] = useState<SavingTrend[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    try {
      const months = [
        "Jan", "Feb", "Mar", "Apr",
        "May", "Jun", "Jul", "Aug",
        "Sep", "Oct", "Nov", "Dec"
      ]

      // ✅ Group real transactions by month
      const monthlySpending: Record<string, number> = {}

      transactions.forEach((t) => {
        const date = new Date(t.date)
        if (isNaN(date.getTime())) return

        const monthKey = date.toLocaleString("default", { month: "short" })
        monthlySpending[monthKey] = (monthlySpending[monthKey] || 0) + t.amount
      })

      // ✅ Only include months that have real data
      const activeMonths = months.filter(m => monthlySpending[m] > 0)

      let cumSaved = 0
      let cumTarget = 0

      const result: SavingTrend[] = activeMonths.map((month) => {
        const spent = monthlySpending[month] || 0
        cumSaved += spent
        cumTarget += spent + 5000

        return {
          month,
          saved: cumSaved,
          target: cumTarget,
          monthlySpent: spent
        }
      })

      if (result.length === 1) {
  result.unshift({
    month: 'Start',
    saved: 0,
    target: 0,
    monthlySpent: 0
  })
}

setData(result)
    } catch (err) {
      console.error('Error building savings data:', err)
      setError('Failed to build savings data.')
      setData([])
    } finally {
      setLoading(false)
    }
  }, [transactions])

  return { data, loading, error }
}