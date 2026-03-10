import { useState } from 'react'
import { motion } from 'framer-motion'
import { useApp } from '../context/AppContext'
import { StarRating } from '../components/StarRating'

const EMOJI_OPTIONS = ['🍜', '🍕', '🍔', '🍱', '🌮', '🍣', '🥘', '🍲', '🥗', '🍛', '🧆', '🥙']

export function ProfileScreen() {
  const { state, dispatch } = useApp()
  const [isEditing, setIsEditing] = useState(false)
  const [tempName, setTempName] = useState(state.profile.name)
  const [tempEmoji, setTempEmoji] = useState(state.profile.avatarEmoji)
  const [showResetConfirm, setShowResetConfirm] = useState(false)
  const [activeTab, setActiveTab] = useState<'diary' | 'social'>('diary')

  function saveProfile() {
    dispatch({
      type: 'SET_PROFILE',
      payload: { name: tempName, avatarEmoji: tempEmoji },
    })
    setIsEditing(false)
  }

  function resetEverything() {
    dispatch({ type: 'RESET_PREFS' })
    setShowResetConfirm(false)
  }

  function replayOnboarding() {
    localStorage.removeItem('tm_onboarding_done')
    dispatch({ type: 'SET_SCREEN', payload: 'onboarding' })
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="w-screen h-screen overflow-y-auto pb-20 bg-cream"
    >
      {/* Header */}
      <div className="sticky top-0 z-10 glass-strong dark:bg-gray-900/85 border-b border-white/40 dark:border-gray-700/50 px-6 py-4 flex items-center justify-between">
        <button
          onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'feed' })}
          className="text-xl text-gray-600 dark:text-gray-400 hover:text-dark dark:hover:text-gray-200 transition-colors"
        >
          ‹
        </button>
        <h1 className="flex-1 text-center font-semibold text-dark dark:text-gray-100">Profile</h1>
        <button
          onClick={() => dispatch({ type: 'TOGGLE_DARK_MODE' })}
          className="text-xl transition-colors text-gray-600 dark:text-gray-400 hover:text-dark dark:hover:text-gray-200"
        >
          {state.darkMode ? '☀️' : '🌙'}
        </button>
      </div>

      <div className="px-6 space-y-6 py-6">
        {/* Avatar Editor */}
        <div className="glass rounded-3xl p-6 space-y-4">
          <div className="flex flex-col items-center gap-4">
            {/* Avatar Display */}
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="text-6xl hover:scale-110 transition-transform"
            >
              {isEditing ? tempEmoji : state.profile.avatarEmoji}
            </button>
            <div className="text-center">
              {isEditing ? (
                <input
                  type="text"
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  className="glass-sm rounded-lg px-3 py-2 w-full text-center font-semibold text-dark dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-accent/50"
                />
              ) : (
                <h2 className="text-xl font-semibold text-dark">{state.profile.name}</h2>
              )}
            </div>
          </div>

          {/* Emoji Picker */}
          {isEditing && (
            <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
              <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-3">Choose avatar</p>
              <div className="grid grid-cols-6 gap-2">
                {EMOJI_OPTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => setTempEmoji(emoji)}
                    className={`text-3xl p-2 rounded-lg transition-all ${
                      tempEmoji === emoji
                        ? 'bg-accent/20 ring-2 ring-accent'
                        : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Save/Edit Button */}
          {isEditing && (
            <button
              onClick={saveProfile}
              className="w-full py-2 bg-accent text-white rounded-full font-semibold hover:bg-accent/90 transition-colors shadow-accent-glow"
            >
              Save
            </button>
          )}

          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="w-full py-2 text-accent font-semibold hover:bg-accent/10 rounded-lg transition-colors"
            >
              Edit Profile
            </button>
          )}
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-3 gap-3">
          <div className="glass-sm rounded-2xl p-4 text-center">
            <div className="text-2xl font-bold text-accent">{state.likedIds.size}</div>
            <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">Saved</div>
          </div>
          <div className="glass-sm rounded-2xl p-4 text-center">
            <div className="text-2xl font-bold text-accent">{state.reviews.length}</div>
            <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">Reviews</div>
          </div>
          <div className="glass-sm rounded-2xl p-4 text-center">
            <div className="text-2xl font-bold text-accent">{state.seenIds.size}</div>
            <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">Explored</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 glass-sm rounded-2xl p-1.5">
          <button
            onClick={() => setActiveTab('diary')}
            className={`flex-1 py-2 px-4 rounded-xl font-semibold transition-all duration-150 text-sm ${
              activeTab === 'diary' ? 'bg-accent text-white shadow-accent-glow' : 'text-gray-600 dark:text-gray-400'
            }`}
          >
            📔 Food Diary
          </button>
          <button
            onClick={() => setActiveTab('social')}
            className={`flex-1 py-2 px-4 rounded-xl font-semibold transition-all duration-150 text-sm ${
              activeTab === 'social' ? 'bg-accent text-white shadow-accent-glow' : 'text-gray-600 dark:text-gray-400'
            }`}
          >
            👥 Social
          </button>
        </div>

        {/* Food Diary Content */}
        {activeTab === 'diary' && (
          <div className="space-y-4">
            {state.likedIds.size > 0 ? (
              <div>
                <h3 className="font-semibold text-dark dark:text-gray-100 mb-3">Your Saved Foods</h3>
                <div className="grid grid-cols-2 gap-3">
                  {Array.from(state.likedIds).map((_foodId, idx) => (
                    <div
                      key={idx}
                      className="glass-sm rounded-xl p-4 text-center"
                    >
                      <div className="text-3xl mb-2">❤️</div>
                      <p className="text-xs font-semibold text-dark dark:text-gray-100">Saved Food</p>
                      <button className="text-xs text-accent mt-2 hover:underline">
                        Share ↗️
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="glass-sm rounded-2xl p-8 text-center">
                <p className="text-gray-500 dark:text-gray-400 text-sm">No saved foods yet</p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Start swiping and save!</p>
              </div>
            )}
          </div>
        )}

        {/* Social Content */}
        {activeTab === 'social' && (
          <div className="space-y-4">
            {/* Friends Activity */}
            <div>
              <h3 className="font-semibold text-dark dark:text-gray-100 mb-3">Friends Activity</h3>
              <div className="space-y-2">
                <div className="glass-sm rounded-xl p-3">
                  <p className="text-sm text-dark dark:text-gray-100">👋 Alex loved Ramen</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">2 hours ago</p>
                </div>
                <div className="glass-sm rounded-xl p-3">
                  <p className="text-sm text-dark dark:text-gray-100">⭐ Jordan reviewed Thai Pad</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">4 hours ago</p>
                </div>
                <div className="glass-sm rounded-xl p-3">
                  <p className="text-sm text-dark dark:text-gray-100">🔖 Sam saved Tiramisu</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">1 day ago</p>
                </div>
              </div>
            </div>

            {/* Trending Foods */}
            <div>
              <h3 className="font-semibold text-dark dark:text-gray-100 mb-3">Trending This Week</h3>
              <div className="glass-sm rounded-xl divide-y divide-white/30 dark:divide-gray-700/50">
                <div className="p-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-dark dark:text-gray-100">🍣 Sushi</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">456 saves</p>
                  </div>
                  <span className="text-lg">🔥</span>
                </div>
                <div className="p-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-dark dark:text-gray-100">🍜 Ramen</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">389 saves</p>
                  </div>
                  <span className="text-lg">🔥</span>
                </div>
                <div className="p-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-dark dark:text-gray-100">🍰 Desserts</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">234 saves</p>
                  </div>
                  <span className="text-lg">🔥</span>
                </div>
              </div>
            </div>

            {/* Follow Friends */}
            <div>
              <h3 className="font-semibold text-dark dark:text-gray-100 mb-3">Follow Friends</h3>
              <div className="space-y-2">
                {['Jordan', 'Casey', 'Taylor'].map((name) => (
                  <div
                    key={name}
                    className="glass-sm rounded-xl p-3 flex items-center justify-between"
                  >
                    <span className="text-sm font-medium text-dark dark:text-gray-100">{name}</span>
                    <button className="text-xs bg-accent text-white px-3 py-1 rounded-full">
                      Follow
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Review History */}
        {state.reviews.length > 0 && (
          <div className="space-y-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <h3 className="font-semibold text-dark dark:text-gray-100">Reviews</h3>
            <div className="space-y-3">
              {state.reviews.slice(0, 3).map((review) => (
                <div key={review.id} className="glass-sm rounded-xl p-3">
                  <StarRating value={review.rating} readonly size="sm" />
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">{review.text}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Danger Zone */}
        <div className="space-y-3 pt-4 border-t border-gray-200 dark:border-gray-700">
          <h3 className="font-semibold text-red-600 text-sm">Danger Zone</h3>

          <button
            onClick={() => setShowResetConfirm(true)}
            className="w-full py-3 px-4 border-2 border-red-400/70 text-red-600 rounded-full font-semibold hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
          >
            Reset Everything
          </button>

          {showResetConfirm && (
            <div className="bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg p-3 space-y-2">
              <p className="text-xs text-red-700 dark:text-red-200 font-semibold">Clear all data?</p>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowResetConfirm(false)}
                  className="flex-1 py-2 text-xs bg-white dark:bg-gray-800 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={resetEverything}
                  className="flex-1 py-2 text-xs bg-red-600 text-white rounded-lg font-semibold"
                >
                  Confirm
                </button>
              </div>
            </div>
          )}

          <button
            onClick={replayOnboarding}
            className="w-full py-3 px-4 glass-sm text-dark dark:text-gray-100 rounded-full font-semibold hover:opacity-80 transition-opacity"
          >
            Replay Onboarding
          </button>
        </div>
      </div>
    </motion.div>
  )
}
