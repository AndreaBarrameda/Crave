import { useState, useMemo, useEffect, useRef } from 'react'
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion'
import { useApp } from '../context/AppContext'
import { Food } from '../types'
import { generateInfiniteBatch } from '../services/foodService'

export function SwipeScreen() {
  const { state, dispatch } = useApp()
  const [foods, setFoods] = useState<Food[]>([])
  const [swipedIds, setSwipedIds] = useState<Set<string>>(new Set())
  const [loadedImages, setLoadedImages] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)
  const [currentBatch, setCurrentBatch] = useState(1)
  const [isLoadingMore, setIsLoadingMore] = useState(false)

  // Load initial batch
  useEffect(() => {
    if (state.restaurants.length > 0 && state.prefs) {
      setLoading(true)
      setCurrentBatch(1)
      setFoods([])
      setSwipedIds(new Set())

      const newFoods = generateInfiniteBatch(
        state.restaurants,
        1,
        state.prefs.craving || '',
        state.prefs.mood || '',
        state.prefs.cuisine ? [state.prefs.cuisine] : [],
        [],
        '',
        state.swipeSession
      )
      setFoods(newFoods)
      setLoading(false)
    }
  }, [state.restaurants, state.prefs, state.swipeSession])

  // Load more when getting close to end
  const loadMoreFoods = () => {
    if (isLoadingMore || !state.prefs || state.restaurants.length === 0) return

    setIsLoadingMore(true)
    const nextBatch = currentBatch + 1

    setTimeout(() => {
      const newFoods = generateInfiniteBatch(
        state.restaurants,
        nextBatch,
        state.prefs!.craving || '',
        state.prefs!.mood || '',
        state.prefs!.cuisine ? [state.prefs!.cuisine] : [],
        [],
        '',
        state.swipeSession
      )
      setFoods((prev) => [...prev, ...newFoods])
      setCurrentBatch(nextBatch)
      setIsLoadingMore(false)
    }, 400)
  }

  const remainingCards = useMemo(
    () => foods.filter((f) => !swipedIds.has(f.id)),
    [swipedIds, foods]
  )

  const currentCard = remainingCards[0]
  const topCardXRef = useRef<any>(null)

  function handleSwipe(direction: 'left' | 'right') {
    if (!currentCard) return
    setSwipedIds((prev) => new Set([...prev, currentCard.id]))
    dispatch({ type: 'MARK_SEEN', payload: currentCard.id })

    if (direction === 'right') {
      // Like the food + associated restaurant
      dispatch({ type: 'LIKE', payload: currentCard.restaurantId })
    }

    // Record swipe traits for session learning
    const traits = [
      ...(currentCard.flavor || []),
      ...(currentCard.foodMood || []),
      currentCard.temperature,
      currentCard.fullness,
    ].filter(Boolean) as string[]
    dispatch({
      type: 'RECORD_SWIPE_TRAITS',
      payload: { traits, direction: direction === 'right' ? 'like' : 'pass' },
    })

    // Check if we're getting close to end, trigger load more
    if (remainingCards.length <= 3 && !isLoadingMore) {
      loadMoreFoods()
    }
  }

  function handleButtonSwipe(direction: 'left' | 'right') {
    if (!topCardXRef.current) return
    const exitX = direction === 'right' ? 1500 : -1500
    topCardXRef.current.set(exitX)
    setTimeout(() => handleSwipe(direction), 300)
  }

  function handleImageLoad(foodId: string) {
    setLoadedImages((prev) => new Set([...prev, foodId]))
  }

  if (loading) {
    return (
      <div className="fixed inset-0 bg-cream dark:bg-gray-900 flex flex-col items-center justify-center pb-20">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center px-6"
        >
          <div className="text-5xl mb-4 animate-bounce">🍽</div>
          <h2 className="text-xl font-bold text-dark dark:text-gray-100 mb-2">Finding your next meal...</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Matching foods to your craving</p>
        </motion.div>
      </div>
    )
  }

  // Show loading when running out of cards and generating more
  if (remainingCards.length === 0 && isLoadingMore) {
    return (
      <div className="fixed inset-0 bg-cream dark:bg-gray-900 flex flex-col items-center justify-center pb-20">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center px-6"
        >
          <div className="text-6xl mb-4 animate-bounce">🔄</div>
          <h2 className="text-2xl font-bold text-dark dark:text-gray-100 mb-2">Finding More Hidden Gems...</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            AI is discovering more restaurants that match your taste 🤖
          </p>
        </motion.div>
      </div>
    )
  }

  // Show message if completely out of cards and not loading
  if (remainingCards.length === 0 && !isLoadingMore) {
    return (
      <div className="fixed inset-0 bg-cream dark:bg-gray-900 flex flex-col items-center justify-center pb-20">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center px-6"
        >
          <div className="text-5xl mb-4">😴</div>
          <h2 className="text-2xl font-bold text-dark dark:text-gray-100 mb-2">You're on a roll!</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">Take a break, you've liked {state.likedIds.size} foods already!</p>
          <button
            onClick={() => {
              setSwipedIds(new Set())
              setCurrentBatch(1)
              setFoods([])
            }}
            className="px-6 py-3 bg-accent text-white rounded-full font-medium transition-all active:scale-95"
          >
            Start Fresh
          </button>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-cream dark:bg-gray-900 flex flex-col items-center justify-center pb-24">
      {/* Header with Craving + Profile */}
      <div className="absolute top-6 left-6 right-6 flex items-center justify-between">
        <div className="flex-1 text-center">
          {state.prefs?.craving && (
            <>
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Looking for:</p>
              <p className="text-lg font-bold text-accent">{state.prefs.craving}</p>
            </>
          )}
        </div>
        <button
          onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'profile' })}
          className="text-2xl hover:opacity-80 transition-opacity"
          title="Profile"
        >
          {state.profile.avatarEmoji}
        </button>
      </div>

      {/* Stack of food cards */}
      <div className="relative w-full max-w-sm px-4 h-full max-h-96 pt-16">
        <AnimatePresence mode="sync">
          {remainingCards.slice(0, 3).map((card, idx) => (
            <FoodSwipeCard
              key={card.id}
              card={card}
              index={idx}
              isTop={idx === 0}
              isLoaded={loadedImages.has(card.id)}
              onImageLoad={() => handleImageLoad(card.id)}
              onSwipe={(dir) => handleSwipe(dir)}
              totalCards={remainingCards.length}
              onMountCard={idx === 0 ? (ref) => { topCardXRef.current = ref } : undefined}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* Action buttons - Tinder style */}
      {currentCard && (
        <div className="flex items-center justify-center gap-6 py-4">
          {/* NOPE - red circle with border */}
          <button
            onClick={() => handleButtonSwipe('left')}
            className="w-16 h-16 rounded-full bg-white dark:bg-gray-800 shadow-lg border-2 border-red-400 flex items-center justify-center text-red-400 text-2xl active:scale-90 transition-transform hover:shadow-xl"
            title="Not interested"
          >
            ✕
          </button>

          {/* LIKE - green circle with border */}
          <button
            onClick={() => handleButtonSwipe('right')}
            className="w-16 h-16 rounded-full bg-white dark:bg-gray-800 shadow-lg border-2 border-green-400 flex items-center justify-center text-green-400 text-2xl active:scale-90 transition-transform hover:shadow-xl"
            title="Save this food"
          >
            ♥
          </button>
        </div>
      )}

      {/* Counter */}
      {foods.length > 0 && (
        <div className="absolute bottom-24 text-xs text-gray-500 dark:text-gray-400 font-medium">
          {remainingCards.length} of {foods.length}
        </div>
      )}
    </div>
  )
}

function FoodSwipeCard({
  card,
  index,
  isTop,
  isLoaded,
  onImageLoad,
  onSwipe,
  totalCards,
  onMountCard,
}: {
  card: Food
  index: number
  isTop: boolean
  isLoaded: boolean
  onImageLoad: () => void
  onSwipe: (dir: 'left' | 'right') => void
  totalCards: number
  onMountCard?: (ref: any) => void
}) {
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-200, 0, 200], [-25, 0, 25])
  const likeOpacity = useTransform(x, [20, 100], [0, 1])
  const nopeOpacity = useTransform(x, [-100, -20], [1, 0])

  useEffect(() => {
    if (onMountCard && isTop) {
      onMountCard(x)
    }
  }, [onMountCard, x, isTop])

  const swipeDirectionRef = useRef<'left' | 'right'>('right')

  const handleDragEnd = (_event: any, info: any) => {
    const swipeThreshold = 50
    const velocity = info.velocity.x
    const distance = info.offset.x

    // More sensitive to velocity (Tinder-like)
    if (Math.abs(distance) > swipeThreshold || Math.abs(velocity) > 500) {
      const direction = distance > 0 ? 'right' : 'left'
      swipeDirectionRef.current = direction
      onSwipe(direction)
    } else {
      // Snap back smoothly
      x.set(0)
    }
  }

  return (
    <motion.div
      key={card.id}
      initial={{
        scale: 1 - index * 0.05,
        y: index * 10,
        opacity: 1 - index * 0.12,
      }}
      animate={{
        scale: 1 - index * 0.05,
        y: index * 10,
        opacity: 1 - index * 0.12,
      }}
      exit={{
        x: swipeDirectionRef.current === 'right' ? 1500 : -1500,
        opacity: 0,
        transition: { duration: 0.3 },
      }}
      drag={isTop}
      dragElastic={0.7}
      dragConstraints={false}
      onDragEnd={isTop ? handleDragEnd : undefined}
      className="absolute inset-0 w-full h-full"
      style={{
        touchAction: 'none',
        cursor: isTop ? 'grab' : 'default',
        x: isTop ? x : 0,
        rotate: isTop ? rotate : 0,
        zIndex: totalCards - index,
      }}
    >
      <div className="rounded-3xl overflow-hidden shadow-2xl bg-white dark:bg-gray-800 h-full flex flex-col">
        {/* Food Photo Container */}
        <div className="relative w-full flex-1 bg-gray-300 overflow-hidden">
          {!isLoaded && (
            <div className="absolute inset-0 bg-gray-300 animate-pulse flex items-center justify-center">
              <span className="text-gray-400 dark:text-gray-500">Loading...</span>
            </div>
          )}
          <img
            src={card.photo}
            alt={card.name}
            className={`w-full h-full object-cover transition-opacity ${
              isLoaded ? 'opacity-100' : 'opacity-0'
            }`}
            onLoad={onImageLoad}
            onError={(e) => {
              onImageLoad()
              ;(e.target as HTMLImageElement).style.display = 'none'
            }}
          />

          {/* Gradient overlay for info readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

          {/* Top badges - Rating + Distance + Closed indicator */}
          <div className="absolute top-3 left-3 right-3 flex gap-2 justify-between pointer-events-none">
            <div className="flex gap-2">
              {card.rating && (
                <div className="bg-black/40 backdrop-blur text-white px-2.5 py-1 rounded-full text-xs font-semibold">
                  ⭐ {card.rating.toFixed(1)}
                </div>
              )}
              {card.distance !== undefined && (
                <div className="bg-black/40 backdrop-blur text-white px-2.5 py-1 rounded-full text-xs font-semibold">
                  📍 {card.distance.toFixed(1)} km
                </div>
              )}
            </div>
            {card.isOpen === false && (
              <div className="bg-red-500/90 backdrop-blur text-white px-2.5 py-1 rounded-full text-xs font-semibold">
                🔴 Closed
              </div>
            )}
          </div>

          {/* Tinder-style LIKE badge (top-left) */}
          {isTop && (
            <motion.div
              style={{ opacity: likeOpacity }}
              className="absolute top-10 left-6 border-4 border-green-400 rounded-lg px-4 py-2"
              initial={{ rotate: -20 }}
            >
              <span className="text-green-400 text-4xl font-black tracking-widest">LIKE</span>
            </motion.div>
          )}

          {/* Tinder-style NOPE badge (top-right) */}
          {isTop && (
            <motion.div
              style={{ opacity: nopeOpacity }}
              className="absolute top-10 right-6 border-4 border-red-400 rounded-lg px-4 py-2"
              initial={{ rotate: 20 }}
            >
              <span className="text-red-400 text-4xl font-black tracking-widest">NOPE</span>
            </motion.div>
          )}
        </div>

        {/* Food Info - Clean & Simple */}
        <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
          {/* Food Name */}
          <h2 className="text-2xl font-bold leading-tight mb-1">{card.name}</h2>

          {/* Restaurant Name */}
          <p className="text-sm text-white/70 mb-2">{card.restaurantName}</p>

          {/* Trait Pills - max 2 */}
          {card.traitPills && card.traitPills.length > 0 && (
            <div className="flex gap-2 mb-2">
              {card.traitPills.map((pill, idx) => (
                <span
                  key={idx}
                  className="bg-white/25 backdrop-blur-sm text-white text-xs px-2.5 py-1 rounded-full font-medium"
                >
                  {pill}
                </span>
              ))}
            </div>
          )}

          {/* Short Match Reason - single line, italic */}
          {card.shortReason && (
            <p className="text-xs text-white/80 italic">{card.shortReason}</p>
          )}
        </div>
      </div>
    </motion.div>
  )
}
