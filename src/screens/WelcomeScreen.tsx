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
      className="w-screen h-screen bg-cream dark:bg-gray-900 flex flex-col items-center justify-center px-6 relative overflow-hidden"
    >
      {/* Background gradient blobs */}
      <div className="absolute top-[-10%] right-[-15%] w-72 h-72 rounded-full bg-accent/8 dark:bg-accent/5 blur-3xl animate-blob pointer-events-none" />
      <div className="absolute bottom-[10%] left-[-20%] w-80 h-80 rounded-full bg-accent/6 dark:bg-accent/4 blur-3xl animate-blob animation-delay-300 pointer-events-none" />
      <div className="absolute top-[40%] left-[60%] w-48 h-48 rounded-full bg-orange-200/20 dark:bg-orange-900/10 blur-2xl animate-blob animation-delay-200 pointer-events-none" />

      <div className="flex flex-col items-center gap-10 max-w-sm w-full relative z-10">
        {/* Logo */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="animate-float"
        >
          <Logo variant="full" size="md" />
        </motion.div>

        {/* Tagline */}
        <motion.h1
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="text-2xl font-bold tracking-tight text-dark dark:text-gray-100 text-center leading-snug"
        >
          Crave. Discover. Enjoy.
        </motion.h1>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="w-full glass rounded-3xl p-5 space-y-3"
        >
          <button
            onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'auth' })}
            className="w-full py-3.5 px-4 bg-accent text-white font-semibold rounded-full active:scale-95 transition-all duration-150 shadow-accent-glow hover:shadow-accent-glow-lg animate-glow"
          >
            Sign In
          </button>
          <button
            onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'auth' })}
            className="w-full py-3.5 px-4 bg-white/80 dark:bg-gray-800/80 text-accent font-semibold rounded-full border-2 border-accent/70 active:scale-95 transition-all duration-150 backdrop-blur-sm"
          >
            Sign Up
          </button>
          <button
            onClick={() => {
              dispatch({ type: 'SET_USER', payload: { name: 'Guest', email: 'guest@tastematch.local' } })
              dispatch({ type: 'COMPLETE_ONBOARDING' })
              dispatch({ type: 'SET_SCREEN', payload: 'profile-setup' })
            }}
            className="w-full py-3 px-4 bg-transparent text-gray-500 dark:text-gray-400 font-medium rounded-full border border-gray-200 dark:border-gray-600 active:scale-95 transition-all duration-150 text-sm hover:border-gray-300 dark:hover:border-gray-500"
          >
            Continue as Guest
          </button>
        </motion.div>
      </div>
    </motion.div>
  )
}
