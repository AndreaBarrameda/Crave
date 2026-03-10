import { useState } from 'react'
import { motion } from 'framer-motion'
import { useApp } from '../context/AppContext'

const PRESET_LOCATIONS = ['Cebu', 'Manila', 'Makati']

export function LocationSelectionScreen() {
  const { dispatch } = useApp()
  const [selectedLocation, setSelectedLocation] = useState('Cebu')
  const [customLocation, setCustomLocation] = useState('')
  const [showCustomInput, setShowCustomInput] = useState(false)

  const handleContinue = () => {
    const location = showCustomInput ? customLocation.trim() : selectedLocation
    if (!location) return
    localStorage.setItem('tm_temp_location', location)
    dispatch({ type: 'SET_SCREEN', payload: 'allergies' })
  }

  const finalLocation = showCustomInput ? customLocation : selectedLocation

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
          <h1 className="text-3xl font-bold tracking-tight text-dark dark:text-gray-100">Where are you?</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Help us find restaurants near you</p>
        </div>

        {/* Preset Location Buttons */}
        <div className="space-y-3 mb-8">
          {PRESET_LOCATIONS.map((location) => (
            <motion.button
              key={location}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                setSelectedLocation(location)
                setShowCustomInput(false)
              }}
              className={`w-full py-4 px-4 rounded-full font-semibold transition-all duration-150 active:scale-95 ${
                !showCustomInput && selectedLocation === location
                  ? 'bg-accent text-white shadow-accent-glow'
                  : 'glass-sm dark:bg-gray-800/60 text-dark dark:text-gray-100 hover:border-accent/50'
              }`}
            >
              📍 {location}
            </motion.button>
          ))}
        </div>

        {/* Custom Location */}
        <div className="space-y-3">
          <button
            onClick={() => setShowCustomInput(!showCustomInput)}
            className={`w-full py-4 px-4 rounded-full font-semibold transition-all duration-150 active:scale-95 ${
              showCustomInput
                ? 'bg-accent text-white shadow-accent-glow'
                : 'glass-sm dark:bg-gray-800/60 text-dark dark:text-gray-100'
            }`}
          >
            ✏️ Enter custom location
          </button>

          {showCustomInput && (
            <motion.input
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              type="text"
              placeholder="e.g., Lapu-Lapu, Talisay"
              value={customLocation}
              onChange={(e) => setCustomLocation(e.target.value)}
              className="w-full px-4 py-4 glass dark:bg-gray-800/60 dark:border-accent/50 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-accent/50 dark:text-gray-100"
            />
          )}
        </div>
      </div>

      {/* Action Button */}
      <div className="fixed bottom-0 left-0 right-0 glass dark:bg-gray-900/80 border-t border-white/40 dark:border-gray-700/50 px-6 py-4 safe-area-pb">
        <button
          onClick={handleContinue}
          disabled={!finalLocation.trim()}
          className="w-full py-4 px-4 bg-accent text-white font-semibold rounded-full active:scale-95 transition-all duration-150 shadow-accent-glow disabled:opacity-50 disabled:shadow-none"
        >
          Next: Check allergies
        </button>
      </div>
    </motion.div>
  )
}
