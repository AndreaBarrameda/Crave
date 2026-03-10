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

    // Store location temporarily for craving screen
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
          <h1 className="text-3xl font-bold text-dark dark:text-gray-100">Where are you located?</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">Help us find restaurants near you</p>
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
              className={`w-full py-4 px-4 rounded-xl font-semibold transition-all ${
                !showCustomInput && selectedLocation === location
                  ? 'bg-accent text-white'
                  : 'bg-white dark:bg-gray-800 text-dark dark:text-gray-100 border-2 border-gray-200 dark:border-gray-600 hover:border-accent'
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
            className={`w-full py-4 px-4 rounded-xl font-semibold transition-all ${
              showCustomInput
                ? 'bg-accent text-white'
                : 'bg-white dark:bg-gray-800 text-dark dark:text-gray-100 border-2 border-gray-200 dark:border-gray-600 hover:border-accent'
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
              className="w-full px-4 py-4 bg-white dark:bg-gray-800 border-2 border-accent rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-accent/50 dark:text-gray-100"
            />
          )}
        </div>
      </div>

      {/* Action Button */}
      <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 px-6 py-4 safe-area-pb">
        <button
          onClick={handleContinue}
          disabled={!finalLocation.trim()}
          className="w-full py-4 px-4 bg-accent text-white font-semibold rounded-xl active:scale-95 transition-transform disabled:opacity-50"
        >
          Next: Check allergies
        </button>
      </div>
    </motion.div>
  )
}
