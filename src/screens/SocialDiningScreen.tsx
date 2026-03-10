import { useState } from 'react'
import { useApp } from '../context/AppContext'

export function SocialDiningScreen() {
  const { state, dispatch } = useApp()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [cardPosition, setCardPosition] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })

  const currentDiner = state.availableDiners[currentIndex]
  const totalDiners = state.availableDiners.length

  const handleSwipe = (direction: 'left' | 'right') => {
    if (!currentDiner) return

    // Mark as seen
    dispatch({ type: 'MARK_DINER_SEEN', payload: currentDiner.id })

    // If swiped right, send match request
    if (direction === 'right') {
      dispatch({
        type: 'SEND_MATCH_REQUEST',
        payload: { dinerId: currentDiner.id, profile: currentDiner },
      })
    }

    // Move to next card
    setCardPosition({ x: 0, y: 0 })
    setCurrentIndex(currentIndex + 1)
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true)
    setDragStart({ x: e.clientX, y: e.clientY })
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return
    const deltaX = e.clientX - dragStart.x
    setCardPosition({ x: deltaX, y: 0 })
  }

  const handleMouseUp = () => {
    setIsDragging(false)
    const threshold = 100
    if (cardPosition.x > threshold) {
      handleSwipe('right')
    } else if (cardPosition.x < -threshold) {
      handleSwipe('left')
    } else {
      setCardPosition({ x: 0, y: 0 })
    }
  }

  if (totalDiners === 0) {
    return (
      <div className="fixed inset-0 bg-cream dark:bg-gray-900 flex flex-col items-center justify-center px-6">
        <div className="text-6xl mb-4">🍽️</div>
        <h1 className="text-2xl font-bold text-dark dark:text-white mb-2 text-center">
          No Solo Diners Yet
        </h1>
        <p className="text-gray-600 dark:text-gray-400 text-center mb-6">
          Be the first to share your dining experience! Select "Dining Solo" when making a reservation.
        </p>
        <button
          onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'feed' })}
          className="px-6 py-3 bg-accent text-white rounded-full font-semibold shadow-accent-glow active:scale-95 transition-all"
        >
          Back to Feed
        </button>
      </div>
    )
  }

  if (currentIndex >= totalDiners) {
    return (
      <div className="fixed inset-0 bg-cream dark:bg-gray-900 flex flex-col items-center justify-center px-6">
        <div className="text-6xl mb-4">✨</div>
        <h1 className="text-2xl font-bold text-dark dark:text-white mb-2 text-center">
          You've Reviewed Everyone!
        </h1>
        <p className="text-gray-600 dark:text-gray-400 text-center mb-6">
          Check your match requests or come back later for new dining companions.
        </p>
        <button
          onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'feed' })}
          className="px-6 py-3 bg-accent text-white rounded-full font-semibold shadow-accent-glow active:scale-95 transition-all"
        >
          Back to Feed
        </button>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-cream dark:bg-gray-900 overflow-hidden">
      {/* Header */}
      <div className="sticky top-0 z-10 glass-strong dark:bg-gray-900/85 border-b border-white/40 px-6 py-4">
        <h1 className="text-xl font-bold text-dark dark:text-white tracking-tight">
          🥘 Dining Companions
        </h1>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          {currentIndex + 1} of {totalDiners}
        </p>
      </div>

      <div className="relative w-full h-[calc(100vh-120px)] flex items-center justify-center px-6 py-6">
        {currentDiner && (
          <div
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            className="w-full max-w-md cursor-grab active:cursor-grabbing transition-transform duration-100"
            style={{
              transform: `translateX(${cardPosition.x}px) rotate(${cardPosition.x * 0.05}deg)`,
            }}
          >
            {/* Diner Card */}
            <div className="glass-strong rounded-3xl overflow-hidden shadow-xl">
              {/* Avatar/Photo Section */}
              <div className="relative h-56 bg-gradient-to-br from-accent/20 to-accent/10 flex items-center justify-center">
                <div className="text-8xl">{currentDiner.avatarEmoji}</div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
              </div>

              {/* Info Section */}
              <div className="p-6 space-y-4">
                {/* Name & Age */}
                <div>
                  <h2 className="text-2xl font-bold text-dark dark:text-white tracking-tight">
                    {currentDiner.name}, {currentDiner.age}
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    🍽️ {currentDiner.restaurantName}
                  </p>
                </div>

                {/* Craving & Time */}
                <div className="flex gap-3 flex-wrap">
                  <span className="glass-sm px-3 py-1.5 rounded-full text-xs font-semibold text-dark dark:text-gray-100">
                    🍴 {currentDiner.craving}
                  </span>
                  <span className="glass-sm px-3 py-1.5 rounded-full text-xs font-semibold text-dark dark:text-gray-100">
                    🕐 {currentDiner.diningTime}
                  </span>
                </div>

                {/* Open To */}
                {currentDiner.openTo.length > 0 && (
                  <div>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">Open to:</p>
                    <div className="flex gap-2 flex-wrap">
                      {currentDiner.openTo.map((type) => (
                        <span
                          key={type}
                          className="bg-accent/10 text-accent px-2 py-1 rounded-full text-xs font-semibold"
                        >
                          {type === 'food-companion' && '🤝 Food Companion'}
                          {type === 'drinking-buddy' && '🍻 Drinking Buddy'}
                          {type === 'travel-buddies' && '✈️ Travel Buddies'}
                          {type === 'local-friend' && '👋 Local Friend'}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Bio */}
                {currentDiner.bio && (
                  <p className="text-sm text-gray-700 dark:text-gray-300 italic">
                    "{currentDiner.bio}"
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Swipe Indicators */}
        <div className="absolute bottom-8 left-0 right-0 flex justify-around px-6">
          <button
            onClick={() => handleSwipe('left')}
            className="w-16 h-16 rounded-full glass-strong border-2 border-red-400/30 text-red-400 flex items-center justify-center hover:opacity-80 active:scale-95 transition-all font-bold text-2xl"
          >
            ✕
          </button>
          <button
            onClick={() => handleSwipe('right')}
            className="w-16 h-16 rounded-full glass-strong border-2 border-green-400/30 text-green-400 flex items-center justify-center hover:opacity-80 active:scale-95 transition-all font-bold text-2xl"
          >
            ✓
          </button>
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="fixed bottom-0 left-0 right-0 glass-strong border-t border-white/50 px-6 py-4">
        <button
          onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'feed' })}
          className="w-full py-3 glass-strong rounded-full font-semibold active:scale-95 transition-all text-dark dark:text-white"
        >
          ← Back
        </button>
      </div>
    </div>
  )
}
