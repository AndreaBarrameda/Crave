import { useState } from 'react'
import { motion } from 'framer-motion'
import { useApp } from '../context/AppContext'
import { fetchRestaurantsByLocation, scoreRestaurantsByFlavor } from '../services/restaurantService'
import { parseFlavorFromText } from '../services/openaiService'

export function PreferenceScreen() {
  const { dispatch, state } = useApp()
  const [cravingText, setCravingText] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const currentLocation = localStorage.getItem('tm_temp_location') || state.prefs?.location || 'Cebu'

  const handleFindFood = async () => {
    if (!cravingText.trim()) return

    setIsLoading(true)

    try {
      const flavorVector = await parseFlavorFromText(cravingText, currentLocation)
      const allRestaurants = await fetchRestaurantsByLocation(currentLocation, cravingText)
      const scoredRestaurants = scoreRestaurantsByFlavor(allRestaurants, flavorVector, cravingText)

      dispatch({ type: 'SET_FLAVOR_VECTOR', payload: flavorVector })
      dispatch({ type: 'SET_RESTAURANTS', payload: scoredRestaurants })
      dispatch({
        type: 'SET_PREFS',
        payload: {
          mood: 'Discovery',
          craving: cravingText.toLowerCase(),
          cuisine: 'Mixed',
          groupSize: 'small',
          location: currentLocation,
          flavorVector,
        },
      })
      localStorage.removeItem('tm_temp_location')
    } catch (error) {
      console.error('Error:', error)
      const allRestaurants = await fetchRestaurantsByLocation(currentLocation, cravingText)
      const scoredRestaurants = scoreRestaurantsByFlavor(allRestaurants, {
        tastes: ['Salty/Savory'],
        textures: ['Crispy'],
        profiles: ['Light/Clean'],
        location: currentLocation,
        groupSize: 'small',
      }, cravingText)
      dispatch({ type: 'SET_RESTAURANTS', payload: scoredRestaurants })
      dispatch({
        type: 'SET_PREFS',
        payload: {
          mood: 'Discovery',
          craving: cravingText.toLowerCase(),
          cuisine: 'Mixed',
          groupSize: 'small',
          location: currentLocation,
        },
      })
      localStorage.removeItem('tm_temp_location')
    } finally {
      setIsLoading(false)
    }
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
          <h1 className="text-3xl font-bold tracking-tight text-dark dark:text-gray-100">What are you craving?</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
            Searching near <span className="font-semibold text-accent">{currentLocation}</span>
          </p>
        </div>

        {/* Craving Input */}
        <div className="flex-1">
          <textarea
            value={cravingText}
            onChange={(e) => setCravingText(e.target.value)}
            placeholder="e.g., spicy Japanese food, light salad, comfort food..."
            className="w-full px-4 py-4 glass dark:bg-gray-800/70 dark:border-gray-600/50 rounded-2xl text-base focus:outline-none focus:ring-2 focus:ring-accent/50 resize-none h-40 dark:text-gray-100"
          />
        </div>
      </div>

      {/* Action Button */}
      <div className="fixed bottom-0 left-0 right-0 glass dark:bg-gray-900/80 border-t border-white/40 dark:border-gray-700/50 px-6 py-4 safe-area-pb">
        <button
          onClick={handleFindFood}
          disabled={!cravingText.trim() || isLoading}
          className="w-full py-4 px-4 bg-accent text-white font-semibold rounded-full active:scale-95 transition-all duration-150 shadow-accent-glow disabled:opacity-50 disabled:shadow-none"
        >
          {isLoading ? '🔍 Finding matches...' : '✨ Find Restaurants'}
        </button>
      </div>
    </motion.div>
  )
}
