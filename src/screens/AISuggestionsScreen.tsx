import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useApp } from '../context/AppContext'
import { Restaurant } from '../types'

export function AISuggestionsScreen() {
  const { state, dispatch } = useApp()
  const [displayedRestaurants, setDisplayedRestaurants] = useState<Restaurant[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (state.restaurants.length > 0) {
      const topRestaurants = state.restaurants.slice(0, 6)
      setDisplayedRestaurants(topRestaurants)
      setLoading(false)
    }
  }, [state.restaurants])

  const handleExploreMore = () => {
    dispatch({ type: 'SET_SCREEN', payload: 'swipe' })
  }

  const handleSelectRestaurant = (restaurant: Restaurant) => {
    dispatch({ type: 'SELECT_RESTAURANT', payload: restaurant.id })
  }

  if (loading) {
    return (
      <div className="fixed inset-0 bg-cream dark:bg-gray-900 flex flex-col items-center justify-center pb-20">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center px-6"
        >
          <div className="text-5xl mb-4 animate-bounce">✨</div>
          <h2 className="text-xl font-bold tracking-tight text-dark dark:text-gray-100 mb-2">AI is analyzing your craving...</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Finding perfect matches for you</p>
        </motion.div>
      </div>
    )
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
          <h1 className="text-3xl font-bold tracking-tight text-dark dark:text-gray-100">AI Suggestions</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
            Based on your craving for{' '}
            <span className="font-semibold text-accent">&quot;{state.prefs?.craving}&quot;</span>
          </p>
        </div>

        {/* Featured Card - Top Suggestion */}
        {displayedRestaurants.length > 0 && (
          <motion.button
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1 }}
            onClick={() => handleSelectRestaurant(displayedRestaurants[0])}
            className="mb-8 block w-full text-left rounded-2xl overflow-hidden glass dark:bg-gray-800/70 hover:shadow-xl active:scale-95 transition-all duration-200"
          >
            <div className="relative h-48 bg-gray-300 overflow-hidden">
              <img
                src={displayedRestaurants[0].photo}
                alt={displayedRestaurants[0].name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute top-3 left-3 bg-accent/90 backdrop-blur-sm text-white px-3 py-1 rounded-full text-xs font-bold shadow-sm">
                🤖 Top Match
              </div>
            </div>

            <div className="p-4 space-y-3">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-dark dark:text-gray-100">{displayedRestaurants[0].name}</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{displayedRestaurants[0].cuisine}</p>
              </div>

              <div className="flex items-center gap-4 flex-wrap">
                {displayedRestaurants[0].distance !== undefined && (
                  <div className="flex items-center gap-1">
                    <span>📍</span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">{displayedRestaurants[0].distance.toFixed(1)} km</span>
                  </div>
                )}
                {displayedRestaurants[0].rating && (
                  <div className="flex items-center gap-1">
                    <span className="text-yellow-400">⭐</span>
                    <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">{displayedRestaurants[0].rating.toFixed(1)}</span>
                  </div>
                )}
                <div className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                  {'💰'.repeat(displayedRestaurants[0].priceLevel)}
                </div>
              </div>

              {displayedRestaurants[0].matchReasons && displayedRestaurants[0].matchReasons.length > 0 && (
                <div className="glass-sm rounded-xl p-3 space-y-1 border-orange-200/30 dark:border-orange-900/30">
                  {displayedRestaurants[0].matchReasons.slice(0, 2).map((reason, idx) => (
                    <p key={idx} className="text-xs text-orange-700 dark:text-orange-300">
                      ✓ {reason}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </motion.button>
        )}

        {/* Other Suggestions */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold tracking-tight text-dark dark:text-gray-100 mb-4">Other Great Matches</h3>
          <div className="grid grid-cols-1 gap-3">
            {displayedRestaurants.slice(1).map((restaurant, idx) => (
              <motion.button
                key={restaurant.id}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.1 + idx * 0.05 }}
                onClick={() => handleSelectRestaurant(restaurant)}
                className="text-left p-4 glass-sm dark:bg-gray-800/70 rounded-2xl hover:shadow-md active:scale-95 transition-all duration-150 flex gap-4 card-lift"
              >
                <div className="relative w-24 h-24 rounded-xl overflow-hidden flex-shrink-0 bg-gray-300">
                  <img
                    src={restaurant.photo}
                    alt={restaurant.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="font-bold tracking-tight text-dark dark:text-gray-100 truncate">{restaurant.name}</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">{restaurant.cuisine}</p>

                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    {restaurant.distance !== undefined && (
                      <span className="text-xs glass-sm text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full">
                        📍 {restaurant.distance.toFixed(1)} km
                      </span>
                    )}
                    {restaurant.rating && (
                      <span className="text-xs glass-sm text-yellow-700 dark:text-yellow-300 px-2 py-0.5 rounded-full">
                        ⭐ {restaurant.rating.toFixed(1)}
                      </span>
                    )}
                  </div>

                  {restaurant.matchReasons && restaurant.matchReasons.length > 0 && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1">
                      ✓ {restaurant.matchReasons[0]}
                    </p>
                  )}
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      {/* Action Button */}
      <div className="fixed bottom-0 left-0 right-0 glass dark:bg-gray-800/80 border-t border-white/40 dark:border-gray-700/50 px-6 py-4 safe-area-pb">
        <button
          onClick={handleExploreMore}
          className="w-full py-4 px-4 bg-accent text-white font-semibold rounded-full active:scale-95 transition-all duration-150 shadow-accent-glow flex items-center justify-center gap-2"
        >
          <span>🔄</span>
          <span>Explore More</span>
        </button>
        <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-2">
          Swipe through unlimited suggestions based on your taste
        </p>
      </div>
    </motion.div>
  )
}
