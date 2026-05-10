import { JSX } from "react";

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export interface Transaction {
  description: string | undefined;
  id: number;
  date: string;
  amount: number;
  category: string;
  merchant: string;
  note: string;
}

// ✅ FIXED — actionSteps, detailedPlan, confidence are now optional and nullable
export interface AIInsight {
  actionPlan: any;
  actionSteps?: JSX.Element | null;
  detailedPlan?: JSX.Element | null;
  confidence?: JSX.Element | null;
  id: string;
  title: string;
  description: string;
  type: 'saving' | 'alert' | 'praise';
  impact: string;
}

export interface SavingTrend {
  month: string;
  saved: number;
  target: number;
  monthlySpent?: number;
}

export const categories: Category[] = [
  { id: 'groceries',       name: 'Groceries',        icon: 'ShoppingBasket', color: '#10b981' },
  { id: 'utilities',       name: 'Utilities',         icon: 'Zap',            color: '#3b82f6' },
  { id: 'entertainment',   name: 'Entertainment',     icon: 'Film',           color: '#f59e0b' },
  { id: 'transport',       name: 'Transport',         icon: 'Car',            color: '#6366f1' },
  { id: 'dining',          name: 'Dining Out',        icon: 'Utensils',       color: '#ef4444' },
  { id: 'health',          name: 'Health',            icon: 'HeartPulse',     color: '#ec4899' },
  { id: 'education',       name: 'Education',         icon: 'BookOpen',       color: '#14b8a6' },
  { id: 'shopping',        name: 'Shopping',          icon: 'CreditCard',     color: '#f97316' },
  { id: 'other',           name: 'Other',             icon: 'MoreHorizontal', color: '#6b7280' },
  { id: 'investment',      name: 'Investment',        icon: 'TrendingUp',     color: '#3b82f6' },
  { id: 'subscription',    name: 'Subscription',      icon: 'Repeat',         color: '#8b5cf6' },
  { id: 'gift',            name: 'Gift',              icon: 'Gift',           color: '#ec4899' },
  { id: 'travel',          name: 'Travel',            icon: 'Plane',          color: '#f59e0b' },
  { id: 'personal-care',   name: 'Personal Care',     icon: 'Smile',          color: '#10b981' },
  { id: 'charity',         name: 'Charity',           icon: 'Heart',          color: '#ef4444' },
  { id: 'taxes',           name: 'Taxes',             icon: 'FileText',       color: '#3b82f6' },
  { id: 'loan',            name: 'Loan',              icon: 'CreditCard',     color: '#14b8a6' },
  { id: 'gift-card',       name: 'Gift Card',         icon: 'GiftCard',       color: '#f97316' },
  { id: 'pet-care',        name: 'Pet Care',          icon: 'Dog',            color: '#8b5cf6' },
  { id: 'home-improvement',name: 'Home Improvement',  icon: 'Home',           color: '#ec4899' },
  { id: 'fitness',         name: 'Fitness',           icon: 'Activity',       color: '#10b981' },
  { id: 'baby-care',       name: 'Baby Care',         icon: 'Baby',           color: '#f59e0b' },
  { id: 'electronics',     name: 'Electronics',       icon: 'Cpu',            color: '#3b82f6' },
  { id: 'misc',            name: 'Miscellaneous',     icon: 'MoreHorizontal', color: '#6b7280' },
  { id: 'freelance',       name: 'Freelance',         icon: 'Briefcase',      color: '#14b8a6' },
  { id: 'dividends',       name: 'Dividends',         icon: 'TrendingUp',     color: '#8b5cf6' },
  { id: 'royalties',       name: 'Royalties',         icon: 'Music',          color: '#ec4899' },
  { id: 'capital-gains',   name: 'Capital Gains',     icon: 'BarChart',       color: '#10b981' },
  { id: 'investment-loss', name: 'Investment Loss',   icon: 'TrendingDown',   color: '#ef4444' },
  { id: 'loan-payment',    name: 'Loan Payment',      icon: 'CreditCard',     color: '#f59e0b' },
  { id: 'tax-refund',      name: 'Tax Refund',        icon: 'FileText',       color: '#14b8a6' },
]

export const initialTransactions: Transaction[] = []

export const aiInsights: AIInsight[] = []

export const savingsData: SavingTrend[] = [
  { month: 'Jan', saved: 10000, target: 12000 },
  { month: 'Feb', saved: 15000, target: 12000 },
  { month: 'Mar', saved: 18000, target: 12000 },
  { month: 'Apr', saved: 20000, target: 12000 },
]

// ✅ Demo Transactions
export const demoTransactions: Transaction[] = [
  { id: 901, date: '2026-04-12', amount: 8500,  category: 'groceries',    merchant: 'Rare Seed Exchange', note: 'Organic heirloom seeds',        description: undefined },
  { id: 902, date: '2026-04-10', amount: 12400, category: 'utilities',    merchant: 'Hydroponics Hub',    note: 'Smart irrigation electricity',  description: undefined },
  { id: 903, date: '2026-04-08', amount: 4500,  category: 'health',       merchant: 'Botanical Therapy',  note: 'Essential oils & herbs',        description: undefined },
  { id: 904, date: '2026-04-05', amount: 3200,  category: 'entertainment',merchant: 'Greenhouse Cinema',  note: 'Botany workshop',               description: undefined },
  { id: 905, date: '2026-04-02', amount: 15600, category: 'dining',       merchant: 'The Garden Café',    note: 'Farm-to-table lunch',           description: undefined },
]

// ✅ Demo Insights — now matches fixed AIInsight interface
export const demoInsights: AIInsight[] = [
  {
    id: 'demo-1',
    title: 'Water Efficiency',
    description: 'Your hydroponic system used 15% less energy this week due to optimal moisture sensor settings.',
    type: 'praise',
    impact: '-₹1,200',
    actionSteps: null,
    detailedPlan: null,
    confidence: null,
    actionPlan: undefined
  },
  {
    id: 'demo-2',
    title: 'Market Opportunity',
    description: 'Rare Orchid supply is low this month. Selling 2 of your mature plants could yield a ₹25,000 profit.',
    type: 'saving',
    impact: '₹25,000',
    actionSteps: null,
    detailedPlan: null,
    confidence: null,
    actionPlan: undefined
  }
]

export const demoSavingsTrend: SavingTrend[] = [
  { month: 'Jan', saved: 15000, target: 12000 },
  { month: 'Feb', saved: 18000, target: 12000 },
  { month: 'Mar', saved: 14000, target: 12000 },
  { month: 'Apr', saved: 22000, target: 12000 },
]