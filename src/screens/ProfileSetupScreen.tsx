import { useState } from 'react'
import { motion } from 'framer-motion'
import { useApp } from '../context/AppContext'

const EMOJI_OPTIONS = ['🍜', '🍕', '🍔', '🍱', '🌮', '🍣', '🥘', '🍲', '🥗', '🍛', '🧆', '🥙']

export function ProfileSetupScreen() {
  const { dispatch, state } = useApp()
  const [name, setName] = useState(state.profile.name || '')
  const [selectedEmoji, setSelectedEmoji] = useState(state.profile.avatarEmoji || '🍜')

  const handleContinue = () => {
    if (!name.trim()) return
    dispatch({ type: 'SET_PROFILE', payload: { name: name.trim(), avatarEmoji: selectedEmoji } })
    dispatch({ type: 'SET_SCREEN', payload: 'location' })
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="w-screen h-screen flex flex-col bg-cream dark:bg-gray-900 overflow-hidden"
    >
      <div className="px-6 py-6 flex flex-col flex-1 overflow-y-auto pb-24">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-dark dark:text-gray-100">Welcome to Crave</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Choose your name and avatar</p>
        </div>

        {/* Name Input */}
        <div className="mb-8">
          <label className="text-sm font-semibold text-dark dark:text-gray-100 block mb-3">Your Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
            className="w-full px-4 py-4 glass-sm dark:bg-gray-800/60 dark:border-gray-600/50 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-transparent dark:text-gray-100"
          />
        </div>

        {/* Avatar Preview & Selection */}
        <div className="mb-8">
          <label className="text-sm font-semibold text-dark dark:text-gray-100 block mb-4">Choose Your Avatar</label>

          {/* Preview */}
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            className="flex justify-center mb-6"
          >
            <div className="w-24 h-24 glass rounded-full flex items-center justify-center">
              <div className="text-5xl">{selectedEmoji}</div>
            </div>
          </motion.div>

          {/* Emoji Grid */}
          <div className="grid grid-cols-4 gap-3">
            {EMOJI_OPTIONS.map((emoji) => (
              <motion.button
                key={emoji}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedEmoji(emoji)}
                className={`p-3 rounded-xl text-3xl transition-all duration-150 ${
                  selectedEmoji === emoji
                    ? 'glass-sm ring-2 ring-accent scale-110 shadow-accent-glow'
                    : 'bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 hover:border-accent hover:scale-105'
                }`}
              >
                {emoji}
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      {/* Action Button */}
      <div className="fixed bottom-0 left-0 right-0 glass dark:bg-gray-900/80 border-t border-white/40 dark:border-gray-700/50 px-6 py-4 safe-area-pb">
        <button
          onClick={handleContinue}
          disabled={!name.trim()}
          className="w-full py-4 px-4 bg-accent text-white font-semibold rounded-full active:scale-95 transition-all duration-150 shadow-accent-glow disabled:opacity-50 disabled:shadow-none"
        >
          Continue to Location
        </button>
      </div>
    </motion.div>
  )
}
