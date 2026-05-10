import {
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  Target,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar} from 'recharts'
import { categories, Transaction, Category } from '../data'
import { useSavingsData } from '../hooks/useSavingsData'
import { formatINR } from '../utils/format'
import { UserProfile } from '../App'
 
interface DashboardProps {
  transactions: Transaction[]
  userProfile: UserProfile
}
 
interface StatCardProps {
  title: string
  amount: number
  trend: number
  trendLabel: string
  icon: LucideIcon
  color: string
}
 
const Dashboard: React.FC<DashboardProps> = ({ transactions, userProfile }) => {
  // ✅ Pass real transactions to hook
  const { data: savingsData } = useSavingsData(transactions)
 
  const totalExpenses = transactions.reduce(
    (acc: number, curr: Transaction) => acc + curr.amount, 0
  )
  const monthlyBudget = userProfile.monthlyBudget
  const savings = Math.max(0, monthlyBudget - totalExpenses)
 
  // ✅ Calculate real trend: compare this month vs last month
  const now = new Date()
  const thisMonth = now.getMonth()
  const lastMonth = thisMonth === 0 ? 11 : thisMonth - 1
 
  const thisMonthTotal = transactions
    .filter(t => new Date(t.date).getMonth() === thisMonth)
    .reduce((acc, t) => acc + t.amount, 0)
 
  const lastMonthTotal = transactions
    .filter(t => new Date(t.date).getMonth() === lastMonth)
    .reduce((acc, t) => acc + t.amount, 0)
 
  const expenseTrend = lastMonthTotal === 0
    ? 0
    : Math.round(((thisMonthTotal - lastMonthTotal) / lastMonthTotal) * 100)
 
  const savingsTrend = monthlyBudget === 0
    ? 0
    : Math.round((savings / monthlyBudget) * 100)
 
  // ✅ Build category data from real transactions
  const sortedCategories = categories
    .map((cat: Category) => ({
      name: cat.name,
      value: transactions
        .filter((t: Transaction) => t.category === cat.id)
        .reduce((acc: number, curr: Transaction) => acc + curr.amount, 0),
      color: cat.color
    }))
    .filter(c => c.value > 0)
    .sort((a, b) => b.value - a.value)
 
  const categoryData = sortedCategories.length > 5
    ? [
        ...sortedCategories.slice(0, 4),
        {
          name: 'Others',
          value: sortedCategories.slice(4).reduce((acc, curr) => acc + curr.value, 0),
          color: '#94a3b8'
        }
      ]
    : sortedCategories
 
  // ✅ Monthly bar chart: real spending per month
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]
  const monthlyBarData = months.map(month => {
    const spent = transactions
      .filter(t => {
        const d = new Date(t.date)
        return d.toLocaleString("default", { month: "short" }) === month
      })
      .reduce((acc, t) => acc + t.amount, 0)
    return { month, spent }
  }).filter(m => m.spent > 0)
 
  // ✅ Custom Tooltip for Savings Graph
  const SavingsTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div style={{
          background: 'white',
          borderRadius: '1rem',
          padding: '12px 16px',
          boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
          border: 'none'
        }}>
          <p style={{ fontWeight: 700, marginBottom: 4 }}>{label}</p>
          <p style={{ color: '#00623d', fontSize: 13 }}>
            saved : {formatINR(payload[0]?.value || 0)}
          </p>
          <p style={{ color: '#05b141', fontSize: 13 }}>
            target : {formatINR(payload[1]?.value || 0)}
          </p>
          {payload[0]?.payload?.monthlySpent > 0 && (
            <p style={{ color: '#94a3b8', fontSize: 11, marginTop: 4 }}>
              this month: {formatINR(payload[0].payload.monthlySpent)}
            </p>
          )}
        </div>
      )
    }
    return null
  }
 
  const StatCard: React.FC<StatCardProps> = ({
    title, amount, trend, trendLabel, icon: Icon, color
  }) => (
    <div className="card-botanical hover:border-primary/30 group">
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-2xl ${color} bg-opacity-10`}>
          <Icon size={24} className="text-current" />
        </div>
        <div className={`flex items-center gap-1 text-sm font-semibold ${
          trend > 0 ? 'text-green-600' : trend < 0 ? 'text-red-600' : 'text-gray-400'
        }`}>
          {trend > 0
            ? <ArrowUpRight size={16} />
            : trend < 0
            ? <ArrowDownRight size={16} />
            : null}
          {trend !== 0 ? `${Math.abs(trend)}%` : trendLabel}
        </div>
      </div>
      <h3 className="text-on-surface-variant text-sm font-medium mb-1">{title}</h3>
      <p className="text-2xl font-bold tracking-tight text-left">{formatINR(amount)}</p>
    </div>
  )
 
  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-2">
          <TrendingUp size={48} />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-on-surface">Welcome to FinBot</h2>
          <p className="text-on-surface-variant max-w-md mx-auto mt-2">
            Your financial garden is ready for planting. Add your first expense to start tracking your growth.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-lg mt-8">
          <div className="p-6 rounded-2xl bg-white border border-mint-100 shadow-sm text-left">
            <div className="w-10 h-10 rounded-xl bg-secondary/20 text-primary flex items-center justify-center mb-4">
              <Wallet size={20} />
            </div>
            <h4 className="font-bold mb-1">Track Spending</h4>
            <p className="text-xs text-on-surface-variant">Log your daily expenses to see where your money goes.</p>
          </div>
          <div className="p-6 rounded-2xl bg-white border border-mint-100 shadow-sm text-left">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-green-600 flex items-center justify-center mb-4">
              <Target size={20} />
            </div>
            <h4 className="font-bold mb-1">Set Goals</h4>
            <p className="text-xs text-on-surface-variant">Monitor your savings and stay within your monthly budget.</p>
          </div>
        </div>
      </div>
    )
  }
 
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 text-left">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 w-full">
          <div className="text-left">
            <h2 className="text-3xl font-bold text-on-surface">Financial Overview</h2>
            <p className="text-on-surface-variant">Your wealth is growing like a healthy garden.</p>
          </div>
          <div className="flex items-center gap-3 p-2 pr-6 rounded-full bg-surface border border-mint-100 shadow-sm self-start md:self-center">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white font-bold overflow-hidden border-2 border-white shadow-sm">
              {userProfile.avatar ? (
                <img src={userProfile.avatar} alt={userProfile.name} className="w-full h-full object-cover" />
              ) : (
                userProfile.name[0].toUpperCase()
              )}
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-bold text-on-surface">{userProfile.name}</p>
              <div className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                <p className="text-[10px] text-on-surface-variant font-bold uppercase tracking-wider">Active Now</p>
              </div>
            </div>
          </div>
        </div>
      </header>
 
      {/* ✅ Stats Grid — real trends */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          title="Total Expenses"
          amount={totalExpenses}
          trend={expenseTrend}
          trendLabel="No prev data"
          icon={Wallet}
          color="bg-primary text-primary"
        />
        <StatCard
          title="Monthly Savings"
          amount={savings}
          trend={savingsTrend}
          trendLabel="of budget"
          icon={TrendingUp}
          color="bg-secondary text-primary"
        />
        <StatCard
          title="Budget Goal"
          amount={monthlyBudget}
          trend={0}
          trendLabel="Fixed"
          icon={Target}
          color="bg-emerald-50 text-green-600"
        />
      </div>
 
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-left">
 
        {/* ✅ Savings Growth — real cumulative data */}
        <div className="lg:col-span-2 card-botanical min-h-[400px]">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold">Savings Growth</h3>
              <p className="text-xs text-on-surface-variant mt-1">
                Cumulative spending vs target — based on your real transactions
              </p>
            </div>
            <div className="flex gap-3">
              <span className="flex items-center gap-1 text-xs text-on-surface-variant">
                <div className="w-3 h-3 rounded-full bg-primary" /> Saved
              </span>
              <span className="flex items-center gap-1 text-xs text-on-surface-variant">
                <div className="w-3 h-3 rounded-full bg-emerald-300" /> Target
              </span>
            </div>
          </div>
 
          {savingsData.length === 0 ? (
            <div className="flex items-center justify-center h-[300px] text-on-surface-variant text-sm">
              No transaction data available for graph
            </div>
          ) : (
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={savingsData}>
                  <defs>
                    <linearGradient id="colorSaved" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00623d" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#00623d" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#40493d', fontSize: 12 }}
                    dy={10}
                  />
                  <YAxis
                    hide={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#94a3b8', fontSize: 10 }}
                    tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
                  />
                  <Tooltip content={<SavingsTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="saved"
                    stroke="#00623d"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorSaved)"
                    dot={{ fill: '#00623d', r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="target"
                    stroke="#05b141"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    fill="transparent"
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
 
        {/* ✅ Spending by Category — real data */}
        <div className="card-botanical">
          <h3 className="text-lg font-bold mb-6">Spending by Category</h3>
          <div className="h-[220px] w-full relative">
            <ResponsiveContainer width="99%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  innerRadius={70}
                  outerRadius={90}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {categoryData.map((_entry, index: number) => (
                    <Cell key={`cell-${index}`} fill={categoryData[index]?.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: any) => formatINR(Number(value))} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-center">
                <span className="text-xs text-on-surface-variant block uppercase font-bold tracking-widest">Total</span>
                <span className="text-lg font-bold text-on-surface">{formatINR(totalExpenses)}</span>
              </div>
            </div>
          </div>
          <div className="mt-4 space-y-2">
            {categoryData.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                  <span className="text-on-surface-variant truncate max-w-[100px]">{item.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-on-surface-variant">
                    {totalExpenses > 0 ? Math.round((item.value / totalExpenses) * 100) : 0}%
                  </span>
                  <span className="font-semibold">{formatINR(item.value)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
 
      {/* ✅ NEW: Monthly Spending Bar Chart */}
      {monthlyBarData.length > 1 && (
        <div className="card-botanical">
          <div className="mb-6">
            <h3 className="text-lg font-bold">Monthly Spending Breakdown</h3>
            <p className="text-xs text-on-surface-variant mt-1">
              Actual spending per month from your transactions
            </p>
          </div>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyBarData} barSize={32}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#40493d', fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 10 }}
                  tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  formatter={(value: any) => [formatINR(Number(value)), 'Spent']}
                  contentStyle={{
                    borderRadius: '1rem',
                    border: 'none',
                    boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'
                  }}
                />
                <Bar dataKey="spent" fill="#00623d" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  )
}
 
export default Dashboard