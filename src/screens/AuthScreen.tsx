import { useState } from 'react'
import { motion } from 'framer-motion'
import { useApp } from '../context/AppContext'

export function AuthScreen() {
  const { dispatch } = useApp()
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [formData, setFormData] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError('')
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    // Basic validation
    if (mode === 'signup' && !formData.name.trim()) {
      setError('Name is required')
      return
    }
    if (!formData.email.trim()) {
      setError('Email is required')
      return
    }
    if (!formData.password.trim()) {
      setError('Password is required')
      return
    }

    // Save user to localStorage
    const user = { name: formData.name || formData.email.split('@')[0], email: formData.email }
    dispatch({ type: 'SET_USER', payload: user })

    // Set profile name
    dispatch({ type: 'SET_PROFILE', payload: { name: user.name, avatarEmoji: '🍜' } })

    // Route to onboarding or ai-chat based on mode
    dispatch({ type: 'SET_SCREEN', payload: 'onboarding' })
  }

  const toggleMode = () => {
    setMode(mode === 'signin' ? 'signup' : 'signin')
    setFormData({ name: '', email: '', password: '' })
    setError('')
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: mode === 'signin' ? -20 : 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: mode === 'signin' ? 20 : -20 }}
      transition={{ duration: 0.3 }}
      className="w-screen h-screen bg-cream dark:bg-gray-900 flex flex-col items-center justify-center px-6 pb-12"
    >
      {/* Back Button */}
      <div className="absolute top-6 left-6">
        <button
          onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'welcome' })}
          className="text-xl text-gray-600 dark:text-gray-400 hover:text-dark dark:hover:text-gray-200 transition-colors"
        >
          ‹
        </button>
      </div>

      {/* Form Container */}
      <div className="w-full max-w-sm flex flex-col items-center gap-8">
        {/* Heading */}
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold text-dark dark:text-gray-100">
            {mode === 'signin' ? 'Welcome Back' : 'Create Account'}
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {mode === 'signin'
              ? 'Sign in to continue discovering great restaurants'
              : 'Join us to find your perfect meal'}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="w-full space-y-4">
          {/* Name Field (Sign Up only) */}
          {mode === 'signup' && (
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-dark dark:text-gray-100">Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="John Doe"
                className="w-full px-4 py-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-accent dark:text-gray-100"
              />
            </div>
          )}

          {/* Email Field */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-dark dark:text-gray-100">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className="w-full px-4 py-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-accent dark:text-gray-100"
            />
          </div>

          {/* Password Field */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-dark dark:text-gray-100">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              className="w-full px-4 py-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-accent dark:text-gray-100"
            />
          </div>

          {/* Error Message */}
          {error && <div className="text-sm text-red-500 font-medium">{error}</div>}

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-4 px-4 bg-accent text-white font-semibold rounded-xl active:scale-95 transition-transform mt-6"
          >
            {mode === 'signin' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        {/* Toggle Link */}
        <div className="text-center text-sm">
          <span className="text-gray-600 dark:text-gray-400">
            {mode === 'signin' ? "Don't have an account? " : 'Already have an account? '}
          </span>
          <button
            onClick={toggleMode}
            className="text-accent font-semibold hover:underline"
          >
            {mode === 'signin' ? 'Sign Up' : 'Sign In'}
          </button>
        </div>
      </div>
    </motion.div>
  )
}
