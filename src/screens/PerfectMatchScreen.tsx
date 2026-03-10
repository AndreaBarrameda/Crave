import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useApp } from '../context/AppContext'
import { Protein, Cuisine } from '../types'
import { generateDishExamples, GeneratedDishFromAI } from '../services/openaiService'
import { proteinOptions, perfectMatchCuisineOptions } from '../data/options'
import { findRestaurantsForAIDish } from '../services/foodService'

type WizardStep = 'protein' | 'cuisine' | 'dishes' | 'results'

interface WizardState {
  step: WizardStep
  selectedProtein?: Protein
  selectedCuisine?: Cuisine
  generatedDishes?: GeneratedDishFromAI[]
  selectedDish?: GeneratedDishFromAI
  resultRestaurants?: any[]
  bestRestaurant?: any
  loading: boolean
  error?: string
}

export function PerfectMatchScreen() {
  const { state, dispatch } = useApp()
  const [wizard, setWizard] = useState<WizardState>({
    step: 'protein',
    loading: false,
  })

  const goToStep = (step: WizardStep) => {
    setWizard((w) => ({ ...w, step, error: undefined }))
  }

  const handleProteinSelect = (protein: Protein) => {
    setWizard((w) => ({ ...w, selectedProtein: protein }))
  }

  const handleProteinJump = () => {
    if (!wizard.selectedProtein) return

    // Find restaurants serving this protein
    const restaurants = findRestaurantsForAIDish(
      state.restaurants,
      {
        name: `${wizard.selectedProtein} dishes`,
        cuisine: '',
        flavor_profile: '',
        protein: wizard.selectedProtein,
      },
      state.prefs,
      state.prefs?.lat && state.prefs?.lng ? { lat: state.prefs.lat, lng: state.prefs.lng } : undefined
    )

    setWizard((w) => ({
      ...w,
      step: 'results',
      resultRestaurants: restaurants,
      bestRestaurant: restaurants[0],
    }))
  }

  const handleCuisineSelect = (cuisine: Cuisine) => {
    setWizard((w) => ({ ...w, selectedCuisine: cuisine }))
  }

  const handleCuisineJump = () => {
    if (!wizard.selectedProtein || !wizard.selectedCuisine) return

    // Find restaurants serving this protein + cuisine combo
    const restaurants = findRestaurantsForAIDish(
      state.restaurants,
      {
        name: `${wizard.selectedProtein} ${wizard.selectedCuisine}`,
        cuisine: wizard.selectedCuisine,
        flavor_profile: '',
        protein: wizard.selectedProtein,
      },
      state.prefs,
      state.prefs?.lat && state.prefs?.lng ? { lat: state.prefs.lat, lng: state.prefs.lng } : undefined
    )

    setWizard((w) => ({
      ...w,
      step: 'results',
      resultRestaurants: restaurants,
      bestRestaurant: restaurants[0],
    }))
  }

  const handleContinueToDishes = async () => {
    if (!wizard.selectedProtein || !wizard.selectedCuisine) return

    setWizard((w) => ({ ...w, loading: true }))
    try {
      const dishes = await generateDishExamples(
        wizard.selectedProtein,
        wizard.selectedCuisine,
        state.flavorVector
      )
      setWizard((w) => ({
        ...w,
        step: 'dishes',
        generatedDishes: dishes,
        loading: false,
      }))
    } catch (error) {
      setWizard((w) => ({
        ...w,
        error: 'Failed to generate dishes. Using fallbacks.',
        generatedDishes: [],
        loading: false,
      }))
    }
  }

  const handleDishSelect = (dish: GeneratedDishFromAI) => {
    if (!wizard.selectedProtein || !wizard.selectedCuisine) return

    // Find restaurants serving this AI-recommended dish
    const restaurants = findRestaurantsForAIDish(
      state.restaurants,
      {
        name: dish.name,
        cuisine: wizard.selectedCuisine,
        flavor_profile: dish.flavor_profile,
        protein: wizard.selectedProtein,
      },
      state.prefs,
      state.prefs?.lat && state.prefs?.lng ? { lat: state.prefs.lat, lng: state.prefs.lng } : undefined
    )

    setWizard((w) => ({
      ...w,
      step: 'results',
      selectedDish: dish,
      resultRestaurants: restaurants,
      bestRestaurant: restaurants[0],
    }))
  }

  const handleSkipDishes = () => {
    if (!wizard.selectedProtein || !wizard.selectedCuisine) return
    handleCuisineJump()
  }

  const handleNewSearch = () => {
    setWizard({ step: 'protein', loading: false })
  }

  const handleViewDetails = (restaurant: any) => {
    // Set selected restaurant and navigate to detail view
    dispatch({ type: 'SELECT_RESTAURANT', payload: restaurant.id })
    dispatch({ type: 'SET_SCREEN', payload: 'detail' })
  }

  return (
    <div className="fixed inset-0 bg-cream dark:bg-gray-900 overflow-y-auto pb-20">
      {/* Header */}
      <div className="sticky top-0 glass-strong border-b border-white/50 px-6 py-4 z-40">
        <div className="flex items-center gap-3">
          <span className="text-2xl animate-float">❤️</span>
          <div>
            <h1 className="text-xl font-bold text-dark dark:text-white tracking-tight">Perfect Match</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">Find exactly what you're craving</p>
          </div>
        </div>
      </div>

      <div className="px-6 py-8">
        <AnimatePresence mode="wait">
          {/* Step 1: Protein Selection */}
          {wizard.step === 'protein' && (
            <motion.div
              key="step-protein"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div>
                <h2 className="text-lg font-bold text-dark dark:text-white mb-4">What protein sounds good?</h2>
                <div className="grid grid-cols-2 gap-3">
                  {proteinOptions.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => handleProteinSelect(option.value as Protein)}
                      className={`p-4 rounded-2xl transition-all ${
                        wizard.selectedProtein === option.value
                          ? 'glass-strong ring-2 ring-accent scale-105'
                          : 'glass-sm hover:shadow-lg'
                      }`}
                    >
                      <span className="text-3xl block mb-2">{option.emoji}</span>
                      <span className="text-sm font-semibold text-dark dark:text-white">{option.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {wizard.selectedProtein && (
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => goToStep('cuisine')}
                    className="flex-1 py-3 bg-accent text-white rounded-full font-semibold shadow-accent-glow active:scale-95 transition-all"
                  >
                    Continue to Cuisine →
                  </button>
                  <button
                    onClick={handleProteinJump}
                    className="flex-1 py-3 glass-strong rounded-full font-semibold active:scale-95 transition-all text-dark dark:text-white"
                  >
                    Skip to Results
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {/* Step 2: Cuisine Selection */}
          {wizard.step === 'cuisine' && (
            <motion.div
              key="step-cuisine"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div>
                <h2 className="text-lg font-bold text-dark dark:text-white mb-4">
                  {wizard.selectedProtein} — Which cuisine?
                </h2>
                <div className="grid grid-cols-2 gap-3">
                  {perfectMatchCuisineOptions.map((cuisine) => (
                    <button
                      key={cuisine}
                      onClick={() => handleCuisineSelect(cuisine as Cuisine)}
                      className={`p-3 rounded-xl text-sm font-semibold transition-all ${
                        wizard.selectedCuisine === cuisine
                          ? 'glass-strong ring-2 ring-accent'
                          : 'glass-sm hover:shadow-lg'
                      }`}
                    >
                      {cuisine}
                    </button>
                  ))}
                </div>
              </div>

              {wizard.selectedCuisine && (
                <div className="flex gap-3 flex-col pt-4">
                  <button
                    onClick={handleContinueToDishes}
                    disabled={wizard.loading}
                    className="py-3 bg-accent text-white rounded-full font-semibold shadow-accent-glow active:scale-95 transition-all disabled:opacity-50"
                  >
                    {wizard.loading ? 'Loading dishes...' : 'See Dish Examples →'}
                  </button>
                  <button
                    onClick={handleCuisineJump}
                    className="py-3 glass-strong rounded-full font-semibold active:scale-95 transition-all text-dark dark:text-white"
                  >
                    Find Restaurants Now
                  </button>
                  <button
                    onClick={() => goToStep('protein')}
                    className="py-2 text-accent text-sm hover:opacity-70 transition-opacity"
                  >
                    ← Back
                  </button>
                </div>
              )}

              {wizard.error && (
                <div className="p-3 bg-red-100/80 dark:bg-red-900/30 rounded-lg text-sm text-red-700 dark:text-red-300">
                  {wizard.error}
                </div>
              )}
            </motion.div>
          )}

          {/* Step 3: Dish Examples */}
          {wizard.step === 'dishes' && (
            <motion.div
              key="step-dishes"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div>
                <h2 className="text-lg font-bold text-dark dark:text-white mb-4">
                  {wizard.selectedProtein} from {wizard.selectedCuisine}
                </h2>

                {wizard.loading ? (
                  <div className="text-center py-12">
                    <div className="text-4xl mb-4 animate-bounce">✨</div>
                    <p className="text-gray-600 dark:text-gray-300">AI is finding authentic dishes...</p>
                  </div>
                ) : wizard.generatedDishes && wizard.generatedDishes.length > 0 ? (
                  <div className="space-y-3">
                    {wizard.generatedDishes.map((dish, idx) => (
                      <motion.button
                        key={idx}
                        onClick={() => handleDishSelect(dish)}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="w-full p-4 glass-sm rounded-2xl text-left hover:shadow-lg active:scale-95 transition-all"
                      >
                        <h3 className="font-bold text-dark dark:text-white text-base mb-1">{dish.name}</h3>
                        <p className="text-xs text-gray-600 dark:text-gray-300 italic mb-2">{dish.description}</p>
                        <span className="inline-block bg-accent/10 text-accent px-2 py-1 rounded-full text-xs font-semibold">
                          {dish.flavor_profile}
                        </span>
                      </motion.button>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 bg-yellow-100/80 dark:bg-yellow-900/30 rounded-lg text-sm text-yellow-700 dark:text-yellow-300">
                    Using fallback dishes...
                  </div>
                )}
              </div>

              <div className="flex gap-3 flex-col pt-4">
                <button
                  onClick={handleSkipDishes}
                  className="py-3 glass-strong rounded-full font-semibold active:scale-95 transition-all text-dark dark:text-white"
                >
                  Skip & Find Restaurants
                </button>
                <button
                  onClick={() => goToStep('cuisine')}
                  className="py-2 text-accent text-sm hover:opacity-70 transition-opacity"
                >
                  ← Back
                </button>
              </div>
            </motion.div>
          )}

          {/* Step 4: Results */}
          {wizard.step === 'results' && wizard.bestRestaurant && (
            <motion.div
              key="step-results"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              {/* Hero Card */}
              <button
                onClick={() => handleViewDetails(wizard.bestRestaurant)}
                className="glass-strong rounded-3xl overflow-hidden shadow-xl text-left hover:shadow-2xl active:scale-95 transition-all w-full"
              >
                <div className="relative h-48 bg-gray-300 overflow-hidden">
                  <img
                    src={wizard.bestRestaurant.photo}
                    alt={wizard.bestRestaurant.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                    <h3 className="text-2xl font-bold tracking-tight">{wizard.bestRestaurant.name}</h3>
                    {wizard.selectedDish && (
                      <p className="text-white/75 text-sm">🍽️ {wizard.selectedDish.name}</p>
                    )}
                  </div>
                </div>

                <div className="p-5 space-y-4">
                  {/* Restaurant Details */}
                  <div className="space-y-2 pb-3 border-b border-white/20">
                    {wizard.bestRestaurant.cuisine && (
                      <p className="text-xs text-gray-600 dark:text-gray-400">🍽️ Cuisine: {wizard.bestRestaurant.cuisine}</p>
                    )}
                    {wizard.bestRestaurant.address && (
                      <p className="text-xs text-gray-700 dark:text-gray-300 line-clamp-2">{wizard.bestRestaurant.address}</p>
                    )}
                    {wizard.bestRestaurant.hours && (
                      <p className="text-xs text-gray-600 dark:text-gray-400">🕐 {wizard.bestRestaurant.hours}</p>
                    )}
                  </div>

                  {/* Match Reason */}
                  {wizard.bestRestaurant.matchReason && (
                    <p className="text-sm font-semibold text-accent">✨ {wizard.bestRestaurant.matchReason}</p>
                  )}

                  {/* Stats */}
                  <div className="flex gap-2 flex-wrap">
                    {wizard.bestRestaurant.rating && (
                      <span className="glass-sm px-3 py-1.5 rounded-full text-xs font-semibold text-dark dark:text-gray-100">
                        ⭐ {wizard.bestRestaurant.rating.toFixed(1)}
                      </span>
                    )}
                    {wizard.bestRestaurant.distance !== undefined && (
                      <span className="glass-sm px-3 py-1.5 rounded-full text-xs font-semibold text-dark dark:text-gray-100">
                        📍 {wizard.bestRestaurant.distance.toFixed(1)} km
                      </span>
                    )}
                  </div>

                  {wizard.selectedDish && (
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      🍽️ Perfect match for {wizard.selectedCuisine} {wizard.selectedDish.name}
                    </p>
                  )}

                  {/* Action */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      dispatch({ type: 'LIKE', payload: wizard.bestRestaurant.id })
                    }}
                    className="w-full py-3 bg-accent text-white rounded-full font-semibold shadow-accent-glow active:scale-95 transition-all"
                  >
                    ♥ Save This
                  </button>
                </div>
              </button>

              {/* Alternatives */}
              {wizard.resultRestaurants && wizard.resultRestaurants.length > 1 && (
                <div>
                  <h3 className="font-bold text-dark dark:text-white mb-3">Other great options</h3>
                  <div className="space-y-2">
                    {wizard.resultRestaurants.slice(1, 5).map((restaurant, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleViewDetails(restaurant)}
                        className="w-full glass-sm rounded-2xl p-3 flex items-center gap-3 hover:shadow-lg active:scale-95 transition-all text-left"
                      >
                        <img
                          src={restaurant.photo}
                          alt={restaurant.name}
                          className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm text-dark dark:text-white truncate">{restaurant.name}</p>
                          <p className="text-xs text-gray-600 dark:text-gray-400 truncate">{restaurant.cuisine}</p>
                          <p className="text-xs text-accent truncate">{restaurant.matchReason}</p>
                          <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-500 mt-1">
                            {restaurant.rating && (
                              <span>⭐ {restaurant.rating.toFixed(1)}</span>
                            )}
                            {restaurant.distance !== undefined && (
                              <span>📍 {restaurant.distance.toFixed(1)} km</span>
                            )}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Navigation */}
              <div className="flex gap-3 flex-col pt-4">
                <button
                  onClick={handleNewSearch}
                  className="py-3 glass-strong rounded-full font-semibold active:scale-95 transition-all text-dark dark:text-white"
                >
                  🔄 New Search
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
