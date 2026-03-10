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
  const [selectedCard, setSelectedCard] = useState<Food | null>(null)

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
      dispatch({ type: 'LIKE', payload: currentCard.restaurantId })
    }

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

    if (remainingCards.length <= 3 && !isLoadingMore) {
      loadMoreFoods()
    }
  }

  function handleButtonSwipe(direction: 'left' | 'right') {
    setSelectedCard(null)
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
            <div className="glass-sm rounded-2xl px-4 py-2 text-center">
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Looking for:</p>
              <p className="text-base font-bold text-accent">{state.prefs.craving}</p>
            </div>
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
              onTap={idx === 0 ? () => setSelectedCard(card) : undefined}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* Action buttons */}
      {currentCard && (
        <div className="flex items-center justify-center gap-6 py-4">
          <button
            onClick={() => handleButtonSwipe('left')}
            className="w-16 h-16 rounded-full glass-strong border-2 border-red-400 flex items-center justify-center text-red-400 text-2xl active:scale-90 transition-transform hover:shadow-xl"
            title="Not interested"
          >
            ✕
          </button>
          <button
            onClick={() => handleButtonSwipe('right')}
            className="w-16 h-16 rounded-full glass-strong border-2 border-green-400 flex items-center justify-center text-green-400 text-2xl active:scale-90 transition-transform hover:shadow-xl"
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

      {/* Card Detail Modal */}
      <AnimatePresence>
        {selectedCard && (
          <CardDetailModal
            card={selectedCard}
            onClose={() => setSelectedCard(null)}
            onLike={() => handleButtonSwipe('right')}
            onNope={() => handleButtonSwipe('left')}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Card Detail Modal ────────────────────────────────────────────────────────

function priceLabel(price?: number) {
  if (!price) return null
  if (price <= 1) return '$'
  if (price <= 2) return '$$'
  return '$$$'
}

function CardDetailModal({
  card,
  onClose,
  onLike,
  onNope,
}: {
  card: Food
  onClose: () => void
  onLike: () => void
  onNope: () => void
}) {
  const y = useMotionValue(0)

  return (
    <>
      {/* Backdrop */}
      <motion.div
        className="fixed inset-0 bg-black/60 z-40"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />

      {/* Sheet */}
      <motion.div
        className="fixed bottom-0 left-0 right-0 z-50 bg-cream dark:bg-gray-900 rounded-t-3xl overflow-hidden"
        style={{ y, maxHeight: '88vh' }}
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
        drag="y"
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0.05, bottom: 0.4 }}
        onDragEnd={(_e, info) => {
          if (info.offset.y > 80 || info.velocity.y > 500) onClose()
          else y.set(0)
        }}
      >
        {/* Drag Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 bg-gray-300 dark:bg-gray-600 rounded-full" />
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto" style={{ maxHeight: 'calc(88vh - 20px)' }}>
          {/* Hero Image */}
          <div className="relative h-64 bg-gray-300 overflow-hidden">
            <img
              src={card.photo}
              alt={card.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-5">
              <h2 className="text-2xl font-bold text-white tracking-tight">{card.name}</h2>
              <p className="text-white/75 text-sm mt-0.5">{card.restaurantName}</p>
            </div>
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-8 h-8 bg-black/40 backdrop-blur-sm rounded-full flex items-center justify-center text-white text-sm hover:bg-black/60 transition-colors"
            >
              ✕
            </button>
          </div>

          {/* Info section */}
          <div className="px-5 py-4 space-y-4 pb-28">
            {/* Quick stats row */}
            <div className="flex gap-2 flex-wrap">
              {card.rating && (
                <span className="glass-sm px-3 py-1.5 rounded-full text-xs font-semibold text-dark dark:text-gray-100 flex items-center gap-1">
                  ⭐ {card.rating.toFixed(1)}
                </span>
              )}
              {card.distance !== undefined && (
                <span className="glass-sm px-3 py-1.5 rounded-full text-xs font-semibold text-dark dark:text-gray-100">
                  📍 {card.distance.toFixed(1)} km
                </span>
              )}
              {priceLabel(card.price) && (
                <span className="glass-sm px-3 py-1.5 rounded-full text-xs font-semibold text-dark dark:text-gray-100">
                  {priceLabel(card.price)}
                </span>
              )}
              {card.isOpen === true && (
                <span className="bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 px-3 py-1.5 rounded-full text-xs font-semibold">
                  🟢 Open now
                </span>
              )}
              {card.isOpen === false && (
                <span className="bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400 px-3 py-1.5 rounded-full text-xs font-semibold">
                  🔴 Closed
                </span>
              )}
            </div>

            {/* Hours */}
            {card.hours && (
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <span>🕐</span>
                <span>{card.hours}</span>
              </div>
            )}

            {/* Description / short reason */}
            {(card.shortReason || card.description) && (
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                {card.shortReason || card.description}
              </p>
            )}

            {/* Trait pills */}
            {card.traitPills && card.traitPills.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Vibes</p>
                <div className="flex flex-wrap gap-2">
                  {card.traitPills.map((pill, i) => (
                    <span
                      key={i}
                      className="bg-accent/10 text-accent border border-accent/20 px-3 py-1 rounded-full text-xs font-medium"
                    >
                      {pill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Tags */}
            {card.tags && card.tags.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Tags</p>
                <div className="flex flex-wrap gap-2">
                  {card.tags.slice(0, 8).map((tag, i) => (
                    <span
                      key={i}
                      className="glass-sm px-3 py-1 rounded-full text-xs text-gray-600 dark:text-gray-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Nutrition hints */}
            {(card.isVegetarian || card.isSpicy || card.calories) && (
              <div className="flex gap-2 flex-wrap">
                {card.isVegetarian && (
                  <span className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-3 py-1 rounded-full text-xs font-medium">
                    🥬 Vegetarian
                  </span>
                )}
                {card.isSpicy && (
                  <span className="bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 px-3 py-1 rounded-full text-xs font-medium">
                    🌶️ Spicy
                  </span>
                )}
                {card.calories && (
                  <span className="glass-sm px-3 py-1 rounded-full text-xs text-gray-600 dark:text-gray-300">
                    ~{card.calories} kcal
                  </span>
                )}
              </div>
            )}

            {/* Match reasons */}
            {card.matchReasons && card.matchReasons.length > 0 && (
              <div className="glass-sm rounded-2xl p-4 space-y-2">
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Why it matches you</p>
                {card.matchReasons.map((r, i) => (
                  <p key={i} className="text-sm text-gray-700 dark:text-gray-300 flex items-start gap-2">
                    <span className="text-accent mt-0.5">✓</span>
                    {r}
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Fixed action buttons at bottom */}
        <div className="absolute bottom-0 left-0 right-0 px-5 pb-6 pt-3 bg-gradient-to-t from-cream dark:from-gray-900 via-cream/95 dark:via-gray-900/95 to-transparent">
          <div className="flex gap-3">
            <button
              onClick={onNope}
              className="flex-1 py-3.5 rounded-full border-2 border-red-400 text-red-500 font-bold text-sm active:scale-95 transition-all hover:bg-red-50 dark:hover:bg-red-950/20"
            >
              ✕ Pass
            </button>
            <button
              onClick={onLike}
              className="flex-1 py-3.5 rounded-full bg-accent text-white font-bold text-sm active:scale-95 transition-all shadow-accent-glow hover:opacity-90"
            >
              ♥ Save
            </button>
          </div>
        </div>
      </motion.div>
    </>
  )
}

// ─── Swipe Card ───────────────────────────────────────────────────────────────

function FoodSwipeCard({
  card,
  index,
  isTop,
  isLoaded,
  onImageLoad,
  onSwipe,
  totalCards,
  onMountCard,
  onTap,
}: {
  card: Food
  index: number
  isTop: boolean
  isLoaded: boolean
  onImageLoad: () => void
  onSwipe: (dir: 'left' | 'right') => void
  totalCards: number
  onMountCard?: (ref: any) => void
  onTap?: () => void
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
  const lastTapMs = useRef(0)

  function fireTap() {
    const now = Date.now()
    if (now - lastTapMs.current > 300) {
      lastTapMs.current = now
      onTap?.()
    }
  }

  const handleDragEnd = (_event: any, info: any) => {
    const totalDisplacement = Math.sqrt(info.offset.x ** 2 + info.offset.y ** 2)

    // If displacement is tiny, treat as tap
    if (totalDisplacement < 8) {
      fireTap()
      x.set(0)
      return
    }

    const swipeThreshold = 50
    const velocity = info.velocity.x
    const distance = info.offset.x

    if (Math.abs(distance) > swipeThreshold || Math.abs(velocity) > 500) {
      const direction = distance > 0 ? 'right' : 'left'
      swipeDirectionRef.current = direction
      onSwipe(direction)
    } else {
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
      onClick={isTop ? fireTap : undefined}
      className="absolute inset-0 w-full h-full"
      style={{
        touchAction: 'none',
        cursor: isTop ? 'grab' : 'default',
        x: isTop ? x : 0,
        rotate: isTop ? rotate : 0,
        zIndex: totalCards - index,
      }}
    >
      <div className="rounded-3xl overflow-hidden shadow-2xl h-full flex flex-col">
        {/* Food Photo Container */}
        <div className="relative w-full flex-1 bg-gray-300 overflow-hidden">
          {!isLoaded && (
            <div className="absolute inset-0 skeleton-shimmer flex items-center justify-center">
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

          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

          {/* Top badges */}
          <div className="absolute top-3 left-3 right-3 flex gap-2 justify-between pointer-events-none">
            <div className="flex gap-2">
              {card.rating && (
                <div className="glass-sm bg-black/30 text-white px-2.5 py-1 rounded-full text-xs font-semibold">
                  ⭐ {card.rating.toFixed(1)}
                </div>
              )}
              {card.distance !== undefined && (
                <div className="glass-sm bg-black/30 text-white px-2.5 py-1 rounded-full text-xs font-semibold">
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

          {/* Tap hint when not dragging */}
          {isTop && (
            <div className="absolute bottom-20 left-0 right-0 flex justify-center pointer-events-none">
              <span className="text-white/40 text-xs font-medium">tap for more info</span>
            </div>
          )}

          {/* LIKE badge */}
          {isTop && (
            <motion.div
              style={{ opacity: likeOpacity }}
              className="absolute top-10 left-6 bg-green-500/20 backdrop-blur-md border-4 border-green-400 rounded-xl px-4 py-2"
              initial={{ rotate: -20 }}
            >
              <span className="text-green-400 text-4xl font-black tracking-widest">LIKE</span>
            </motion.div>
          )}

          {/* NOPE badge */}
          {isTop && (
            <motion.div
              style={{ opacity: nopeOpacity }}
              className="absolute top-10 right-6 bg-red-500/20 backdrop-blur-md border-4 border-red-400 rounded-xl px-4 py-2"
              initial={{ rotate: 20 }}
            >
              <span className="text-red-400 text-4xl font-black tracking-widest">NOPE</span>
            </motion.div>
          )}
        </div>

        {/* Food Info */}
        <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
          <h2 className="text-2xl font-bold tracking-tight leading-tight mb-1">{card.name}</h2>
          <p className="text-sm text-white/70 mb-2">{card.restaurantName}</p>

          {card.traitPills && card.traitPills.length > 0 && (
            <div className="flex gap-2 mb-2">
              {card.traitPills.map((pill, idx) => (
                <span
                  key={idx}
                  className="glass-sm bg-white/20 border-white/20 text-white text-xs px-2.5 py-1 rounded-full font-medium"
                >
                  {pill}
                </span>
              ))}
            </div>
          )}

          {card.shortReason && (
            <p className="text-xs text-white/80 italic">{card.shortReason}</p>
          )}
        </div>
      </div>
    </motion.div>
  )
}
