import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useApp } from '../context/AppContext'
import { Logo } from '../components/Logo'
import { Food } from '../types'
import { generateFoodRecommendations, categorizeFoods } from '../services/foodService'

const CRAVING_TAGS = [
  '🌶 Spicy', '🍰 Dessert', '🧆 Savory', '🥗 Light',
  '🍲 Comfort food', '🔥 Grilled', '🦐 Seafood', '🍜 Noodles',
  '🍔 Fast food', '🍣 Sushi', '🥞 Breakfast', '🍕 Pizza',
  '☕ Coffee', '🧋 Milk Tea', '🍦 Ice Cream', '🥐 Pastry', '🥤 Smoothie'
]

export function FeedScreen() {
  const { state, dispatch } = useApp()
  const [foods, setFoods] = useState<Food[]>([])
  const [loading, setLoading] = useState(false)
  const [showCravingDrawer, setShowCravingDrawer] = useState(false)
  const [cravingInput, setCravingInput] = useState(state.prefs?.craving ?? '')

  // Generate food recommendations when restaurants or preferences change
  useEffect(() => {
    if (state.restaurants.length > 0 && (state.prefs || state.flavorVector)) {
      setLoading(true)
      generateFoodRecommendations(state.restaurants, state.prefs, state.flavorVector)
        .then(setFoods)
        .finally(() => setLoading(false))
    }
  }, [state.restaurants, state.prefs, state.flavorVector])

  const categories = categorizeFoods(foods)
  const heroFood = categories.featured[0]

  const handleFoodClick = (food: Food) => {
    // Navigate to restaurant detail with the food context
    dispatch({ type: 'SELECT_RESTAURANT', payload: food.restaurantId })
  }

  const handleCravingSubmit = () => {
    if (!cravingInput.trim()) return
    dispatch({
      type: 'SET_PREFS',
      payload: {
        ...(state.prefs ?? { mood: 'Discovery', cuisine: 'Mixed', groupSize: 'small', location: 'Cebu' }),
        craving: cravingInput.toLowerCase().trim(),
      },
    })
    setShowCravingDrawer(false)
  }

  const handleTagClick = (tag: string) => {
    const tagText = tag.replace(/^[^\s]+ /, '') // Remove emoji
    setCravingInput(tagText)
  }

  const renderFoodCard = (food: Food) => (
    <button
      key={food.id}
      onClick={() => handleFoodClick(food)}
      className="flex-shrink-0 w-36 h-52 rounded-xl overflow-hidden glass-sm card-lift flex flex-col"
      title={food.matchReasons?.[0] ? `✨ ${food.matchReasons[0]}` : undefined}
    >
      {/* Food Photo */}
      <div className="relative h-28 bg-gray-300 overflow-hidden">
        <img src={food.photo} alt={food.name} className="w-full h-full object-cover" />
        {/* Open Status Badge */}
        {food.isOpen !== undefined && (
          <div className={`absolute top-1 right-1 text-xs font-bold px-1.5 py-0.5 rounded-full ${
            food.isOpen
              ? 'bg-green-500/90 text-white'
              : 'bg-red-500/90 text-white'
          }`}>
            {food.isOpen ? '🟢' : '🔴'}
          </div>
        )}
      </div>

      {/* Food Info */}
      <div className="p-2 flex-1 flex flex-col justify-between">
        <div>
          <p className="text-xs font-bold text-dark dark:text-gray-100 truncate">{food.name}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{food.restaurantName}</p>
        </div>

        {/* Tags/Badges */}
        <div className="space-y-1">
          <div className="flex flex-wrap gap-1">
            {food.isSpicy && <span className="text-xs bg-red-100 text-red-700 px-1.5 py-0.5 rounded">🌶</span>}
            {food.isVegetarian && <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded">🥗</span>}
            {food.rating && (
              <span className="text-xs bg-yellow-100 text-yellow-700 px-1.5 py-0.5 rounded">⭐ {food.rating.toFixed(1)}</span>
            )}
          </div>
          {/* Short Reason Badge */}
          {food.shortReason && (
            <p className="text-xs bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 px-1.5 py-0.5 rounded line-clamp-1">
              ✨ {food.shortReason}
            </p>
          )}
          {/* Distance Badge */}
          {food.distance !== undefined && (
            <p className="text-xs text-gray-500 dark:text-gray-400">📍 {food.distance.toFixed(1)} km</p>
          )}
        </div>
      </div>
    </button>
  )

  const renderCategoryRow = (label: string, emoji: string, items: Food[]) => {
    if (items.length === 0) return null

    return (
      <div key={label} className="space-y-2">
        <h3 className="font-semibold text-dark dark:text-gray-100 px-6 flex items-center gap-2">
          <span>{emoji}</span>
          <span>{label}</span>
        </h3>
        <div className="flex gap-3 overflow-x-auto pb-2 px-6">
          {items.map((food) => renderFoodCard(food))}
        </div>
      </div>
    )
  }

  return (
    <div className="w-screen h-screen overflow-y-auto pb-20 bg-cream dark:bg-gray-900">
      {/* Header */}
      <div className="sticky top-0 z-10 glass-strong dark:bg-gray-900/85 border-b border-white/40 dark:border-gray-700/50 px-6 py-4 flex items-center justify-between">
        <Logo variant="full" size="sm" />
        <div className="flex items-center gap-3">
          {/* Craving Chip or Button */}
          {state.prefs?.craving ? (
            <button
              onClick={() => {
                setCravingInput(state.prefs?.craving ?? '')
                setShowCravingDrawer(true)
              }}
              className="text-xs glass-sm bg-orange-50/80 text-accent px-3 py-2 rounded-full font-medium truncate max-w-[120px] hover:opacity-80 transition-opacity cursor-pointer"
            >
              {state.prefs.craving}
            </button>
          ) : (
            <button
              onClick={() => {
                setCravingInput('')
                setShowCravingDrawer(true)
              }}
              className="text-xs glass-sm bg-orange-50/80 text-accent px-3 py-2 rounded-full font-medium hover:opacity-80 transition-opacity cursor-pointer"
            >
              + Craving?
            </button>
          )}
          {/* Profile Button */}
          <button
            onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'profile' })}
            className="text-2xl hover:opacity-80 transition-opacity"
          >
            {state.profile.avatarEmoji}
          </button>
        </div>
      </div>

      <div className="px-6 space-y-6 py-6">
        {/* Perfect Match Entry */}
        <button
          onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'perfect-match' })}
          className="w-full flex items-center gap-3 glass border-rose-200/50 dark:border-rose-800/40 rounded-2xl px-4 py-3 text-left hover:opacity-90 transition-opacity card-lift"
        >
          <span className="text-2xl">❤️</span>
          <div className="flex-1">
            <p className="font-bold text-sm text-rose-700 dark:text-rose-300">Perfect Match</p>
            <p className="text-xs text-rose-500 dark:text-rose-400">Find exactly what you're craving</p>
          </div>
          <span className="text-rose-400 dark:text-rose-500">→</span>
        </button>

        {/* Hero Card - Featured Food */}
        {heroFood && (
          <button
            onClick={() => handleFoodClick(heroFood)}
            className="block w-full text-left rounded-2xl overflow-hidden glass-sm card-lift"
          >
            <div className="relative">
              <img
                src={heroFood.photo}
                alt={heroFood.name}
                className="w-full h-56 object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                <h2 className="text-2xl font-bold">{heroFood.name}</h2>
                <p className="text-sm text-gray-200 mt-1">{heroFood.restaurantName}</p>
                {heroFood.traitPills && heroFood.traitPills.length > 0 && (
                  <div className="flex gap-2 mt-2">
                    {heroFood.traitPills.map((pill, idx) => (
                      <span key={idx} className="text-xs bg-white/25 px-2 py-1 rounded-full font-medium">
                        {pill}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Action Card */}
            <div className="p-4 space-y-3 glass-sm rounded-b-2xl">
              <div className="flex items-center gap-2 flex-wrap">
                {heroFood.isSpicy && (
                  <span className="inline-block bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-medium">
                    🌶 Spicy
                  </span>
                )}
                {heroFood.isVegetarian && (
                  <span className="inline-block bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-medium">
                    🥗 Vegetarian
                  </span>
                )}
                {heroFood.rating && (
                  <span className="inline-block bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-xs font-medium">
                    ⭐ {heroFood.rating.toFixed(1)}
                  </span>
                )}
                {heroFood.price && (
                  <span className="inline-block bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs font-medium">
                    {'$'.repeat(heroFood.price)}
                  </span>
                )}
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  handleFoodClick(heroFood)
                }}
                className="w-full py-3 bg-accent text-white font-semibold rounded-full active:scale-95 transition-all duration-150 shadow-accent-glow text-sm"
              >
                View at Restaurant
              </button>
            </div>
          </button>
        )}

        {/* Food Categories */}
        {foods.length > 0 ? (
          <div className="space-y-6">
            {renderCategoryRow('🔥 Top Rated', '🔥', categories.trending)}
            {categories.openNow.length > 0 && renderCategoryRow('🟢 Open Now', '🟢', categories.openNow)}
            {categories.nearYou.length > 0 && renderCategoryRow('📍 Near You', '📍', categories.nearYou)}
            {categories.spicy.length > 0 && renderCategoryRow('🌶 Spicy Picks', '🌶', categories.spicy)}
            {categories.vegetarian.length > 0 && renderCategoryRow('🥗 Vegetarian', '🥗', categories.vegetarian)}
            {categories.desserts.length > 0 && renderCategoryRow('🍰 Desserts', '🍰', categories.desserts)}
            {categories.breakfast.length > 0 && renderCategoryRow('🥞 Breakfast', '🥞', categories.breakfast)}
            {categories.fastFood.length > 0 && renderCategoryRow('🍔 Fast Food', '🍔', categories.fastFood)}
            {categories.salads.length > 0 && renderCategoryRow('🥗 Salads', '🥗', categories.salads)}
            {categories.coffee.length > 0 && renderCategoryRow('☕ Coffee & Café', '☕', categories.coffee)}
            {categories.milkTea.length > 0 && renderCategoryRow('🧋 Milk Tea & Boba', '🧋', categories.milkTea)}
            {categories.iceCream.length > 0 && renderCategoryRow('🍦 Ice Cream', '🍦', categories.iceCream)}
            {categories.pastries.length > 0 && renderCategoryRow('🥐 Pastries & Bread', '🥐', categories.pastries)}
            {categories.smoothies.length > 0 && renderCategoryRow('🥤 Smoothies & Juice', '🥤', categories.smoothies)}
            {state.prefs?.craving && renderCategoryRow(`💭 Based on "${state.prefs.craving}"`, '💭', categories.byCraving)}
          </div>
        ) : loading ? (
          <div className="text-center py-12">
            <p className="text-gray-600 dark:text-gray-400 text-sm">Loading delicious options...</p>
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              Complete your preferences to see food recommendations
            </p>
            <button
              onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'ai-chat' })}
              className="mt-4 px-4 py-2 bg-accent text-white font-semibold rounded-lg hover:opacity-90 transition-opacity text-sm"
            >
              Tell us your cravings
            </button>
          </div>
        )}
      </div>

      {/* Craving Drawer */}
      <AnimatePresence>
        {showCravingDrawer && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCravingDrawer(false)}
              className="fixed inset-0 bg-black/40 z-40"
            />

            {/* Drawer Panel */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 20, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 glass-strong rounded-t-3xl p-6 z-50 max-h-[80vh] overflow-y-auto"
            >
              <div className="space-y-4">
                {/* Header */}
                <div>
                  <h3 className="text-lg font-bold text-dark dark:text-gray-100">What are you craving?</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Pick a tag or type your own</p>
                </div>

                {/* Textarea */}
                <textarea
                  value={cravingInput}
                  onChange={(e) => setCravingInput(e.target.value)}
                  placeholder="e.g., something spicy, comfort food, sushi..."
                  className="w-full px-4 py-3 glass rounded-xl text-dark dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-accent/50"
                  rows={3}
                />

                {/* Quick-Pick Tags */}
                <div>
                  <p className="text-xs font-semibold text-gray-600 dark:text-gray-300 mb-2">Quick picks:</p>
                  <div className="flex flex-wrap gap-2">
                    {CRAVING_TAGS.map((tag) => (
                      <button
                        key={tag}
                        onClick={() => handleTagClick(tag)}
                        className="text-xs px-3 py-2 glass-sm text-dark dark:text-gray-100 rounded-full hover:opacity-80 transition-opacity font-medium active:scale-95"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  onClick={handleCravingSubmit}
                  disabled={!cravingInput.trim()}
                  className="w-full py-3 bg-accent text-white font-semibold rounded-full hover:opacity-90 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 shadow-accent-glow text-sm"
                >
                  Find food ✨
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
