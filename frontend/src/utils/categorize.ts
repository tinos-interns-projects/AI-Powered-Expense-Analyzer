export const detectCategory = (merchant: string = '', note: string = ''): string => {
  const text = `${merchant} ${note}`.toLowerCase()

  // 🛒 Groceries
  if (/supermarket|grocery|mart|vegetable|fruit|bigbazaar|reliance fresh/.test(text)) return 'groceries'

  // ⚡ Utilities
  if (/electricity|water|bill|internet|wifi|gas|utility|tata power|kseb/.test(text)) return 'utilities'

  // ❤️ Health
  if (/pharmacy|hospital|clinic|medicine|health|therapy|apollo/.test(text)) return 'health'

  // 🎬 Entertainment
  if (/movie|cinema|netflix|game|entertainment|concert|event|hotstar|prime video/.test(text)) return 'entertainment'

  // 🍽 Dining
  if (/restaurant|cafe|dinner|lunch|food court|takeaway|zomato|swiggy/.test(text)) return 'dining'

  // 🚗 Transport
  if (/uber|ola|taxi|fuel|petrol|diesel|bus|metro|transport/.test(text)) return 'transport'

  // 🛍 Shopping
  if (/amazon|flipkart|shopping|clothes|mall|myntra/.test(text)) return 'shopping'

  // 🎓 Education
  if (/course|book|education|class|tuition|learning/.test(text)) return 'education'

  // ✈ Travel
  if (/flight|hotel|travel|trip|booking|vacation/.test(text)) return 'travel'

  // 🔁 Subscriptions
  if (/subscription|spotify|prime|monthly/.test(text)) return 'subscriptions'

  // 💰 Investment
  if (/investment|sip|mutual fund|stock|crypto/.test(text)) return 'investment'

  // 💵 Income
  if (/salary|income|refund|credit/.test(text)) return 'income'

  // ❌ REMOVE fallback "other"
  return 'shopping' // 👈 default fallback instead of "other"
}