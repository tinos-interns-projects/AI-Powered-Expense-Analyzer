import { useState, useEffect } from 'react'
import { 
  LayoutDashboard, 
  PlusCircle, 
  PieChart, 
  Sparkles, 
  Settings, 
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'
import Dashboard from './pages/Dashboard'
import AddExpense from './pages/AddExpense'
import Reports from './pages/Reports'
import Insights from './pages/Insights'
import SettingsPage from './pages/Settings'
import Login from './pages/Login'
import Sidebar from './components/Sidebar'
import Layout from './components/Layout'
import { initialTransactions, Transaction, aiInsights } from './data'
import { fetchExpenses, fetchInsights } from './services/api';

export interface Tab {
  id: string;
  label: string;
  icon: LucideIcon;
}

export interface UserProfile {
  email: string
  name: string;
  avatar: string;
  monthlyBudget: number;
  region: string;
  currency: string;
  id?: number;
}

function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard')
  const [isSidebarOpen, setSidebarOpen] = useState<boolean>(false)

  // ✅ FIX: Check for valid session on load, but don't auto-login without token
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    // Only auto-login if there's a valid token AND session email
    const token = localStorage.getItem('token')
    const sessionEmail = localStorage.getItem('sessionEmail')
    return !!(token && sessionEmail)
  })
  
  const [sessionEmail, setSessionEmail] = useState<string | null>(() => {
    return localStorage.getItem('sessionEmail')
  })
  
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('finbot-transactions')
    return saved ? JSON.parse(saved) : initialTransactions
  })

  const [displayTransactions, setDisplayTransactions] = useState<Transaction[]>([])
  const [displayInsights, setDisplayInsights] = useState<any[]>([])

  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const email = localStorage.getItem('sessionEmail')
    
    if (email) {
      const savedProfile = localStorage.getItem(`profile_${email}`)
      if (savedProfile) return JSON.parse(savedProfile)
      
      return {
        name: email.split('@')[0],
        avatar: '',
        monthlyBudget: 50000,
        region: 'India',
        currency: 'INR',
        email: email
      }
    }
    
    return {
      name: 'Guest User',
      avatar: '',
      monthlyBudget: 50000,
      region: 'India',
      currency: 'INR',
      email: ''
    }
  })

  // ✅ Reload profile when sessionEmail changes
  useEffect(() => {
    if (sessionEmail) {
      const savedProfile = localStorage.getItem(`profile_${sessionEmail}`)
      if (savedProfile) {
        setUserProfile(JSON.parse(savedProfile))
      }
    }
  }, [sessionEmail])

  const loadData = async () => {
    try {
      const expenses = await fetchExpenses()

      const mapped = expenses.map((e: any) => {
        const merchantName = e.title || e.category || "Unknown"

        return {
          id: e.id,
          amount: e.amount,
          category: (e.category || 'other').toLowerCase(),
          merchant: merchantName,
          note: e.type || "Expense",
          date: e.date
        }
      })

      setDisplayTransactions(mapped)

      try {
        const insightsRes = await fetchInsights()
        const parsedInsights = insightsRes?.insights || insightsRes || []
        setDisplayInsights(parsedInsights)

      } catch (err) {
        console.error("Insights error:", err)

        if (mapped.length > 0) {
          const total = mapped.reduce((sum: any, t: { amount: any }) => sum + t.amount, 0)

          setDisplayInsights([
            {
              id: 1,
              type: "saving",
              title: "Spending Overview",
              description: `You spent ₹${total} recently. Consider reducing high categories.`,
              impact: "Medium"
            }
          ])
        }
      }

    } catch (error) {
      console.error("API Error:", error)
      setDisplayTransactions(transactions)
      setDisplayInsights(aiInsights)
    }
  }

  useEffect(() => {
    if (isLoggedIn) {
      loadData()
    }
  }, [isLoggedIn])

  // ✅ Save login state to localStorage when user logs in
  useEffect(() => {
    if (isLoggedIn && sessionEmail) {
      localStorage.setItem('isLoggedIn', 'true')
      localStorage.setItem('sessionEmail', sessionEmail)
    } else if (!isLoggedIn) {
      localStorage.removeItem('isLoggedIn')
      localStorage.removeItem('sessionEmail')
      localStorage.removeItem('token')
    }
  }, [isLoggedIn, sessionEmail])

  useEffect(() => {
    localStorage.setItem('finbot-transactions', JSON.stringify(transactions))
  }, [transactions])

  // ✅ Save profile when changes
  useEffect(() => {
    if (sessionEmail && isLoggedIn) {
      localStorage.setItem(`profile_${sessionEmail}`, JSON.stringify(userProfile))
    }
  }, [userProfile, sessionEmail, isLoggedIn])
  
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '')
      if (hash && tabs.some(t => t.id === hash)) {
        setActiveTab(hash)
      }
    }
    
    handleHashChange()
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  const handleLogin = (email: string) => {
    setSessionEmail(email)
    setIsLoggedIn(true)

    const savedProfile = localStorage.getItem(`profile_${email}`)

    if (savedProfile) {
      setUserProfile(JSON.parse(savedProfile))
    } else {
      setUserProfile({
        name: email.split('@')[0],
        avatar: '',
        monthlyBudget: 50000,
        region: 'India',
        currency: 'INR',
        email: email
      })
    }
  }

  const handleLogout = () => {
    setIsLoggedIn(false)
    setSessionEmail(null)
    setActiveTab('dashboard')
    // Clear all auth data
    localStorage.removeItem('isLoggedIn')
    localStorage.removeItem('sessionEmail')
    localStorage.removeItem('token')
  }

  const addTransaction = async (newTx: Omit<Transaction, 'id'>) => {
    try {
      await loadData()
    } catch {
      const tx: Transaction = {
        ...newTx,
        id: Math.max(0, ...transactions.map(t => t.id)) + 1
      }
      setTransactions(prev => [tx, ...prev])
      setDisplayTransactions(prev => [tx, ...prev])
    }
  }

  const tabs: Tab[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'add', label: 'Add Expense', icon: PlusCircle },
    { id: 'reports', label: 'Reports', icon: PieChart },
    { id: 'insights', label: 'AI Insights', icon: Sparkles },
    { id: 'settings', label: 'Settings', icon: Settings },
  ]

  const deleteTransaction = async (id: number) => {
    try {
      await fetch(`${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'}/expenses/${id}/`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`
        }
      })

      await loadData()
    } catch (error) {
      console.error(error)
    }
  }

  const [isSigningUp, setIsSigningUp] = useState<boolean>(false)

  // ✅ Show login page if not logged in
  if (!isLoggedIn) {
    return isSigningUp 
      ? <Login onLogin={handleLogin} onToggleSignup={() => setIsSigningUp(false)} isSignupMode={true} />
      : <Login onLogin={handleLogin} onToggleSignup={() => setIsSigningUp(true)} isSignupMode={false} />
  }

  const sidebar = (
    <Sidebar 
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      isSidebarOpen={isSidebarOpen}
      setSidebarOpen={setSidebarOpen}
      userProfile={userProfile}
      tabs={tabs}
    />
  )

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard transactions={displayTransactions} userProfile={userProfile} />
      case 'add': return <AddExpense onAddTransaction={addTransaction} />
      case 'reports': return <Reports transactions={displayTransactions} onDeleteTransaction={deleteTransaction} />
      case 'insights': return <Insights transactions={displayTransactions} insights={displayInsights} userProfile={userProfile} />
      case 'settings': return <SettingsPage userProfile={userProfile} setUserProfile={setUserProfile} onLogout={handleLogout} />
      default: return <Dashboard transactions={displayTransactions} userProfile={userProfile} />
    }
  }

  return (
    <Layout sidebar={sidebar} onOpenSidebar={() => setSidebarOpen(true)}>
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
        >
          {renderContent()}
        </motion.div>
      </AnimatePresence>
    </Layout>
  )
}

export default App