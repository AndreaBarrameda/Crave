import { motion } from 'framer-motion'
import { useApp } from '../context/AppContext'
import { Logo } from '../components/Logo'

export function OnboardingScreen() {
  const { dispatch } = useApp()

  const features = [
    { emoji: '🔍', label: 'AI-Powered Discovery' },
    { emoji: '❤️', label: 'Save Your Favorites' },
    { emoji: '📍', label: 'Find Nearby Spots' },
  ]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="w-screen h-screen bg-cream dark:bg-gray-900 flex flex-col items-center justify-between px-6 py-8 relative overflow-hidden"
    >
      {/* Background blob */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full bg-accent/5 blur-3xl animate-blob pointer-events-none" />

      {/* Logo */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="relative z-10"
      >
        <Logo variant="full" size="md" />
      </motion.div>

      {/* Feature highlights */}
      <div className="flex flex-col gap-4 max-w-sm w-full relative z-10">
        {features.map((f, i) => (
          <div
            key={f.label}
            className={`text-center glass-sm rounded-2xl px-6 py-5 animate-slide-up animation-delay-${(i + 1) * 100}`}
          >
            <div className="text-5xl mb-3">{f.emoji}</div>
            <h2 className="text-lg font-bold tracking-tight text-dark dark:text-gray-100">{f.label}</h2>
          </div>
        ))}
      </div>

      {/* CTA Button */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        onClick={() => {
          dispatch({ type: 'COMPLETE_ONBOARDING' })
          dispatch({ type: 'SET_SCREEN', payload: 'profile-setup' })
        }}
        className="w-full max-w-sm py-3.5 px-4 bg-accent text-white font-semibold rounded-full active:scale-95 transition-all duration-150 shadow-accent-glow relative z-10"
      >
        Let's Start
      </motion.button>
    </motion.div>
  )
}
