import {
  Sparkles,
  Target,
  AlertTriangle,
  TrendingDown,
  Wallet,
  BarChart3,
  PiggyBank,
  AlertCircle,
  CheckCircle,
  Flame,
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Transaction, AIInsight } from '../data'
import { formatINR } from '../utils/format'
import React, { useState, useEffect, useRef } from 'react'
import * as api from '../services/api'
import { UserProfile } from '../App'

interface InsightsProps {
  transactions: Transaction[]
  insights: AIInsight[]
  userProfile: UserProfile
}

const Insights: React.FC<InsightsProps> = ({ transactions, userProfile }) => {
  const [insights, setInsights] = useState<AIInsight[]>([])
  const hasInitialized = useRef(false)

  const totalExpenses = transactions
    .filter(t => String(t?.note || '').toLowerCase() !== 'income')
    .reduce((acc, t) => acc + (parseFloat(String(t?.amount)) || 0), 0)

  const budget = userProfile?.monthlyBudget || 50000
  const isOverBudget = totalExpenses > budget
  const overBudgetAmount = isOverBudget ? totalExpenses - budget : 0
  const potentialSavings = isOverBudget ? 0 : budget - totalExpenses
  const budgetUsagePercentage = Math.min(100, Math.round((totalExpenses / budget) * 100))

  // Determine budget status
  const getBudgetStatus = () => {
    if (isOverBudget) return 'critical'
    if (budgetUsagePercentage >= 90) return 'warning'
    if (budgetUsagePercentage >= 75) return 'caution'
    return 'healthy'
  }

  const budgetStatus = getBudgetStatus()

  // Get colors based on budget status
  const getStatusColors = () => {
    switch (budgetStatus) {
      case 'critical':
        return {
          bg: 'bg-gradient-to-br from-red-500 via-red-600 to-red-700',
          cardBg: 'bg-red-50',
          cardBorder: 'border-red-200',
          iconBg: 'bg-red-100',
          iconColor: 'text-red-600',
          textColor: 'text-red-800',
          buttonBg: 'bg-red-600',
          buttonHover: 'hover:bg-red-700',
          alertIcon: <Flame size={20} />,
          statusText: 'Critical: Budget Exceeded',
          statusIcon: <AlertTriangle size={18} />
        }
      case 'warning':
        return {
          bg: 'bg-gradient-to-br from-orange-500 via-orange-600 to-orange-700',
          cardBg: 'bg-orange-50',
          cardBorder: 'border-orange-200',
          iconBg: 'bg-orange-100',
          iconColor: 'text-orange-600',
          textColor: 'text-orange-800',
          buttonBg: 'bg-orange-600',
          buttonHover: 'hover:bg-orange-700',
          alertIcon: <AlertCircle size={20} />,
          statusText: 'Warning: Budget Almost Reached',
          statusIcon: <AlertCircle size={18} />
        }
      case 'caution':
        return {
          bg: 'bg-gradient-to-br from-yellow-500 via-yellow-600 to-yellow-700',
          cardBg: 'bg-yellow-50',
          cardBorder: 'border-yellow-200',
          iconBg: 'bg-yellow-100',
          iconColor: 'text-yellow-600',
          textColor: 'text-yellow-800',
          buttonBg: 'bg-yellow-600',
          buttonHover: 'hover:bg-yellow-700',
          alertIcon: <AlertCircle size={20} />,
          statusText: 'Caution: 75%+ Budget Used',
          statusIcon: <AlertCircle size={18} />
        }
      default:
        return {
          bg: 'bg-gradient-to-br from-primary via-primary-variant to-primary-container',
          cardBg: 'bg-white',
          cardBorder: 'border-mint-100',
          iconBg: 'bg-primary/10',
          iconColor: 'text-primary',
          textColor: 'text-gray-800',
          buttonBg: 'bg-primary',
          buttonHover: 'hover:bg-primary/90',
          alertIcon: <CheckCircle size={20} />,
          statusText: 'On Track',
          statusIcon: <CheckCircle size={18} />
        }
    }
  }

  const statusColors = getStatusColors()

  useEffect(() => {
    if (hasInitialized.current) return
    hasInitialized.current = true

    const getInsightsData = async () => {
      try {
        const activeTransactions = transactions ?? []
        let backendInsights: any[] = []

        try {
          const res = await api.fetchInsights()
          if (Array.isArray(res) && res.length > 0) backendInsights = res
          else if (res?.insights && Array.isArray(res.insights)) backendInsights = res.insights
        } catch (err) {
          console.warn('Backend insights unavailable.')
        }

        if (backendInsights.length > 0) {
          const mapped: AIInsight[] = backendInsights.map((item: any) => ({
            id: String(item.id || Math.random()),
            title: item.title || 'Insight',
            description: item.description || '',
            type: item.type === 'alert' || item.type === 'saving' || item.type === 'praise' 
              ? item.type 
              : 'saving', // ✅ Fix: Ensure type is one of the allowed values
            impact: item.impact_display || item.saving || '',
            actionPlan: item.action_plan || null,
            detailedPlan: null,
            confidence: null
          }))
          setInsights(mapped)
          return
        }

        const localInsights: AIInsight[] = []

        if (activeTransactions.length === 0) {
          localInsights.push({
            id: 'empty-state',
            title: 'Unlock Your Insights',
            description: 'Add your first transaction to unlock deep-dive savings analysis.',
            type: 'praise', // ✅ Valid type
            impact: 'Ready',
            actionSteps: null,
            detailedPlan: null,
            confidence: null,
            actionPlan: null
          })
        } else {
          const totalIncome = activeTransactions
            .filter(t => String(t?.note || '').toLowerCase() === 'income')
            .reduce((acc, t) => acc + (parseFloat(String(t?.amount)) || 0), 0)

          const totalExp = activeTransactions
            .filter(t => String(t?.note || '').toLowerCase() !== 'income')
            .reduce((acc, t) => acc + (parseFloat(String(t?.amount)) || 0), 0)

          const savings = totalIncome > 0 ? totalIncome - totalExp : budget - totalExp
          const isOver = savings < 0

          // 1. Savings with dynamic messaging based on budget status
          let savingsTitle = ''
          let savingsDescription = ''
          let savingsType: 'alert' | 'saving' | 'praise' = 'saving' // ✅ Explicitly typed

          if (isOver) {
            savingsTitle = '🚨 Budget Crisis: Immediate Action Required'
            savingsDescription = `CRITICAL: You have exceeded your budget by ${formatINR(Math.abs(savings))} (${budgetUsagePercentage}% used). Stop all non-essential spending immediately!`
            savingsType = 'alert'
          } else if (budgetUsagePercentage >= 90) {
            savingsTitle = '⚠️ Budget Alert: Very Limited Funds Left'
            savingsDescription = `Warning: Only ${formatINR(savings)} remaining (${budgetUsagePercentage}% used). Be extremely cautious with remaining expenses.`
            savingsType = 'alert'
          } else if (budgetUsagePercentage >= 75) {
            savingsTitle = '⚠️ Budget Caution: Approaching Limit'
            savingsDescription = `Caution: ${budgetUsagePercentage}% of budget used. ${formatINR(savings)} remaining. Consider reducing discretionary spending.`
            savingsType = 'alert'
          } else {
            savingsTitle = '✅ Savings Opportunity Found'
            savingsDescription = `Great news! You have saved ${formatINR(savings)} this month (${budgetUsagePercentage}% used). Keep this excellent momentum going!`
            savingsType = 'praise'
          }

          localInsights.push({
            id: 'local-savings',
            title: savingsTitle,
            description: savingsDescription,
            type: savingsType, // ✅ Now properly typed
            impact: isOver ? `-${formatINR(Math.abs(savings))}` : formatINR(savings),
            actionSteps: null,
            detailedPlan: null,
            confidence: null,
            actionPlan: null
          })

          // 2. Top Category Analysis
          const categoryTotals: Record<string, number> = {}
          activeTransactions
            .filter(t => String(t?.note || '').toLowerCase() !== 'income')
            .forEach(t => {
              if (t?.category)
                categoryTotals[t.category] = (categoryTotals[t.category] || 0) + (parseFloat(String(t.amount)) || 0)
            })

          const sortedCategories = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])
          const topCategory = sortedCategories[0]

          if (topCategory) {
            const [topName, topAmount] = topCategory
            const percentage = totalExp > 0 ? Math.round((topAmount / totalExp) * 100) : 0
            localInsights.push({
              id: `category-${topName}`,
              title: `${topName.charAt(0).toUpperCase() + topName.slice(1)} Dominates`,
              description: `You spent ${formatINR(topAmount)} on ${topName} — ${percentage}% of total expenses. ${percentage > 50 ? 'This is significantly impacting your budget!' : ''}`,
              type: percentage > 40 ? 'alert' : 'saving', // ✅ Valid type
              impact: formatINR(topAmount),
              actionSteps: null,
              detailedPlan: null,
              confidence: null,
              actionPlan: null
            })
          }

          // 3. Avg Transaction Insight
          const avgTransaction = activeTransactions.length > 0
            ? Math.round(totalExp / activeTransactions.length) : 0

          if (avgTransaction > 0) {
            localInsights.push({
              id: 'avg-transaction',
              title: 'Spending Pattern Analysis',
              description: `Your average transaction is ${formatINR(avgTransaction)}. Reducing by 20% could save ${formatINR(Math.round(avgTransaction * 0.2 * activeTransactions.length))} this month.`,
              type: 'saving', // ✅ Valid type
              impact: formatINR(Math.round(avgTransaction * 0.2 * activeTransactions.length)),
              actionSteps: null,
              detailedPlan: null,
              confidence: null,
              actionPlan: null
            })
          }

          // 4. Recurring Cost Alert
          const merchantCount: Record<string, number> = {}
          activeTransactions.forEach(t => {
            if (t?.merchant) merchantCount[t.merchant] = (merchantCount[t.merchant] || 0) + 1
          })
          const recurring = Object.entries(merchantCount).filter(([, c]) => c >= 2)
          if (recurring.length > 0) {
            localInsights.push({
              id: 'recurring-costs',
              title: 'Recurring Payments Detected',
              description: `${recurring.length} merchant(s) charged more than once: ${recurring.map(([n]) => n).join(', ')}. Review these for unused subscriptions.`,
              type: 'alert', // ✅ Valid type
              impact: 'Review Now',
              actionSteps: null,
              detailedPlan: null,
              confidence: null,
              actionPlan: null
            })
          }
        }

        setInsights(localInsights.slice(0, 6))
      } catch (error) {
        console.error('Error in insights generation:', error)
      }
    }

    getInsightsData()
  }, [transactions, budget, budgetUsagePercentage])

  const getCombinedActionPlan = () => {
    if (insights.length === 0) return null

    const allSteps: string[] = []

    insights.forEach((insight) => {
      if (insight.actionPlan) {
        const plan = insight.actionPlan
        const steps = [
          plan.immediate_action?.step,
          plan.behavioral_change?.step,
          plan.financial_target?.step
        ].filter(Boolean)
        steps.forEach((step) => {
          if (!allSteps.includes(step)) allSteps.push(step)
        })
      }
    })

    if (allSteps.length === 0) return null

    // Dynamic impact message based on budget status
    let impactMessage = insights[0]?.actionPlan?.expected_outcome?.saving_display || 'Save more this month'
    if (budgetStatus === 'critical') {
      impactMessage = `🚨 URGENT: Recover ${formatINR(overBudgetAmount)} and stabilize finances`
    } else if (budgetStatus === 'warning') {
      impactMessage = `⚠️ Prevent overspending and save ${formatINR(potentialSavings)}`
    } else if (budgetStatus === 'caution') {
      impactMessage = `⚡ Stay on track and save ${formatINR(potentialSavings)}`
    }

    return {
      steps: allSteps.slice(0, 5),
      impact: impactMessage,
      timeline: insights[0]?.actionPlan?.expected_outcome?.timeframe || '30 days'
    }
  }

  const combinedPlan = getCombinedActionPlan()

  const milestones = [
    { label: 'First Transaction', sublabel: 'You started tracking', achieved: transactions.length > 0, color: 'bg-green-100 text-green-700', icon: '📥' },
    { label: 'Budget Set', sublabel: `Goal: ${formatINR(budget)}/mo`, achieved: budget > 0, color: 'bg-blue-100 text-blue-700', icon: '🎯' },
    { 
      label: 'Within Budget', 
      sublabel: isOverBudget 
        ? `⚠️ Over by ${formatINR(overBudgetAmount)}` 
        : budgetUsagePercentage >= 90 
          ? `⚠️ Only ${formatINR(potentialSavings)} left` 
          : 'Achieved this month!', 
      achieved: !isOverBudget && transactions.length > 0,
      color: isOverBudget 
        ? 'bg-red-100 text-red-700' 
        : budgetUsagePercentage >= 90 
          ? 'bg-orange-100 text-orange-700'
          : 'bg-emerald-100 text-emerald-700', 
      icon: isOverBudget ? '⚠️' : '✅' 
    },
    { 
      label: 'Savings Detected', 
      sublabel: potentialSavings > 0 
        ? `${formatINR(potentialSavings)} available` 
        : isOverBudget 
          ? `Over by ${formatINR(overBudgetAmount)}` 
          : 'Add income to track', 
      achieved: potentialSavings > 0,
      color: isOverBudget 
        ? 'bg-red-100 text-red-700' 
        : potentialSavings > 0 
          ? 'bg-amber-100 text-amber-700' 
          : 'bg-gray-100 text-gray-400',
      icon: isOverBudget ? '🔥' : '💰' 
    },
    { label: 'Insight Generated', sublabel: insights.length > 0 ? `${insights.length} insight(s) ready` : 'No insights yet', achieved: insights.length > 0, color: 'bg-purple-100 text-purple-700', icon: '🤖' }
  ]

  // Get insight card styling based on insight type and budget status
  const getInsightCardStyle = (insightType: string) => {
    if (insightType === 'alert') {
      if (budgetStatus === 'critical') return 'border-red-200 bg-red-50/30'
      if (budgetStatus === 'warning') return 'border-orange-200 bg-orange-50/30'
      if (budgetStatus === 'caution') return 'border-yellow-200 bg-yellow-50/30'
    }
    return 'border-mint-100 bg-white'
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 text-left pb-10">

      {/* Header Banner - Dynamic based on budget status */}
      <motion.header
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`${statusColors.bg} p-8 rounded-2xl text-white shadow-lg overflow-hidden relative group`}
      >
        <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-125 transition-transform duration-1000">
          {budgetStatus === 'critical' ? <Flame size={200} /> : 
           budgetStatus === 'warning' ? <AlertTriangle size={200} /> :
           budgetStatus === 'caution' ? <AlertCircle size={200} /> :
           <Sparkles size={200} />}
        </div>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 relative z-10">
          <div className="space-y-3">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/20 backdrop-blur-md ${
                budgetStatus !== 'healthy' ? 'bg-black/20' : 'bg-white/10'
              }`}
            >
              {statusColors.statusIcon}
              <span className="text-[10px] font-bold uppercase tracking-wider">
                {statusColors.statusText}
              </span>
            </motion.div>
            <h2 className="text-3xl font-bold tracking-tight">
              {budgetStatus === 'critical' ? 'Budget Crisis!' : 
               budgetStatus === 'warning' ? 'Budget Alert!' :
               budgetStatus === 'caution' ? 'Budget Caution' : 
               'Smart Insights'}
              <br />
              <span className={budgetStatus !== 'healthy' ? 'text-yellow-200' : 'text-secondary'}>
                {budgetStatus === 'critical' ? 'Take Immediate Action' : 
                 budgetStatus === 'warning' ? 'Proceed Carefully' :
                 budgetStatus === 'caution' ? 'Monitor Your Spending' :
                 'Optimize Your Finances'}
              </span>
            </h2>
            <p className="text-white/80 text-sm max-w-lg">
              {budgetStatus === 'critical' 
                ? `🚨 CRITICAL: You've exceeded your budget by ${formatINR(overBudgetAmount)} (${budgetUsagePercentage}%). Follow the emergency plan below!`
                : budgetStatus === 'warning'
                ? `⚠️ WARNING: Only ${formatINR(potentialSavings)} left (${budgetUsagePercentage}% used). Be very careful with remaining expenses.`
                : budgetStatus === 'caution'
                ? `⚡ CAUTION: ${budgetUsagePercentage}% of budget used. ${formatINR(potentialSavings)} remaining. Review your spending.`
                : `✅ On track! ${formatINR(potentialSavings)} remaining in your budget.`}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-xl bg-white/10 border border-white/10 backdrop-blur-md space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-wider opacity-60">Budget Status</p>
              <p className="text-xl font-bold">
                {budgetUsagePercentage}% Used
              </p>
            </div>
            <div className={`p-4 rounded-xl shadow-lg ${
              budgetStatus === 'critical' ? 'bg-red-400' :
              budgetStatus === 'warning' ? 'bg-orange-400' :
              budgetStatus === 'caution' ? 'bg-yellow-400 text-gray-900' :
              'bg-secondary text-primary'
            } space-y-1`}>
              <p className="text-[10px] font-bold uppercase tracking-wider opacity-80">
                {budgetStatus === 'critical' ? 'Over Budget By' : 
                 budgetStatus === 'warning' ? '⚠️ Very Limited' :
                 budgetStatus === 'caution' ? 'Remaining' : 'Remaining'}
              </p>
              <p className="text-xl font-bold">
                {budgetStatus === 'critical' 
                  ? formatINR(overBudgetAmount) 
                  : formatINR(potentialSavings)}
              </p>
            </div>
          </div>
        </div>
        <div className="mt-6 h-1.5 w-full bg-white/20 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${budgetUsagePercentage}%` }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
            className={`h-full ${
              budgetStatus === 'critical' ? 'bg-yellow-400' :
              budgetStatus === 'warning' ? 'bg-orange-300' :
              budgetStatus === 'caution' ? 'bg-yellow-300' :
              'bg-secondary'
            }`}
          />
        </div>
      </motion.header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

        {/* Left — Insights + Action Plan */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold uppercase tracking-wider text-gray-700 ml-1">
              {budgetStatus === 'critical' ? '🚨 Critical Alerts' : 
               budgetStatus === 'warning' ? '⚠️ Important Alerts' :
               'Key Insights'}
            </h3>
            {budgetStatus !== 'healthy' && (
              <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${
                budgetStatus === 'critical' ? 'bg-red-100 text-red-700' :
                budgetStatus === 'warning' ? 'bg-orange-100 text-orange-700' :
                'bg-yellow-100 text-yellow-700'
              }`}>
                {budgetUsagePercentage}% Used
              </span>
            )}
          </div>

          {/* Insight Cards with dynamic styling */}
          <div className="space-y-3">
            <AnimatePresence>
              {insights.length === 0 ? (
                <div className="bg-white rounded-2xl border border-mint-100 text-center py-12">
                  <Sparkles size={32} className="mx-auto mb-3 opacity-30" />
                  <p className="text-gray-500 font-medium">Add transactions to get personalized insights</p>
                </div>
              ) : (
                insights.map((insight, idx) => (
                  <motion.div
                    key={insight.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.08 * idx }}
                    className={`rounded-2xl border p-5 shadow-sm ${getInsightCardStyle(insight.type)}`}
                  >
                    <div className="flex items-start gap-4">
                      <div className={`p-3 rounded-xl flex-shrink-0 ${
                        insight.type === 'alert' 
                          ? budgetStatus === 'critical' ? 'bg-red-100 text-red-600'
                          : budgetStatus === 'warning' ? 'bg-orange-100 text-orange-600'
                          : budgetStatus === 'caution' ? 'bg-yellow-100 text-yellow-600'
                          : 'bg-red-50 text-red-600'
                          : insight.type === 'praise' 
                            ? 'bg-green-50 text-green-600'
                            : 'bg-primary/10 text-primary'
                      }`}>
                        {insight.type === 'alert' 
                          ? budgetStatus === 'critical' ? <Flame size={18} /> : <AlertTriangle size={18} />
                          : insight.type === 'praise' 
                            ? <Sparkles size={18} />
                            : <TrendingDown size={18} />}
                      </div>
                      <div className="flex-1 space-y-1 min-w-0">
                        <div className="flex justify-between items-start gap-2">
                          <h4 className={`font-bold ${
                            insight.type === 'alert' && budgetStatus === 'critical' ? 'text-red-800' :
                            insight.type === 'alert' && budgetStatus === 'warning' ? 'text-orange-800' :
                            insight.type === 'alert' && budgetStatus === 'caution' ? 'text-yellow-800' :
                            'text-gray-800'
                          }`}>
                            {insight.title}
                          </h4>
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider whitespace-nowrap flex-shrink-0 ${
                            insight.type === 'alert' 
                              ? budgetStatus === 'critical' ? 'bg-red-100 text-red-700'
                              : budgetStatus === 'warning' ? 'bg-orange-100 text-orange-700'
                              : budgetStatus === 'caution' ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-red-100 text-red-700'
                              : insight.type === 'praise' 
                                ? 'bg-green-100 text-green-700'
                                : 'bg-primary/10 text-primary'
                          }`}>
                            {insight.impact}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 leading-relaxed">
                          {insight.description}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>

          {/* Single Combined Action Plan with dynamic styling */}
          {combinedPlan && (
            <div className={`rounded-2xl border shadow-sm overflow-hidden ${
              budgetStatus === 'critical' ? 'bg-red-50 border-red-200' :
              budgetStatus === 'warning' ? 'bg-orange-50 border-orange-200' :
              budgetStatus === 'caution' ? 'bg-yellow-50 border-yellow-200' :
              'bg-white border-mint-100'
            }`}>
              <div className={`border-b px-6 py-4 flex items-center justify-between ${
                budgetStatus === 'critical' ? 'bg-red-100/50 border-red-200' :
                budgetStatus === 'warning' ? 'bg-orange-100/50 border-orange-200' :
                budgetStatus === 'caution' ? 'bg-yellow-100/50 border-yellow-200' :
                'bg-primary/5 border-primary/10'
              }`}>
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${
                    budgetStatus === 'critical' ? 'bg-red-600 text-white' :
                    budgetStatus === 'warning' ? 'bg-orange-600 text-white' :
                    budgetStatus === 'caution' ? 'bg-yellow-600 text-white' :
                    'bg-primary/10 text-primary'
                  }`}>
                    {budgetStatus === 'critical' ? <Flame size={16} /> : 
                     budgetStatus === 'warning' ? <AlertTriangle size={16} /> :
                     budgetStatus === 'caution' ? <AlertCircle size={16} /> :
                     <Target size={16} />}
                  </div>
                  <div>
                    <p className={`text-xs font-black uppercase tracking-widest ${
                      budgetStatus === 'critical' ? 'text-red-700' :
                      budgetStatus === 'warning' ? 'text-orange-700' :
                      budgetStatus === 'caution' ? 'text-yellow-700' :
                      'text-primary'
                    }`}>
                      {budgetStatus === 'critical' ? '🚨 Emergency Action Plan' :
                       budgetStatus === 'warning' ? '⚠️ Urgent Action Plan' :
                       budgetStatus === 'caution' ? '⚡ Caution Action Plan' :
                       'Your Action Plan'}
                    </p>
                    <p className="text-sm font-bold text-gray-800">
                      Based on {insights.filter(i => i.id !== 'empty-state' && i.actionPlan).length} actionable insight(s)
                    </p>
                  </div>
                </div>
                <span className={`text-[10px] font-bold uppercase tracking-wider ${
                  budgetStatus === 'critical' ? 'text-red-600' :
                  budgetStatus === 'warning' ? 'text-orange-600' :
                  budgetStatus === 'caution' ? 'text-yellow-600' :
                  'text-gray-400'
                }`}>
                  {combinedPlan.timeline}
                </span>
              </div>

              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Steps */}
                <div className="space-y-3">
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">
                    Step-by-Step
                  </p>
                  <div className="space-y-2">
                    {combinedPlan.steps.map((step, i) => (
                      <div
                        key={i}
                        className={`flex items-center gap-3 p-3 rounded-xl border ${
                          budgetStatus === 'critical' ? 'bg-white border-red-100' :
                          budgetStatus === 'warning' ? 'bg-white border-orange-100' :
                          budgetStatus === 'caution' ? 'bg-white border-yellow-100' :
                          'bg-gray-50 border-gray-100'
                        }`}
                      >
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black text-white flex-shrink-0 ${
                          budgetStatus === 'critical' ? 'bg-red-600' :
                          budgetStatus === 'warning' ? 'bg-orange-600' :
                          budgetStatus === 'caution' ? 'bg-yellow-600' :
                          'bg-primary'
                        }`}>
                          {i + 1}
                        </div>
                        <p className="text-xs font-medium text-gray-700">{step}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Impact */}
                <div className="space-y-3">
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">
                    Expected Outcome
                  </p>
                  <div className={`p-5 rounded-xl bg-gradient-to-br border space-y-3 relative overflow-hidden ${
                    budgetStatus === 'critical' ? 'from-red-50 to-white border-red-100' :
                    budgetStatus === 'warning' ? 'from-orange-50 to-white border-orange-100' :
                    budgetStatus === 'caution' ? 'from-yellow-50 to-white border-yellow-100' :
                    'from-mint-50 to-white border-mint-100'
                  }`}>
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest">
                          Potential Impact
                        </p>
                        <p className={`text-lg font-black mt-1 ${
                          budgetStatus === 'critical' ? 'text-red-600' :
                          budgetStatus === 'warning' ? 'text-orange-600' :
                          budgetStatus === 'caution' ? 'text-yellow-700' :
                          'text-primary'
                        }`}>
                          {combinedPlan.impact}
                        </p>
                      </div>
                      <div className={`p-2 rounded-xl ${
                        budgetStatus === 'critical' ? 'bg-red-100' :
                        budgetStatus === 'warning' ? 'bg-orange-100' :
                        budgetStatus === 'caution' ? 'bg-yellow-100' :
                        'bg-primary/10'
                      }`}>
                        <PiggyBank size={20} className={
                          budgetStatus === 'critical' ? 'text-red-600' :
                          budgetStatus === 'warning' ? 'text-orange-600' :
                          budgetStatus === 'caution' ? 'text-yellow-600' :
                          'text-primary'
                        } />
                      </div>
                    </div>
                    <div className="flex items-center gap-2 pt-1 border-t border-gray-100">
                      <div className="w-1 h-1 rounded-full bg-gray-400" />
                      <p className="text-[10px] font-semibold text-gray-400">
                        Timeline: {combinedPlan.timeline}
                      </p>
                    </div>
                    <div className="absolute -right-3 -bottom-3 opacity-5">
                      <BarChart3 size={80} />
                    </div>
                  </div>

                  <div className={`p-3 rounded-xl border ${
                    budgetStatus === 'critical' ? 'bg-red-50 border-red-100' :
                    budgetStatus === 'warning' ? 'bg-orange-50 border-orange-100' :
                    budgetStatus === 'caution' ? 'bg-yellow-50 border-yellow-100' :
                    'bg-amber-50 border-amber-100'
                  }`}>
                    <p className={`text-[10px] font-medium ${
                      budgetStatus === 'critical' ? 'text-red-700' :
                      budgetStatus === 'warning' ? 'text-orange-700' :
                      budgetStatus === 'caution' ? 'text-yellow-700' :
                      'text-amber-700'
                    }`}>
                      {budgetStatus === 'critical' 
                        ? '🔥 Critical: Every expense matters right now! Follow the plan immediately.'
                        : budgetStatus === 'warning'
                        ? '⚠️ Warning: Small cuts today prevent big problems tomorrow.'
                        : budgetStatus === 'caution'
                        ? '⚡ Caution: Review each expense carefully.'
                        : '💡 Pro tip: ' + (combinedPlan.steps[0]?.charAt(0).toLowerCase() + combinedPlan.steps[0]?.slice(1))}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right — Achievements with dynamic styling */}
        <div className="lg:col-span-5 space-y-6">
          <h3 className="text-lg font-bold uppercase tracking-wider text-gray-700 ml-1">
            Achievements
          </h3>

          {/* Budget Health Card - Dynamic */}
          <motion.div
            whileHover={{ y: -2 }}
            className={`rounded-2xl border p-6 space-y-4 ${
              budgetStatus === 'critical' ? 'bg-red-50 border-red-200' :
              budgetStatus === 'warning' ? 'bg-orange-50 border-orange-200' :
              budgetStatus === 'caution' ? 'bg-yellow-50 border-yellow-200' :
              'bg-white border-mint-100'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-gray-800">
                  {Math.max(0, Math.min(100, Math.round(((budget - totalExpenses) / budget) * 100)))}%
                </p>
                <p className="text-xs text-gray-500">Budget Remaining</p>
              </div>
              <div className={`p-3 rounded-xl ${
                budgetStatus === 'critical' ? 'bg-red-100' :
                budgetStatus === 'warning' ? 'bg-orange-100' :
                budgetStatus === 'caution' ? 'bg-yellow-100' :
                'bg-primary/10'
              }`}>
                <Wallet size={24} className={
                  budgetStatus === 'critical' ? 'text-red-600' :
                  budgetStatus === 'warning' ? 'text-orange-600' :
                  budgetStatus === 'caution' ? 'text-yellow-600' :
                  'text-primary'
                } />
              </div>
            </div>
            <div className="space-y-2">
              {[
                { label: 'Spent', value: formatINR(totalExpenses), color: 'text-red-500' },
                { label: 'Budget', value: formatINR(budget), color: 'text-primary' },
                {
                  label: 'Status',
                  value: isOverBudget
                    ? `⚠️ Over by ${formatINR(overBudgetAmount)}`
                    : budgetUsagePercentage >= 90
                      ? `⚠️ Only ${formatINR(potentialSavings)} left`
                      : budgetUsagePercentage >= 75
                        ? `⚡ ${formatINR(potentialSavings)} remaining`
                        : `✅ ${formatINR(potentialSavings)} remaining`,
                  color: isOverBudget ? 'text-red-500' : 
                         budgetUsagePercentage >= 90 ? 'text-orange-500' :
                         budgetUsagePercentage >= 75 ? 'text-yellow-600' :
                         'text-green-600'
                }
              ].map(row => (
                <div key={row.label} className="flex justify-between text-sm">
                  <span className="text-gray-600">{row.label}</span>
                  <span className={`font-bold ${row.color}`}>{row.value}</span>
                </div>
              ))}
            </div>
            <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${budgetUsagePercentage}%` }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
                className={`h-full rounded-full ${
                  budgetStatus === 'critical' ? 'bg-red-500' :
                  budgetStatus === 'warning' ? 'bg-orange-500' :
                  budgetStatus === 'caution' ? 'bg-yellow-500' :
                  'bg-primary'
                }`}
              />
            </div>
            <p className={`text-[10px] text-center font-medium ${
              budgetStatus === 'critical' ? 'text-red-600' :
              budgetStatus === 'warning' ? 'text-orange-600' :
              budgetStatus === 'caution' ? 'text-yellow-600' :
              'text-gray-500'
            }`}>
              {budgetStatus === 'critical' 
                ? `🚨 CRITICAL: You've exceeded your budget by ${formatINR(overBudgetAmount)}!` 
                : budgetStatus === 'warning'
                  ? `⚠️ WARNING: Only ${formatINR(potentialSavings)} left in your budget!`
                  : budgetStatus === 'caution'
                    ? `⚡ CAUTION: ${budgetUsagePercentage}% of budget used. Review your spending.`
                    : `✅ On track! ${formatINR(potentialSavings)} left for the month`}
            </p>
          </motion.div>

          {/* Financial Milestones */}
          <div className="bg-white rounded-2xl border border-mint-100 p-5 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Financial Milestones
            </h4>
            <div className="space-y-2">
              {milestones.map((milestone) => (
                <div
                  key={milestone.label}
                  className={`flex items-center gap-3 p-2 rounded-xl transition-all ${
                    milestone.achieved ? 'bg-gray-50' : 'opacity-50'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm flex-shrink-0 ${
                    milestone.achieved ? milestone.color : 'bg-gray-100 text-gray-400'
                  }`}>
                    {milestone.icon}
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-sm font-semibold text-gray-800">{milestone.label}</p>
                    <p className="text-[10px] text-gray-500">{milestone.sublabel}</p>
                  </div>
                  {milestone.achieved && (
                    <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}

export default Insights