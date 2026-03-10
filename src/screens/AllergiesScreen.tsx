import { useState } from 'react'
import { motion } from 'framer-motion'
import { useApp } from '../context/AppContext'

// Get location from temporary storage or use default
const currentLocation = localStorage.getItem('tm_temp_location') || 'Cebu'

const COMMON_ALLERGENS = [
  { emoji: '🥜', label: 'Peanuts', name: 'Peanuts' },
  { emoji: '🌰', label: 'Tree Nuts', name: 'Tree Nuts' },
  { emoji: '🥛', label: 'Dairy', name: 'Dairy' },
  { emoji: '🌾', label: 'Gluten', name: 'Gluten' },
  { emoji: '🐚', label: 'Shellfish', name: 'Shellfish' },
  { emoji: '🐟', label: 'Fish', name: 'Fish' },
  { emoji: '🥚', label: 'Eggs', name: 'Eggs' },
  { emoji: '🌱', label: 'Soy', name: 'Soy' },
  { emoji: '🫐', label: 'Sesame', name: 'Sesame' },
  { emoji: '🧅', label: 'Garlic', name: 'Garlic' },
  { emoji: '🌶️', label: 'Spicy', name: 'Spicy' },
  { emoji: '🥒', label: 'Pickled', name: 'Pickled' },
]

export function AllergiesScreen() {
  const { dispatch, state } = useApp()
  const [selectedAllergies, setSelectedAllergies] = useState<string[]>([])
  const [customAllergy, setCustomAllergy] = useState('')

  const handleToggleAllergen = (allergen: string) => {
    setSelectedAllergies((prev) =>
      prev.includes(allergen) ? prev.filter((a) => a !== allergen) : [...prev, allergen]
    )
  }

  const handleAddCustom = () => {
    if (customAllergy.trim() && !selectedAllergies.includes(customAllergy.trim())) {
      setSelectedAllergies((prev) => [...prev, customAllergy.trim()])
      setCustomAllergy('')
    }
  }

  const handleRemoveCustom = (allergen: string) => {
    setSelectedAllergies((prev) => prev.filter((a) => a !== allergen))
  }

  const handleContinue = () => {
    // Store allergies in localStorage
    if (selectedAllergies.length > 0) {
      localStorage.setItem('tm_allergies', JSON.stringify(selectedAllergies))
    }

    // Move to craving screen (allergies will be stored via localStorage)
    dispatch({ type: 'SET_SCREEN', payload: 'craving' })
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="w-screen h-screen flex flex-col bg-cream dark:bg-gray-900 overflow-hidden"
    >
      <div className="px-6 py-6 flex flex-col flex-1 overflow-y-auto pb-24">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-dark dark:text-gray-100">Do you have any allergies?</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            We'll help you avoid those foods
          </p>
        </div>

        {/* Quick Allergen Picks */}
        <div className="mb-8">
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Common allergens</p>
          <div className="flex flex-wrap gap-2">
            {COMMON_ALLERGENS.map((allergen) => (
              <button
                key={allergen.name}
                onClick={() => handleToggleAllergen(allergen.name)}
                className={`px-4 py-2 rounded-full font-medium transition-all active:scale-95 ${
                  selectedAllergies.includes(allergen.name)
                    ? 'bg-accent text-white shadow-md'
                    : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-600'
                }`}
              >
                {allergen.emoji} {allergen.label}
              </button>
            ))}
          </div>
        </div>

        {/* Custom Allergen Input */}
        <div className="mb-6">
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Other allergies</p>
          <div className="flex gap-2">
            <input
              type="text"
              value={customAllergy}
              onChange={(e) => setCustomAllergy(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddCustom()}
              placeholder="e.g., coconut, mustard..."
              className="flex-1 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-accent dark:text-gray-100"
            />
            <button
              onClick={handleAddCustom}
              className="px-4 py-2 bg-accent text-white rounded-lg font-medium active:scale-95 transition-transform"
            >
              Add
            </button>
          </div>
        </div>

        {/* Selected Allergies */}
        {selectedAllergies.length > 0 && (
          <div className="mb-8">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Selected allergies</p>
            <div className="flex flex-wrap gap-2">
              {selectedAllergies.map((allergen) => (
                <div
                  key={allergen}
                  className="bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-100 px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2"
                >
                  {allergen}
                  <button
                    onClick={() => handleRemoveCustom(allergen)}
                    className="ml-1 hover:opacity-70 transition-opacity"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Skip Option */}
        <button
          onClick={handleContinue}
          className="text-sm text-gray-500 dark:text-gray-400 mt-auto"
        >
          {selectedAllergies.length === 0 ? 'Skip for now' : ''}
        </button>
      </div>

      {/* Action Button */}
      <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 px-6 py-4 safe-area-pb">
        <button
          onClick={handleContinue}
          className="w-full py-4 px-4 bg-accent text-white font-semibold rounded-xl active:scale-95 transition-transform"
        >
          Continue →
        </button>
      </div>
    </motion.div>
  )
}
