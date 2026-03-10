import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ProgressBar } from '../components/ProgressBar'
import { Logo } from '../components/Logo'
import { useApp } from '../context/AppContext'
import { UserPrefs } from '../types'
import { moodOptions, cravingOptions, cuisineOptions, groupSizeOptions } from '../data/options'
import { fetchRestaurantsByLocation, getLocationCoordinates, getMockRestaurants } from '../services/restaurantService'

const TOTAL_STEPS = 5

export function MoodSetup() {
  const { dispatch } = useApp()
  const [step, setStep] = useState(1)
  const [direction, setDirection] = useState(1)
  const [prefs, setPrefs] = useState<Partial<UserPrefs>>({ location: 'Cebu' })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    // Request geolocation if available
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        () => {
          // We have geolocation but will still use location name for now
          // In production, reverse geocode the coordinates
        },
        () => {
          // Geolocation denied, use default location
        }
      )
    }
  }, [])

  async function next() {
    if (step < TOTAL_STEPS) {
      setDirection(1)
      setStep((s) => s + 1)
    } else {
      // Fetch restaurants for the location
      setLoading(true)
      try {
        const coords = await getLocationCoordinates(prefs.location || 'Cebu')
        const restaurants = await fetchRestaurantsByLocation(prefs.location || 'Cebu')

        const finalPrefs: UserPrefs = {
          mood: prefs.mood || 'happy',
          craving: prefs.craving || 'comfort',
          cuisine: prefs.cuisine || 'asian',
          groupSize: prefs.groupSize || 'solo',
          location: prefs.location || 'Cebu',
          lat: coords.lat,
          lng: coords.lng,
        }

        dispatch({ type: 'SET_RESTAURANTS', payload: restaurants })
        dispatch({ type: 'SET_PREFS', payload: finalPrefs })
      } catch (error) {
        console.error('Error fetching restaurants:', error)
        // Dispatch mock restaurants so FeedScreen/SwipeScreen still work
        const mockRestaurants = getMockRestaurants(prefs.location || 'Cebu')
        dispatch({ type: 'SET_RESTAURANTS', payload: mockRestaurants })
        dispatch({ type: 'SET_ERROR', payload: 'Using offline restaurant data' })
        // Proceed with defaults
        dispatch({
          type: 'SET_PREFS',
          payload: {
            mood: prefs.mood || 'happy',
            craving: prefs.craving || 'comfort',
            cuisine: prefs.cuisine || 'asian',
            groupSize: prefs.groupSize || 'solo',
            location: prefs.location || 'Cebu',
          },
        })
      } finally {
        setLoading(false)
      }
    }
  }

  function back() {
    if (step > 1) {
      setDirection(-1)
      setStep((s) => s - 1)
    }
  }

  const canProceed = (): boolean => {
    switch (step) {
      case 1: return !!prefs.mood
      case 2: return !!prefs.craving
      case 3: return !!prefs.cuisine
      case 4: return !!prefs.groupSize
      case 5: return !!prefs.location
      default: return false
    }
  }

  const slideVariants = {
    enter: (dir: number) => ({ x: dir * 40, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({ x: dir * -40, opacity: 0 }),
  }

  return (
    <div className="min-h-screen bg-cream dark:bg-gray-900 flex flex-col">
      {/* Header */}
      <div className="px-6 pt-12 pb-4">
        <div className="flex items-center mb-2">
          {step > 1 && (
            <button onClick={back} className="mr-3 text-gray-400 dark:text-gray-500 hover:text-dark dark:hover:text-gray-300 transition-colors">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          )}
          <Logo variant="full" size="sm" />
        </div>
        <ProgressBar current={step} total={TOTAL_STEPS} />
      </div>

      {/* Step Content */}
      <div className="flex-1 px-6 overflow-hidden">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="h-full"
          >
            {step === 1 && (
              <Step title="What's your mood?" subtitle="We'll find the perfect match">
                <div className="grid grid-cols-3 gap-3">
                  {moodOptions.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setPrefs({ ...prefs, mood: opt.value })}
                      className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all active:scale-95 ${
                        prefs.mood === opt.value
                          ? 'border-accent bg-accent/10 text-accent'
                          : 'border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 text-dark dark:text-gray-100'
                      }`}
                    >
                      <span className="text-3xl">{opt.emoji}</span>
                      <span className="text-xs font-medium">{opt.label.split(' ').slice(1).join(' ')}</span>
                    </button>
                  ))}
                </div>
              </Step>
            )}

            {step === 2 && (
              <Step title="What are you craving?" subtitle="Be honest with yourself">
                <div className="flex flex-wrap gap-3">
                  {cravingOptions.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setPrefs({ ...prefs, craving: opt.value })}
                      className={`px-5 py-3 rounded-full border-2 text-sm font-medium transition-all active:scale-95 ${
                        prefs.craving === opt.value
                          ? 'border-accent bg-accent text-white'
                          : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-dark dark:text-gray-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </Step>
            )}

            {step === 3 && (
              <Step title="Which cuisine?" subtitle="Pick your favorite">
                <div className="grid grid-cols-2 gap-3">
                  {cuisineOptions.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setPrefs({ ...prefs, cuisine: opt.value })}
                      className={`p-4 rounded-2xl border-2 text-left transition-all active:scale-95 ${
                        prefs.cuisine === opt.value
                          ? 'border-accent bg-accent/10 text-accent font-semibold'
                          : 'border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 text-dark dark:text-gray-100'
                      }`}
                    >
                      <span className="text-sm font-medium">{opt.label}</span>
                    </button>
                  ))}
                </div>
              </Step>
            )}

            {step === 4 && (
              <Step title="Who's joining?" subtitle="Party size matters">
                <div className="flex flex-col gap-3">
                  {groupSizeOptions.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setPrefs({ ...prefs, groupSize: opt.value })}
                      className={`p-4 rounded-2xl border-2 flex items-center gap-4 transition-all active:scale-95 ${
                        prefs.groupSize === opt.value
                          ? 'border-accent bg-accent/10'
                          : 'border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800'
                      }`}
                    >
                      <span className="text-3xl">{opt.emoji}</span>
                      <span className={`text-base font-medium ${prefs.groupSize === opt.value ? 'text-accent' : 'text-dark dark:text-gray-100'}`}>
                        {opt.label}
                      </span>
                    </button>
                  ))}
                </div>
              </Step>
            )}

            {step === 5 && (
              <Step title="Where are you?" subtitle="We'll find restaurants nearby">
                <div className="space-y-3">
                  <input
                    type="text"
                    value={prefs.location || ''}
                    onChange={(e) => setPrefs({ ...prefs, location: e.target.value })}
                    placeholder="Enter city (e.g., Cebu, Manila)"
                    className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-dark dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 bg-white dark:bg-gray-800 focus:outline-none focus:border-accent transition-colors"
                  />
                  <div className="grid grid-cols-2 gap-2 pt-2">
                    {['Cebu', 'Manila', 'Makati', 'Davao'].map((city) => (
                      <button
                        key={city}
                        onClick={() => setPrefs({ ...prefs, location: city })}
                        className={`p-3 rounded-xl border-2 text-sm font-medium transition-all ${
                          prefs.location === city
                            ? 'border-accent bg-accent text-white'
                            : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-dark dark:text-gray-100'
                        }`}
                      >
                        📍 {city}
                      </button>
                    ))}
                  </div>
                </div>
              </Step>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Next Button */}
      <div className="px-6 pb-8 pt-4">
        <button
          onClick={next}
          disabled={!canProceed() || loading}
          className={`w-full py-4 rounded-full text-base font-semibold transition-all ${
            canProceed() && !loading
              ? 'bg-accent text-white active:scale-95 shadow-lg shadow-accent/30'
              : 'bg-gray-100 dark:bg-gray-700 text-gray-300 dark:text-gray-500 cursor-not-allowed'
          }`}
        >
          {loading ? 'Loading restaurants...' : step === TOTAL_STEPS ? "🚀 Find Restaurants!" : 'Next'}
        </button>
      </div>
    </div>
  )
}

function Step({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="pt-6">
      <h2 className="text-2xl font-bold text-dark dark:text-gray-100 mb-1">{title}</h2>
      <p className="text-sm text-gray-400 dark:text-gray-500 mb-6">{subtitle}</p>
      {children}
    </div>
  )
}
