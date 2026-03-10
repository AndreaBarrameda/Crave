import { motion } from 'framer-motion'
import { useApp } from '../context/AppContext'
import { Logo } from '../components/Logo'

export function WelcomeScreen() {
  const { dispatch } = useApp()

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="w-screen h-screen bg-cream dark:bg-gray-900 flex flex-col items-center justify-center px-6"
    >
      <div className="flex flex-col items-center gap-12 max-w-sm">
        {/* Logo */}
        <motion.div
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <Logo variant="full" size="md" />
        </motion.div>

        {/* Minimal tagline */}
        <motion.h1
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="text-2xl font-bold text-dark dark:text-gray-100 text-center"
        >
          Crave. Discover. Enjoy.
        </motion.h1>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="w-full space-y-2"
        >
          <button
            onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'auth' })}
            className="w-full py-3 px-4 bg-accent text-white font-semibold rounded-xl active:scale-95 transition-transform"
          >
            Sign In
          </button>
          <button
            onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'auth' })}
            className="w-full py-3 px-4 bg-white dark:bg-gray-800 text-accent font-semibold rounded-xl border-2 border-accent active:scale-95 transition-transform"
          >
            Sign Up
          </button>
          <button
            onClick={() => {
              dispatch({ type: 'SET_USER', payload: { name: 'Guest', email: 'guest@tastematch.local' } })
              dispatch({ type: 'COMPLETE_ONBOARDING' })
              dispatch({ type: 'SET_SCREEN', payload: 'profile-setup' })
            }}
            className="w-full py-3 px-4 bg-transparent text-gray-600 dark:text-gray-400 font-semibold rounded-xl border border-gray-300 dark:border-gray-600 active:scale-95 transition-transform"
          >
            Continue as Guest
          </button>
        </motion.div>
      </div>
    </motion.div>
  )
}
