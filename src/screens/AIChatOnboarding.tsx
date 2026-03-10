import { useState } from 'react'
import { motion } from 'framer-motion'
import { useApp } from '../context/AppContext'
import { fetchRestaurantsByLocation, scoreRestaurantsByFlavor } from '../services/restaurantService'
import { parseFlavorFromText } from '../services/openaiService'

export function PreferenceScreen() {
  const { dispatch, state } = useApp()
  const [cravingText, setCravingText] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  // Get location from temporary storage or use default
  const currentLocation = localStorage.getItem('tm_temp_location') || state.prefs?.location || 'Cebu'

  const handleFindFood = async () => {
    if (!cravingText.trim()) return

    setIsLoading(true)

    try {
      // Parse craving text using AI to create accurate flavor vector
      const flavorVector = await parseFlavorFromText(cravingText, currentLocation)

      // Fetch restaurants from selected location with cuisine keyword
      const allRestaurants = await fetchRestaurantsByLocation(currentLocation, cravingText)

      // Score restaurants by AI-parsed flavor match + cuisine detection
      const scoredRestaurants = scoreRestaurantsByFlavor(allRestaurants, flavorVector, cravingText)

      // Set state for infinite loop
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
      // Clean up temporary location
      localStorage.removeItem('tm_temp_location')
      // SET_PREFS automatically transitions to 'ai-suggestions' screen
    } catch (error) {
      console.error('Error:', error)
      // Fallback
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
          <h1 className="text-3xl font-bold text-dark dark:text-gray-100">What are you craving?</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            Searching near <span className="font-semibold text-accent">{currentLocation}</span>
          </p>
        </div>

        {/* Craving Input */}
        <div className="flex-1">
          <textarea
            value={cravingText}
            onChange={(e) => setCravingText(e.target.value)}
            placeholder="e.g., spicy Japanese food, light salad, comfort food..."
            className="w-full px-4 py-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-accent resize-none h-40 dark:text-gray-100"
          />
        </div>
      </div>

      {/* Action Button */}
      <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 px-6 py-4 safe-area-pb">
        <button
          onClick={handleFindFood}
          disabled={!cravingText.trim() || isLoading}
          className="w-full py-4 px-4 bg-accent text-white font-semibold rounded-xl active:scale-95 transition-transform disabled:opacity-50"
        >
          {isLoading ? '🔍 Finding matches...' : '✨ Find Restaurants'}
        </button>
      </div>
    </motion.div>
  )
}
