import { useState } from 'react'
import { motion } from 'framer-motion'
import { useApp } from '../context/AppContext'
import { StarRating } from '../components/StarRating'

export function DetailScreen() {
  const { state, dispatch } = useApp()
  const [reviewText, setReviewText] = useState('')
  const [reviewRating, setReviewRating] = useState(0)

  const restaurant = state.restaurants.find((r) => r.id === state.selectedRestaurantId)
  if (!restaurant) return null

  const restaurantReviews = state.reviews.filter((r) => r.restaurantId === restaurant!.id)

  function handleSubmitReview() {
    if (reviewRating > 0 && reviewText.trim()) {
      const newReview = {
        id: Math.random().toString(36).substr(2, 9),
        restaurantId: restaurant!.id,
        author: state.profile.name,
        rating: reviewRating,
        text: reviewText,
        date: new Date().toLocaleDateString(),
      }
      dispatch({ type: 'ADD_REVIEW', payload: newReview })
      setReviewText('')
      setReviewRating(0)
    }
  }

  return (
    <div className="min-h-screen bg-cream dark:bg-gray-900 pb-8">
      {/* Header with photo and back button */}
      <motion.div
        initial={{ y: 0 }}
        className="relative h-64 bg-gray-200 overflow-hidden"
      >
        <img
          src={restaurant.photo}
          alt={restaurant.name}
          className="w-full h-full object-cover"
          onError={(e) => {
            ;(e.target as HTMLImageElement).style.display = 'none'
          }}
        />
        <button
          onClick={() => dispatch({ type: 'SELECT_RESTAURANT', payload: null })}
          className="absolute top-6 left-6 w-10 h-10 glass rounded-full flex items-center justify-center shadow-lg transition-all active:scale-90 hover:scale-105"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      </motion.div>

      <div className="px-4 max-w-2xl mx-auto">
        {/* Info Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-strong rounded-3xl -mt-12 relative z-10 p-6 mb-6"
        >
          <h1 className="text-3xl font-bold tracking-tight text-dark dark:text-gray-100 mb-1">{restaurant.name}</h1>
          <p className="text-accent font-medium mb-4">{restaurant.cuisine}</p>

          <div className="grid grid-cols-2 gap-3 mb-6 pb-6 border-b border-white/30 dark:border-gray-700/50">
            <div className="glass-sm rounded-xl p-3">
              <p className="text-xs text-gray-400 dark:text-gray-500 mb-1">Rating</p>
              <div className="flex items-center gap-2">
                <span className="text-yellow-400">⭐</span>
                <span className="font-bold text-lg text-dark dark:text-gray-100">{restaurant.rating}</span>
              </div>
            </div>
            <div className="glass-sm rounded-xl p-3">
              <p className="text-xs text-gray-400 dark:text-gray-500 mb-1">Price</p>
              <span className="font-bold text-lg text-dark dark:text-gray-100">{'$'.repeat(restaurant.priceLevel)}</span>
            </div>
            <div className="glass-sm rounded-xl p-3">
              <p className="text-xs text-gray-400 dark:text-gray-500 mb-1">Distance</p>
              <span className="font-semibold text-dark dark:text-gray-100">{restaurant.distance.toFixed(1)} km</span>
            </div>
            <div className="glass-sm rounded-xl p-3">
              <p className="text-xs text-gray-400 dark:text-gray-500 mb-1">Hours</p>
              <span className="font-semibold text-dark dark:text-gray-100 text-sm">{restaurant.hours}</span>
            </div>
          </div>

          <div className="mb-4">
            <p className="text-xs text-gray-400 dark:text-gray-500 mb-2">Address</p>
            <p className="text-sm text-dark dark:text-gray-100">{restaurant.address}</p>
          </div>

          <a
            href={restaurant.bookingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3 bg-accent text-white rounded-full font-medium transition-all active:scale-95 text-center inline-block shadow-accent-glow hover:shadow-accent-glow-lg"
          >
            Reserve a Table
          </a>
        </motion.div>

        {/* Why It Matched */}
        {restaurant.matchReasons.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-sm rounded-2xl p-6 mb-6"
          >
            <h3 className="font-bold text-dark dark:text-gray-100 mb-3">Why It Matched</h3>
            <div className="flex flex-wrap gap-2">
              {restaurant.matchReasons.map((reason) => (
                <span key={reason} className="text-xs bg-accent/10 text-accent border border-accent/20 px-3 py-1.5 rounded-full font-medium">
                  {reason}
                </span>
              ))}
            </div>
          </motion.div>
        )}

        {/* Reviews Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-sm rounded-2xl p-6 mb-6"
        >
          <h3 className="font-bold text-dark dark:text-gray-100 mb-4">Reviews ({restaurantReviews.length})</h3>

          {restaurantReviews.length === 0 ? (
            <p className="text-sm text-gray-400 dark:text-gray-500 mb-4">No reviews yet. Be the first!</p>
          ) : (
            <div className="space-y-4 mb-6 pb-6 border-b border-gray-100 dark:border-gray-700">
              {restaurantReviews.map((review) => (
                <div key={review.id}>
                  <div className="flex items-start justify-between mb-1">
                    <span className="font-semibold text-sm text-dark dark:text-gray-100">{review.author}</span>
                    <span className="text-xs text-gray-400 dark:text-gray-500">{review.date}</span>
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <StarRating value={review.rating} readonly size="sm" />
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{review.text}</p>
                </div>
              ))}
            </div>
          )}

          {/* Write Review Form */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-gray-400 dark:text-gray-500 font-medium mb-2">Your Rating</label>
              <StarRating value={reviewRating} onChange={setReviewRating} />
            </div>
            <div>
              <label className="block text-xs text-gray-400 dark:text-gray-500 font-medium mb-2">Your Review</label>
              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Share your experience..."
                className="w-full px-4 py-3 glass-sm rounded-xl text-sm text-dark dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-accent/30 transition-colors resize-none"
                rows={3}
              />
            </div>
            <button
              onClick={handleSubmitReview}
              disabled={reviewRating === 0 || !reviewText.trim()}
              className={`w-full py-3 rounded-full font-medium transition-all text-sm ${
                reviewRating > 0 && reviewText.trim()
                  ? 'bg-accent text-white active:scale-95 shadow-accent-glow'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-300 dark:text-gray-500 cursor-not-allowed'
              }`}
            >
              Submit Review
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
