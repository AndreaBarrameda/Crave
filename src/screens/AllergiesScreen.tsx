import { useState } from 'react'
import { motion } from 'framer-motion'
import { useApp } from '../context/AppContext'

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
  const { dispatch } = useApp()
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
    if (selectedAllergies.length > 0) {
      localStorage.setItem('tm_allergies', JSON.stringify(selectedAllergies))
    }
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
          <h1 className="text-3xl font-bold tracking-tight text-dark dark:text-gray-100">Any allergies?</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">We'll help you avoid those foods</p>
        </div>

        {/* Quick Allergen Picks */}
        <div className="mb-8">
          <p className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-3">Common allergens</p>
          <div className="flex flex-wrap gap-2">
            {COMMON_ALLERGENS.map((allergen) => (
              <button
                key={allergen.name}
                onClick={() => handleToggleAllergen(allergen.name)}
                className={`px-4 py-2.5 rounded-full font-medium text-sm transition-all duration-150 active:scale-95 ${
                  selectedAllergies.includes(allergen.name)
                    ? 'bg-accent text-white shadow-sm shadow-accent/30'
                    : 'glass-sm text-gray-700 dark:text-gray-200 hover:border-accent/40 hover:text-accent'
                }`}
              >
                {allergen.emoji} {allergen.label}
              </button>
            ))}
          </div>
        </div>

        {/* Custom Allergen Input */}
        <div className="mb-6">
          <p className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-3">Other allergies</p>
          <div className="flex gap-2">
            <input
              type="text"
              value={customAllergy}
              onChange={(e) => setCustomAllergy(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddCustom()}
              placeholder="e.g., coconut, mustard..."
              className="flex-1 px-4 py-2.5 glass-sm dark:bg-gray-800/60 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-accent/50 dark:text-gray-100"
            />
            <button
              onClick={handleAddCustom}
              className="px-5 py-2.5 bg-accent text-white rounded-full font-medium text-sm active:scale-95 transition-all duration-150"
            >
              Add
            </button>
          </div>
        </div>

        {/* Selected Allergies */}
        {selectedAllergies.length > 0 && (
          <div className="mb-8">
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-3">Selected allergies</p>
            <div className="flex flex-wrap gap-2">
              {selectedAllergies.map((allergen) => (
                <div
                  key={allergen}
                  className="bg-red-100/80 dark:bg-red-900/40 backdrop-blur-sm text-red-700 dark:text-red-200 px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2 border border-red-200/50"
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

        {selectedAllergies.length === 0 && (
          <button
            onClick={handleContinue}
            className="text-sm text-gray-400 dark:text-gray-500 mt-auto hover:text-accent transition-colors"
          >
            Skip for now
          </button>
        )}
      </div>

      {/* Action Button */}
      <div className="fixed bottom-0 left-0 right-0 glass dark:bg-gray-900/80 border-t border-white/40 dark:border-gray-700/50 px-6 py-4 safe-area-pb">
        <button
          onClick={handleContinue}
          className="w-full py-4 px-4 bg-accent text-white font-semibold rounded-full active:scale-95 transition-all duration-150 shadow-accent-glow"
        >
          Continue →
        </button>
      </div>
    </motion.div>
  )
}
