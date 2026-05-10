import { useState, FormEvent } from 'react'
import {
  FileText,
  AlertCircle
} from 'lucide-react'
import { categories, Transaction } from '../data'
import UploadZone from '../components/UploadZone'
import { addExpense } from '../services/api';
import { detectCategory } from '../utils/categorize'

interface AddExpenseProps {
  onAddTransaction: (tx: Omit<Transaction, 'id'>) => void;
}

const AddExpense: React.FC<AddExpenseProps> = ({ onAddTransaction }) => {
  const [formData, setFormData] = useState({
    amount: '',
    date: new Date().toISOString().split('T')[0],
    category: '',
    merchant: '',
    note: ''
  })

  // ✅ FIXED FUNCTION
  const handleManualSubmit = async (e: FormEvent) => {
    e.preventDefault()

    // 🔥 FIX: match backend fields
    const payload = {
      title: formData.merchant, // ✅ REQUIRED
      amount: parseFloat(formData.amount),
      category: formData.category || detectCategory(formData.merchant),
      date: formData.date
    }

    try {
      const saved = await addExpense(payload)
      console .log('Expense saved:', saved)

      // UI update (keep your structure)
      onAddTransaction({
        amount: payload.amount,
        date: payload.date,
        category: payload.category,
        merchant: formData.merchant,
        note: formData.note || 'Manual entry',
        description: undefined
      })

      alert('Expense added successfully!')

      setFormData({
        amount: '',
        date: new Date().toISOString().split('T')[0],
        category: '',
        merchant: '',
        note: ''
      })

    } catch (error) {
      console.error(error)
      alert('Failed to save expense ❌')
    }
  }

   const handleAnalysisComplete = async () => {
    await onAddTransaction({
      amount: 0,
      date: new Date().toISOString(),
      category: '',
      merchant: '',
      note: '',
      description: undefined
    })
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header>
        <h2 className="text-3xl font-bold text-on-surface text-left">Track New Expense</h2>
        <p className="text-on-surface-variant text-lg text-left">Input manually or let our AI scan your receipts.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <section className="card-botanical space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold">Manual Entry</h3>
            <div className="p-2 rounded-lg bg-mint-50 text-primary">
              <FileText size={20} />
            </div>
          </div>

          <form onSubmit={handleManualSubmit} className="space-y-4 text-left">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-on-surface-variant">Amount</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-on-surface-variant">₹</span>
                <input
                  type="number"
                  step="1"
                  required
                  placeholder="0"
                  className="w-full pl-8 pr-4 py-3 rounded-xl bg-surface border border-mint-100 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-xl font-bold"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-on-surface-variant">Category</label>
              <select
                required
                className="w-full px-4 py-3 rounded-xl bg-surface border border-mint-100 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                <option value="">Select a category</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-on-surface-variant">Merchant</label>
              <input
                type="text"
                required
                placeholder="e.g. Amazon, BigBasket"
                className="w-full px-4 py-3 rounded-xl bg-surface border border-mint-100 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                value={formData.merchant}
                onChange={(e) => setFormData({ ...formData, merchant: e.target.value })}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-on-surface-variant">Date</label>
              <input
                type="date"
                required
                className="w-full px-4 py-3 rounded-xl bg-surface border border-mint-100 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              />
            </div>

            <button type="submit" className="btn-primary w-full mt-4">
              Save Expense
            </button>
          </form>
        </section>

        <section className="space-y-8 text-left">
          <UploadZone onAnalysisComplete={handleAnalysisComplete} />

          <div className="p-6 rounded-2xl bg-primary/5 border border-primary/10">
            <div className="flex items-start gap-4">
              <div className="p-2 rounded-lg bg-white text-primary shrink-0">
                <AlertCircle size={20} />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-sm">Pro Tip</h4>
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  For CSV uploads, ensure amounts are in INR. AI analysis handles multiple receipt formats automatically.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

export default AddExpense

// import { useState, FormEvent } from 'react'
// import {
//   Mic,
//   Calendar,
//   ArrowRight,
//   Upload,
//   Wallet,
// } from 'lucide-react'
// import { motion } from 'framer-motion'
// import { Transaction } from '../data'
// import UploadZone from '../components/UploadZone'
// import { addExpense } from '../services/api'
// import { detectCategory } from '../utils/categorize'

// interface AddExpenseProps {
//   onAddTransaction: (tx: Omit<Transaction, 'id'>) => void;
// }

// const categoryList = [
//   { name: 'Groceries', icon: '🛒' },
//   { name: 'Utilities', icon: '⚡' },
//   { name: 'Entertainment', icon: '🎬' },
//   { name: 'Transport', icon: '🚗' },
//   { name: 'Dining Out', icon: '🍴' },
//   { name: 'Health', icon: '❤️' },
//   { name: 'Food', icon: '☕' },
//   { name: 'Rent', icon: '🏠' },
// ]

// const AddExpense: React.FC<AddExpenseProps> = ({ onAddTransaction }) => {
//   const [formData, setFormData] = useState({
//     amount: '',
//     date: new Date().toISOString().split('T')[0],
//     category: '',
//     merchant: '',
//   })

//   const [loading, setLoading] = useState(false)
//   const [success, setSuccess] = useState(false)

//   const handleManualSubmit = async (e: FormEvent) => {
//     e.preventDefault()
//     setLoading(true)

//     const payload = {
//       title: formData.merchant,
//       amount: parseFloat(formData.amount),
//       category: formData.category || detectCategory(formData.merchant),
//       date: formData.date
//     }

//     try {
//       await addExpense(payload)

//       onAddTransaction({
//         amount: payload.amount,
//         date: payload.date,
//         category: payload.category,
//         merchant: formData.merchant,
//         note: 'Manual entry',
//         description: undefined
//       })

//       setSuccess(true)
//       setTimeout(() => setSuccess(false), 2000)

//       setFormData({
//         amount: '',
//         date: new Date().toISOString().split('T')[0],
//         category: '',
//         merchant: '',
//       })

//     } catch {
//       alert('Failed ❌')
//     } finally {
//       setLoading(false)
//     }
//   }

//   return (
//     <div className="flex gap-8 p-6 bg-gray-50 min-h-screen">

//       {/* LEFT FORM */}
//       <div className="w-7/12 space-y-6">
//         <div className="bg-white rounded-2xl border border-green-100 p-6 space-y-6">

//           {/* HEADER */}
//           <div className="flex justify-between items-center">
//             <div>
//               <h2 className="text-xl font-black">Manual Entry</h2>
//               <p className="text-xs tracking-widest text-gray-400">QUICK AND PRECISE</p>
//             </div>
//             <button className="p-3 rounded-full bg-green-100 text-green-700">
//               <Mic size={18} />
//             </button>
//           </div>

//           <form onSubmit={handleManualSubmit} className="space-y-6">

//             {/* AMOUNT */}
//             <div>
//               <p className="text-xs font-bold tracking-widest text-gray-500 mb-2">AMOUNT</p>

//               <div className="relative">
//                 <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold">₹</span>
//                 <input
//                   type="number"
//                   required
//                   placeholder="0"
//                   className="w-full pl-8 py-4 text-2xl font-bold rounded-xl bg-green-50 border border-green-200 outline-none"
//                   value={formData.amount}
//                   onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
//                 />
//               </div>

//               <div className="flex gap-2 mt-3 flex-wrap">
//                 {[100, 500, 1000, 2000].map(v => (
//                   <button
//                     type="button"
//                     key={v}
//                     onClick={() => setFormData({ ...formData, amount: String(Number(formData.amount || 0) + v) })}
//                     className="px-4 py-1 rounded-full border hover:bg-green-100"
//                   >
//                     +₹{v}
//                   </button>
//                 ))}
//               </div>
//             </div>

//             {/* CATEGORY */}
//             <div>
//               <p className="text-xs font-bold tracking-widest text-gray-500 mb-2">CATEGORY</p>

//               <div className="grid grid-cols-4 gap-3">
//                 {categoryList.map(cat => (
//                   <button
//                     type="button"
//                     key={cat.name}
//                     onClick={() => setFormData({ ...formData, category: cat.name })}
//                     className={`p-3 rounded-xl border text-center ${
//                       formData.category === cat.name
//                         ? 'bg-green-100 border-green-500'
//                         : 'hover:bg-green-50'
//                     }`}
//                   >
//                     <div className="text-xl">{cat.icon}</div>
//                     <p className="text-xs mt-1">{cat.name}</p>
//                   </button>
//                 ))}
//               </div>
//             </div>

//             {/* MERCHANT + DATE */}
//             <div className="grid grid-cols-2 gap-4">
//               <input
//                 type="text"
//                 placeholder="e.g. Amazon"
//                 className="px-4 py-3 rounded-xl border"
//                 value={formData.merchant}
//                 onChange={(e) => setFormData({ ...formData, merchant: e.target.value })}
//               />

//               <div className="relative">
//                 <Calendar className="absolute left-3 top-3 text-gray-400" size={16} />
//                 <input
//                   type="date"
//                   className="pl-8 pr-4 py-3 rounded-xl border w-full"
//                   value={formData.date}
//                   onChange={(e) => setFormData({ ...formData, date: e.target.value })}
//                 />
//               </div>
//             </div>

//             {/* SUBMIT */}
//             <button
//               type="submit"
//               className="w-full py-4 rounded-full bg-green-700 text-white font-bold flex items-center justify-center gap-2"
//             >
//               {loading ? 'Saving...' : success ? '✓ Saved!' : 'Confirm Transaction'}
//               <ArrowRight size={18} />
//             </button>
//           </form>
//         </div>
//       </div>

//       {/* RIGHT SIDE */}
//       <div className="w-5/12 space-y-6">

//         {/* LIVE PREVIEW */}
//         <div>
//           <p className="text-xs font-bold tracking-widest mb-2">LIVE PREVIEW</p>

//           <motion.div className="bg-gradient-to-br from-green-700 to-green-900 text-white p-6 rounded-2xl relative">
//             <Wallet className="absolute top-4 right-4 opacity-20" size={40} />

//             <p className="text-xs">FINBOT LUXURY</p>
//             <h3 className="text-lg mt-2">{formData.merchant || 'NEW TRANSACTION'}</h3>
//             <p className="text-3xl font-bold mt-4">₹{formData.amount || 0}</p>

//             <div className="flex justify-between text-xs mt-6">
//               <span>{formData.date}</span>
//               <span>PENDING</span>
//             </div>
//           </motion.div>
//         </div>

//         {/* SMART UPLOAD */}
//         <div className="border-2 border-dashed p-6 rounded-2xl text-center">
//           <Upload className="mx-auto mb-2 text-green-600" />
//           <h4 className="font-bold">Smart Upload</h4>
//           <p className="text-sm text-gray-500">Drag CSV or receipts</p>

//           <UploadZone onAnalysisComplete={() => {}} />
//         </div>

//       </div>
//     </div>
//   )
// }


// export default AddExpense