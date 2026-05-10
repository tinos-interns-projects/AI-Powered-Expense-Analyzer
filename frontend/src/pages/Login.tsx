import { useState, useEffect } from 'react'
import { LogIn, Shield, Mail, Sparkles, TrendingUp, Wallet, Target, ArrowRight, Zap, PiggyBank, Star, Rocket, CircleDollarSign, Flower2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { loginUser, registerUser } from '../services/api';

interface LoginProps {
  onLogin: (email: string) => void;
  onToggleSignup: () => void;
  isSignupMode: boolean;
}

const Login: React.FC<LoginProps> = ({ onLogin, onToggleSignup, isSignupMode }) => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [animatedText, setAnimatedText] = useState('')
  const [textIndex, setTextIndex] = useState(0)

  const rotatingTexts = [
    'Track Expenses',
    'Save Money',
    'Invest Smart',
    'Build Wealth'
  ]

  useEffect(() => {
    const interval = setInterval(() => {
      setTextIndex((prev) => (prev + 1) % rotatingTexts.length)
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const text = rotatingTexts[textIndex]
    let i = 0
    setAnimatedText('')
    const typingInterval = setInterval(() => {
      if (i < text.length) {
        setAnimatedText(text.slice(0, i + 1))
        i++
      } else {
        clearInterval(typingInterval)
      }
    }, 100)
    return () => clearInterval(typingInterval)
  }, [textIndex])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (email.trim() === '' || password.trim() === '') {
      setError('Please fill in both email and password.')
      return
    }

    if (isSignupMode && password !== confirmPassword) {
      setError('Passwords do not match. Please try again.')
      return
    }

    if (isSignupMode && password.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }

    setIsLoading(true)

    try {
      if (isSignupMode) {
        await registerUser(email.toLowerCase().trim(), password)
        const data = await loginUser(email.toLowerCase().trim(), password)

        if (data?.access) {
          localStorage.setItem('token', data.access)
        } else {
          throw new Error("Token not received")
        }

        localStorage.setItem('user', JSON.stringify({
          name: data.username,
          email: data.email,
          id: data.id
        }))

        onLogin(email.toLowerCase().trim())

      } else {
        const data = await loginUser(email.toLowerCase().trim(), password)

        if (data?.access) {
          localStorage.setItem('token', data.access)
        } else {
          throw new Error("Token not received")
        }

        localStorage.setItem('user', JSON.stringify({
          name: data.username,
          email: data.email,
          id: data.id
        }))

        onLogin(email.toLowerCase().trim())
      }

      setIsLoading(false)

    } catch (err: any) {
      setError(err.message || 'Login failed')
      setIsLoading(false)
    }
  }

  const isFormValid = isSignupMode
    ? email.trim() !== '' && password.trim() !== '' && confirmPassword.trim() !== ''
    : email.trim() !== '' && password.trim() !== ''

  const floatingItems = [
    { icon: Sparkles, x: '10%', y: '20%', delay: 0, size: 24 },
    { icon: PiggyBank, x: '85%', y: '15%', delay: 1, size: 32 },
    { icon: TrendingUp, x: '15%', y: '70%', delay: 2, size: 28 },
    { icon: Wallet, x: '90%', y: '80%', delay: 0.5, size: 26 },
    { icon: Target, x: '5%', y: '50%', delay: 1.5, size: 22 },
    { icon: CircleDollarSign, x: '75%', y: '60%', delay: 2.5, size: 30 },
    { icon: Star, x: '20%', y: '85%', delay: 0.8, size: 20 },
    { icon: Rocket, x: '95%', y: '40%', delay: 1.8, size: 28 },
    { icon: Flower2, x: '50%', y: '10%', delay: 3, size: 24 },
  ]

  const features = [
    { icon: Zap, title: 'Real-time Insights', desc: 'AI-powered spending analysis', color: 'from-orange-500 to-red-500', delay: 0 },
    { icon: Target, title: 'Smart Budgeting', desc: 'Track and optimize spending', color: 'from-blue-500 to-cyan-500', delay: 0.1 },
    { icon: Wallet, title: 'Expense Tracking', desc: 'Log expenses effortlessly', color: 'from-emerald-500 to-teal-500', delay: 0.2 },
    { icon: TrendingUp, title: 'Growth Insights', desc: 'Smart savings recommendations', color: 'from-purple-500 to-pink-500', delay: 0.3 },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-mint-50 via-white to-mint-100 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated Background Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-primary/20 rounded-full"
            initial={{ 
              x: Math.random() * window.innerWidth,
              y: Math.random() * window.innerHeight,
              scale: 0
            }}
            animate={{ 
              y: [null, -100, -200],
              opacity: [0, 0.5, 0],
              scale: [0, 1, 0]
            }}
            transition={{
              duration: Math.random() * 3 + 2,
              repeat: Infinity,
              delay: Math.random() * 5,
              ease: "linear"
            }}
          />
        ))}
      </div>

      {/* Floating Animated Icons */}
      {floatingItems.map((item, index) => (
        <motion.div
          key={index}
          className="absolute pointer-events-none"
          style={{ left: item.x, top: item.y }}
          animate={{
            y: [0, -30, 0],
            rotate: [0, 10, -10, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            delay: item.delay,
            ease: "easeInOut"
          }}
        >
          <item.icon size={item.size} className="text-primary/10" />
        </motion.div>
      ))}

      <div className="max-w-6xl w-full mx-auto grid lg:grid-cols-2 gap-8 items-center relative z-10">
        
        {/* Left Side - Animated Welcome Content */}
        <motion.div 
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="space-y-8 text-center lg:text-left"
        >
          <motion.div 
            className="space-y-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            <motion.div 
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-semibold mx-auto lg:mx-0"
              whileHover={{ scale: 1.05, gap: 12 }}
              transition={{ type: "spring", stiffness: 400 }}
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              >
                <Sparkles size={16} />
              </motion.div>
              <span>AI-Powered Finance</span>
            </motion.div>
            
            <motion.h1 
              className="text-5xl lg:text-6xl font-bold text-gray-800"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, duration: 0.5 }}
            >
              FinBot
              <motion.span 
                className="block text-primary mt-2"
                initial={{ x: -20 }}
                animate={{ x: 0 }}
                transition={{ delay: 0.5, duration: 0.5 }}
              >
                <motion.span
                  animate={{
                    textShadow: [
                      "0 0 0px rgba(0,98,61,0)",
                      "0 0 10px rgba(0,98,61,0.3)",
                      "0 0 0px rgba(0,98,61,0)"
                    ]
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  Smart Expense Tracker
                </motion.span>
              </motion.span>
            </motion.h1>
            
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.5 }}
              className="h-8"
            >
              <p className="text-gray-600 text-lg">
                Take control of your finances with{' '}
                <motion.span 
                  className="text-primary font-bold inline-block"
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  {animatedText}
                  <motion.span
                    animate={{ opacity: [1, 0, 1] }}
                    transition={{ duration: 0.8, repeat: Infinity }}
                    className="inline-block w-0.5 h-5 bg-primary ml-0.5"
                  />
                </motion.span>
              </p>
            </motion.div>
          </motion.div>

          {/* Animated Features Grid */}
          <motion.div 
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.6 }}
          >
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                className="group relative overflow-hidden"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.9 + index * 0.1, duration: 0.5 }}
                whileHover={{ scale: 1.05, y: -5 }}
              >
                <div className={`absolute inset-0 bg-gradient-to-r ${feature.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300 rounded-xl`} />
                <div className="flex items-center gap-3 p-3 rounded-xl bg-white/60 backdrop-blur-sm border border-mint-100 relative z-10">
                  <motion.div 
                    className={`p-2 rounded-lg bg-gradient-to-r ${feature.color} text-white shadow-lg`}
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.5 }}
                  >
                    <feature.icon size={18} />
                  </motion.div>
                  <div>
                    <p className="font-semibold text-gray-800 text-sm">{feature.title}</p>
                    <p className="text-xs text-gray-500">{feature.desc}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Animated Stats */}
          <motion.div 
            className="flex flex-wrap gap-6 justify-center lg:justify-start pt-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 0.5 }}
          >
            {[
              { value: '500+', label: 'Active Users', delay: 0 },
              { value: '₹10L+', label: 'Monthly Tracked', delay: 0.1 },
              { value: '99%', label: 'Satisfaction Rate', delay: 0.2 },
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 1.3 + index * 0.1, type: "spring", stiffness: 200 }}
                whileHover={{ scale: 1.1 }}
                className="text-center"
              >
                <motion.p 
                  className="text-2xl font-bold text-primary"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity, delay: index * 0.5 }}
                >
                  {stat.value}
                </motion.p>
                <p className="text-xs text-gray-500">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        {/* Right Side - Animated Auth Card */}
        <motion.div 
          className="relative"
          initial={{ opacity: 0, x: 50, rotateY: 90 }}
          animate={{ opacity: 1, x: 0, rotateY: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <motion.div 
            className="absolute inset-0 bg-gradient-to-r from-primary/5 to-secondary/5 rounded-3xl blur-xl"
            animate={{ 
              scale: [1, 1.05, 1],
              opacity: [0.5, 0.8, 0.5]
            }}
            transition={{ duration: 3, repeat: Infinity }}
          />
          
          <motion.div 
            className="relative bg-white rounded-3xl shadow-2xl p-8 border border-mint-100 overflow-hidden"
            whileHover={{ boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)" }}
            transition={{ duration: 0.3 }}
          >
            {/* Animated Border Gradient */}
            <motion.div 
              className="absolute inset-0 rounded-3xl"
              style={{
                background: "linear-gradient(90deg, transparent, rgba(0,98,61,0.1), transparent)",
              }}
              animate={{ x: ["-100%", "100%"] }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            />

            <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/5 rounded-full blur-3xl animate-pulse" />
            <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-secondary/5 rounded-full blur-3xl animate-pulse" />

            <div className="relative z-10 text-center space-y-6">
              <motion.div 
                className="space-y-2"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
              >
                <motion.div 
                  className="inline-flex p-3 rounded-2xl bg-primary/10 text-primary mb-2"
                  whileHover={{ rotate: 360, scale: 1.1 }}
                  transition={{ duration: 0.5 }}
                >
                  {isSignupMode ? <Sparkles size={28} /> : <LogIn size={28} />}
                </motion.div>
                <motion.h2 
                  className="text-2xl font-bold text-gray-800"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  {isSignupMode ? 'Create Account' : 'Welcome Back'}
                </motion.h2>
                <motion.p 
                  className="text-gray-500 text-sm"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                >
                  {isSignupMode
                    ? 'Join FinBot to start tracking your expenses safely.'
                    : 'Secure access to your personal financial dashboard.'}
                </motion.p>
              </motion.div>

              <form onSubmit={handleSubmit} className="space-y-5 text-left">
                <div className="space-y-4">
                  {/* Email Field */}
                  <motion.div 
                    className="space-y-1"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 }}
                  >
                    <label className="text-xs font-bold uppercase tracking-widest text-gray-500 ml-1">
                      Email Address
                    </label>
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors">
                        <Mail size={18} />
                      </div>
                      <input
                        type="email"
                        required
                        placeholder="Enter your email"
                        className="w-full pl-12 pr-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-gray-800 font-medium"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </motion.div>

                  {/* Password Field */}
                  <motion.div 
                    className="space-y-1"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 }}
                  >
                    <label className="text-xs font-bold uppercase tracking-widest text-gray-500 ml-1">
                      Password
                    </label>
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors">
                        <Shield size={18} />
                      </div>
                      <input
                        type="password"
                        required
                        placeholder="••••••••"
                        className="w-full pl-12 pr-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-gray-800 font-medium"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                    </div>
                    {isSignupMode && password.length > 0 && password.length < 8 && (
                      <motion.p 
                        className="text-[11px] text-amber-500 font-semibold ml-1"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                      >
                        Password must be at least 8 characters
                      </motion.p>
                    )}
                  </motion.div>

                  {/* Confirm Password */}
                  <AnimatePresence>
                    {isSignupMode && (
                      <motion.div 
                        className="space-y-1"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <label className="text-xs font-bold uppercase tracking-widest text-gray-500 ml-1">
                          Confirm Password
                        </label>
                        <div className="relative group">
                          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors">
                            <Shield size={18} />
                          </div>
                          <input
                            type="password"
                            required
                            placeholder="••••••••"
                            className={`w-full pl-12 pr-4 py-3 rounded-xl bg-gray-50 border transition-all text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-primary/20
                              ${confirmPassword.length > 0
                                ? password === confirmPassword
                                  ? 'border-green-400 focus:border-green-500'
                                  : 'border-red-300 focus:border-red-500'
                                : 'border-gray-200'
                              }`}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                          />
                        </div>
                        {confirmPassword.length > 0 && (
                          <motion.p 
                            className={`text-[11px] font-semibold ml-1 ${
                              password === confirmPassword ? 'text-green-500' : 'text-red-500'
                            }`}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                          >
                            {password === confirmPassword
                              ? '✓ Passwords match'
                              : '✗ Passwords do not match'}
                          </motion.p>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Error Message */}
                  <AnimatePresence>
                    {error && (
                      <motion.p 
                        className="text-xs text-red-600 font-bold mt-1 ml-1 bg-red-50 p-2 rounded-lg border border-red-100"
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                      >
                        {error}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>

                <motion.button
                  disabled={isLoading || !isFormValid}
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-primary to-primary-variant text-white font-bold shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2 relative overflow-hidden group"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <motion.div 
                    className="absolute inset-0 bg-white/20"
                    initial={{ x: '-100%' }}
                    whileHover={{ x: '100%' }}
                    transition={{ duration: 0.5 }}
                  />
                  {isLoading ? (
                    <motion.div 
                      className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    />
                  ) : (
                    <>
                      <span>{isSignupMode ? 'Create Account' : 'Sign In'}</span>
                      <motion.div
                        animate={{ x: [0, 5, 0] }}
                        transition={{ duration: 1, repeat: Infinity }}
                      >
                        <ArrowRight size={18} />
                      </motion.div>
                    </>
                  )}
                </motion.button>
              </form>

              <div className="space-y-4">
                <motion.button
                  onClick={() => {
                    onToggleSignup()
                    setError('')
                    setPassword('')
                    setConfirmPassword('')
                    setEmail('')
                  }}
                  className="text-sm font-semibold text-primary hover:text-primary-dark transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {isSignupMode ? 'Already have an account? Sign In' : "Don't have an account? Create one"}
                </motion.button>

                <motion.div 
                  className="pt-4 border-t border-gray-100"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.8 }}
                >
                  <div className="flex items-center justify-center gap-2 text-primary font-bold text-xs uppercase tracking-wider mb-2">
                    <motion.div
                      animate={{ rotate: [0, 10, -10, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <Shield size={14} />
                    </motion.div>
                    <span>Privacy Guaranteed</span>
                  </div>
                  <p className="text-[10px] text-gray-400 leading-relaxed max-w-[280px] mx-auto">
                    Your financial data is encrypted and secure. No personal information is shared with third parties.
                  </p>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </motion.div>

      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(10deg); }
        }
        
        @keyframes float-delayed {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-15px) rotate(-10deg); }
        }
        
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.1; transform: scale(1); }
          50% { opacity: 0.2; transform: scale(1.1); }
        }
        
        @keyframes borderFlow {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
        
        .animate-float-delayed {
          animation: float-delayed 8s ease-in-out infinite;
        }
        
        .animate-pulse-slow {
          animation: pulse-slow 4s ease-in-out infinite;
        }
      `}</style>
    </div>
  )
}

export default Login