import { motion } from 'framer-motion'
import { useApp } from '../context/AppContext'
import { Logo } from '../components/Logo'

export function OnboardingScreen() {
  const { dispatch } = useApp()

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="w-screen h-screen bg-cream dark:bg-gray-900 flex flex-col items-center justify-between px-6 py-8"
    >
      {/* Logo */}
      <motion.div
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.4 }}
      >
        <Logo variant="full" size="md" />
      </motion.div>

      {/* Feature highlights - minimal text */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="flex flex-col gap-8 max-w-sm"
      >
        <div className="text-center">
          <div className="text-5xl mb-3">🔍</div>
          <h2 className="text-lg font-bold text-dark dark:text-gray-100">AI-Powered Discovery</h2>
        </div>

        <div className="text-center">
          <div className="text-5xl mb-3">❤️</div>
          <h2 className="text-lg font-bold text-dark dark:text-gray-100">Save Your Favorites</h2>
        </div>

        <div className="text-center">
          <div className="text-5xl mb-3">📍</div>
          <h2 className="text-lg font-bold text-dark dark:text-gray-100">Find Nearby Spots</h2>
        </div>
      </motion.div>

      {/* CTA Button */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        onClick={() => {
          dispatch({ type: 'COMPLETE_ONBOARDING' })
          dispatch({ type: 'SET_SCREEN', payload: 'profile-setup' })
        }}
        className="w-full max-w-sm py-3 px-4 bg-accent text-white font-semibold rounded-xl active:scale-95 transition-transform"
      >
        Let's Start
      </motion.button>
    </motion.div>
  )
}
