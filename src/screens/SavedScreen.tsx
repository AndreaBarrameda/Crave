import { motion } from 'framer-motion'
import { useApp } from '../context/AppContext'

export function SavedScreen() {
  const { state, dispatch } = useApp()

  const likedRestaurants = state.restaurants.filter((r) => state.likedIds.has(r.id))

  if (likedRestaurants.length === 0) {
    return (
      <div className="fixed inset-0 bg-cream dark:bg-gray-900 flex flex-col items-center justify-center pb-20">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="glass rounded-3xl py-12 mx-4 text-center px-6"
        >
          <div className="text-6xl mb-4">🔖</div>
          <h2 className="text-2xl font-bold tracking-tight text-dark dark:text-gray-100 mb-2">No saved yet</h2>
          <p className="text-gray-400 dark:text-gray-500">Start swiping to build your saved list!</p>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-cream dark:bg-gray-900 pt-12 px-4 pb-32">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight text-dark dark:text-gray-100 mb-8">Saved ({likedRestaurants.length})</h1>

        <div className="grid grid-cols-1 gap-4">
          {likedRestaurants.map((restaurant, idx) => (
            <motion.button
              key={restaurant.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              onClick={() => dispatch({ type: 'SELECT_RESTAURANT', payload: restaurant.id })}
              className="text-left glass-sm rounded-2xl overflow-hidden card-lift active:scale-95 flex h-28"
            >
              {/* Photo */}
              <div className="w-24 h-24 flex-shrink-0 bg-gray-200 overflow-hidden">
                <img
                  src={restaurant.photo}
                  alt={restaurant.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    ;(e.target as HTMLImageElement).style.display = 'none'
                  }}
                />
              </div>

              {/* Info */}
              <div className="flex-1 p-4 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-dark dark:text-gray-100">{restaurant.name}</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{restaurant.cuisine}</p>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <span className="text-yellow-400 text-sm">⭐</span>
                    <span className="text-xs font-medium text-dark dark:text-gray-100">{restaurant.rating.toFixed(1)}</span>
                  </div>
                  <span className="text-xs text-gray-400 dark:text-gray-500">{restaurant.distance.toFixed(1)} km</span>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  )
}
