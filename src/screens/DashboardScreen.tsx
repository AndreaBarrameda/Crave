import { useApp } from '../context/AppContext'
import { Logo } from '../components/Logo'
import { StarRating } from '../components/StarRating'

export function DashboardScreen() {
  const { state, dispatch } = useApp()

  const getTimeBasedGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 18) return 'Good afternoon'
    return 'Good evening'
  }

  const recentSaves = Array.from(state.likedIds)
    .map((id) => state.restaurants.find((r) => r.id === id))
    .filter(Boolean)
    .reverse()
    .slice(0, 5)

  const recentReviews = state.reviews.slice(-3).reverse()

  return (
    <div className="w-screen h-screen overflow-y-auto pb-20 bg-cream dark:bg-gray-900">
      {/* Header */}
      <div className="sticky top-0 z-10 glass-strong dark:bg-gray-900/85 border-b border-white/40 dark:border-gray-700/50 px-6 py-4 flex items-center justify-between">
        <Logo variant="full" size="sm" />
        <button
          onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'profile' })}
          className="text-2xl hover:opacity-80 transition-opacity"
        >
          {state.profile.avatarEmoji}
        </button>
      </div>

      <div className="px-6 space-y-6 py-6">
        {/* Greeting Card */}
        <div className="bg-gradient-to-br from-accent via-accent/90 to-orange-400 rounded-2xl p-6 text-white space-y-2 shadow-accent-glow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2 pointer-events-none" />
          <h2 className="text-xl font-bold tracking-tight relative z-10">{getTimeBasedGreeting()}, {state.profile.name}!</h2>
          <p className="text-sm text-white/90 relative z-10">Ready to find your next favorite?</p>
          <button
            onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'swipe' })}
            className="inline-block mt-3 px-4 py-2 glass-sm bg-white/90 text-accent rounded-full font-semibold text-sm active:scale-95 transition-all duration-150 relative z-10"
          >
            Discover
          </button>
        </div>

        {/* Perfect Match Card */}
        <button
          onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'perfect-match' })}
          className="w-full glass-strong rounded-2xl p-5 text-left hover:shadow-xl active:scale-95 transition-all duration-150"
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="text-lg font-bold text-dark dark:text-white tracking-tight">❤️ Perfect Match</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                AI-powered discovery for exactly what you're craving
              </p>
              <p className="text-xs text-accent font-semibold mt-2">Start guided search →</p>
            </div>
            <div className="text-3xl ml-3">✨</div>
          </div>
        </button>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-3">
          <div className="glass-sm rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-accent">{state.likedIds.size}</div>
            <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">Saved</div>
          </div>
          <div className="glass-sm rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-accent">{state.reviews.length}</div>
            <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">Reviews</div>
          </div>
          <div className="glass-sm rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-accent">{state.seenIds.size}</div>
            <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">Seen</div>
          </div>
        </div>

        {/* Recent Saves */}
        {recentSaves.length > 0 && (
          <div className="space-y-3">
            <h3 className="font-semibold text-dark dark:text-gray-100">Recent Saves</h3>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {recentSaves.map((restaurant) => (
                <button
                  key={restaurant?.id}
                  onClick={() =>
                    dispatch({
                      type: 'SELECT_RESTAURANT',
                      payload: restaurant?.id || null,
                    })
                  }
                  className="flex-shrink-0 w-32 h-40 rounded-xl overflow-hidden glass-sm card-lift"
                >
                  <img
                    src={restaurant?.photo}
                    alt={restaurant?.name}
                    className="w-full h-24 object-cover"
                  />
                  <div className="p-2">
                    <p className="text-xs font-semibold text-dark dark:text-gray-100 truncate">
                      {restaurant?.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{restaurant?.cuisine}</p>
                    <div className="mt-1 flex items-center gap-1">
                      <span className="text-xs text-yellow-500">⭐ {restaurant?.rating}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Your Reviews */}
        {recentReviews.length > 0 && (
          <div className="space-y-3">
            <h3 className="font-semibold text-dark dark:text-gray-100">Your Reviews</h3>
            <div className="space-y-3">
              {recentReviews.map((review) => {
                const restaurant = state.restaurants.find(
                  (r) => r.id === review.restaurantId
                )
                return (
                  <div key={review.id} className="glass-sm rounded-xl p-4">
                    <p className="text-sm font-semibold text-dark dark:text-gray-100">{restaurant?.name}</p>
                    <StarRating value={review.rating} readonly size="sm" />
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-2 line-clamp-2">{review.text}</p>
                  </div>
                )
              })}
            </div>
            <button
              onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'saved' })}
              className="text-accent text-sm font-semibold hover:underline"
            >
              View all reviews →
            </button>
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-3 gap-3 pt-2">
          <button
            onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'perfect-match' })}
            className="py-3 px-2 rounded-full glass-sm text-center hover:opacity-80 transition-opacity active:scale-95"
          >
            <div className="text-2xl mb-1">❤️</div>
            <div className="text-xs font-semibold text-dark dark:text-gray-100">Perfect Match</div>
          </button>
          <button
            onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'swipe' })}
            className="py-3 px-2 rounded-full glass-sm text-center hover:opacity-80 transition-opacity active:scale-95"
          >
            <div className="text-2xl mb-1">💬</div>
            <div className="text-xs font-semibold text-dark dark:text-gray-100">Discover</div>
          </button>
          <button
            onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'ai-chat' })}
            className="py-3 px-2 rounded-full glass-sm text-center hover:opacity-80 transition-opacity active:scale-95"
          >
            <div className="text-2xl mb-1">🤖</div>
            <div className="text-xs font-semibold text-dark dark:text-gray-100">AI Setup</div>
          </button>
        </div>
      </div>
    </div>
  )
}
