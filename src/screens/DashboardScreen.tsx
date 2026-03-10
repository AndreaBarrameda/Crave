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
      <div className="sticky top-0 z-10 bg-cream dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 px-6 py-4 flex items-center justify-between">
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
        <div className="bg-gradient-to-br from-accent to-accent/80 rounded-2xl p-6 text-white space-y-2">
          <h2 className="text-xl font-bold">{getTimeBasedGreeting()}, {state.profile.name}!</h2>
          <p className="text-sm text-white/90">Ready to find your next favorite?</p>
          <button
            onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'swipe' })}
            className="inline-block mt-3 px-4 py-2 bg-white text-accent rounded-full font-semibold text-sm hover:bg-gray-100 transition-colors"
          >
            Discover
          </button>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 text-center border border-gray-100 dark:border-gray-700">
            <div className="text-2xl font-bold text-accent">{state.likedIds.size}</div>
            <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">Saved</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 text-center border border-gray-100 dark:border-gray-700">
            <div className="text-2xl font-bold text-accent">{state.reviews.length}</div>
            <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">Reviews</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 text-center border border-gray-100 dark:border-gray-700">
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
                  className="flex-shrink-0 w-32 h-40 rounded-xl overflow-hidden bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow"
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
                  <div key={review.id} className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700">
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
        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'swipe' })}
            className="py-3 px-4 rounded-xl bg-accent/10 text-accent font-semibold hover:bg-accent/20 transition-colors"
          >
            Discover More
          </button>
          <button
            onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'ai-chat' })}
            className="py-3 px-4 rounded-xl bg-gray-200 dark:bg-gray-700 text-dark dark:text-gray-100 font-semibold hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
          >
            Re-run AI Setup
          </button>
        </div>
      </div>
    </div>
  )
}
