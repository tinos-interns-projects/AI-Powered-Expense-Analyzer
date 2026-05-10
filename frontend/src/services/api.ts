import { SavingTrend } from '../data'; //savingsData 
import axios from 'axios';

export type { SavingTrend };

// export const fetchSavingsData = async (): Promise<SavingTrend[]> => {
//   const res = await fetch(API_ENDPOINTS.INSIGHTS, {
//     headers: getAuthHeaders()
//   });

//   const data = await res.json();

//   console.log("INSIGHTS DATA:", data); // 👈 ADD THIS

//   return data;
// };
// ✅ REPLACE the fetchSavingsData function in your api.ts with this:

export const fetchSavingsData = async (transactions: any[]) => {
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

  // ✅ Build cumulative saved vs target from real data
  let cumSaved = 0
  let cumTarget = 0

  return months.map((month) => {
    const spent = monthlySpending[month] || 0
    cumSaved += spent
    cumTarget += spent + 5000 // target = actual + ₹5000 buffer

    return {
      month,
      saved: cumSaved,
      target: cumTarget,
      monthlySpent: spent // for tooltip
    }
  })
}

/**
 * Central configuration for API endpoints.
 * In development, it defaults to localhost.
 * In production (Vercel/Netlify), it uses the VITE_API_URL environment variable.
 */
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

export const API_ENDPOINTS = {
  EXPENSES: `${API_BASE_URL}/expenses/`,
  AUTH_LOGIN: `${API_BASE_URL}/auth/login/`,
  AUTH_REGISTER: `${API_BASE_URL}/auth/register/`,
  UPLOAD: `${API_BASE_URL}/upload-csv/`,
  INSIGHTS: `${API_BASE_URL}/insights/`,
};


// ✅ ADD THIS (do not remove anything above)

// Attach JWT token
export const getAuthHeaders = () => {
  const token = localStorage.getItem("token");

  return {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` })
  };
};

// Fetch Expenses
export const fetchExpenses = async () => {
  const res = await fetch(API_ENDPOINTS.EXPENSES, {
    method: "GET",
    headers: getAuthHeaders()
  });

  if (!res.ok) throw new Error("Failed to fetch expenses");

  return res.json();
};

// Add Expense
export const addExpense = async (data: any) => {
  const res = await fetch(API_ENDPOINTS.EXPENSES, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data)
  });

  if (!res.ok) throw new Error("Failed to add expense");

  return res.json();
};

// Register
export const registerUser = async (email: string, password: string) => {
  const res = await fetch(API_ENDPOINTS.AUTH_REGISTER, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ email, password })
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Register failed");
  }

  return data;
};

// Login
export const loginUser = async (email: string, password: string) => {
  const res = await fetch(API_ENDPOINTS.AUTH_LOGIN, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ email, password })
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Login failed");
  }

  return data;
};

// Fetch Insights
export const fetchInsights = async () => {
  const res = await fetch(API_ENDPOINTS.INSIGHTS, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`
    }
  })

  if (!res.ok) throw new Error("Failed to fetch insights")

  return res.json()
}

// Delete Expense
export const deleteExpense = async (id: number) => {
  const res = await fetch(`${API_ENDPOINTS.EXPENSES}/${id}/`, {
    method: "DELETE",
    headers: getAuthHeaders()
  })

  if (!res.ok) throw new Error("Failed to delete")
}


// Fetch User Profile
export const fetchProfile = async () => {
  const res = await fetch(`api/profile/`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`
    }
  })
  return res.json()
}

export const updateProfile = async (data: any) => {
  const res = await fetch(`api/profile/`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem("token")}`
    },
    body: JSON.stringify(data)
  })
  return res.json()
}

const API = axios.create({
  baseURL: 'http://127.0.0.1:8000/api/'
})

// ✅ Attach JWT token
API.interceptors.request.use((req) => {
  const token = localStorage.getItem('access')
  if (token) {
    req.headers.Authorization = `Bearer ${token}`
  }
  return req
})

// ✅ GET EXPENSES
export const getExpenses = async () => {
  const res = await API.get('expenses/')
  return res.data
}

// ✅ GET PROFILE
export const getProfile = async () => {
  const res = await API.get('profile/')
  return res.data
}

// Action Plan Generation
export const generateActionPlan = async (data: {
  title: string
  description: string
  impact: string
  type?: string
}) => {
  const res = await fetch('/api/generate-action-plan/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(data)
  })

  return res.json()
}

