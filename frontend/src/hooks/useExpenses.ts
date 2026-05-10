import { useEffect, useState } from "react"
import { fetchExpenses } from "../services/api"
import { Transaction } from "../data"

export const useExpenses = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)

  const loadExpenses = async () => {
    try {
      const data = await fetchExpenses()

      // ✅ FIX: ensure it's always an array
      setTransactions(Array.isArray(data) ? data : [])

    } catch (err) {
      console.error(err)
      setTransactions([]) // fallback
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadExpenses()

    // 🔁 Auto refresh every 5 sec
    const interval = setInterval(loadExpenses, 5000)
    return () => clearInterval(interval)
  }, [])

  return { transactions, loading, refresh: loadExpenses }
}