import { useApp } from '../context/AppContext'

export function BottomNav() {
  const { state, dispatch } = useApp()

  const tabs = [
    { id: 'swipe', label: 'Discover', icon: '🍽' },
    { id: 'saved', label: 'Saved', icon: '❤️', badge: state.likedIds.size },
    { id: 'feed', label: 'Feed', icon: '🏠' },
    { id: 'profile', label: 'Profile', icon: state.profile.avatarEmoji },
  ]

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 flex safe-area-pb">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => dispatch({ type: 'SET_SCREEN', payload: tab.id as any })}
          className={`flex-1 flex flex-col items-center py-3 gap-1 transition-colors relative ${
            state.screen === tab.id ? 'text-accent' : 'text-gray-400 dark:text-gray-500'
          }`}
        >
          <span className="text-xl">{tab.icon}</span>
          <span className="text-xs font-medium">{tab.label}</span>
          {tab.badge ? (
            <span className="absolute top-2 right-2 bg-accent text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
              {tab.badge}
            </span>
          ) : null}
        </button>
      ))}
    </div>
  )
}
