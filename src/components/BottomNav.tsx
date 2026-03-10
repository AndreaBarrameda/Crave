import { useApp } from '../context/AppContext'

function IconDiscover({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
      <path d="M11 8v6M8 11h6" />
    </svg>
  )
}

function IconSaved({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" stroke="none">
      <path d="M6 2a2 2 0 0 0-2 2v17.3a.7.7 0 0 0 1.1.58L12 17.5l6.9 4.38A.7.7 0 0 0 20 21.3V4a2 2 0 0 0-2-2H6z" />
    </svg>
  )
}

function IconFeed({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" stroke="none">
      <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
    </svg>
  )
}

function IconProfile({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" stroke="none">
      <path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-5.33 0-8 2.67-8 4v1a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1c0-1.33-2.67-4-8-4z" />
    </svg>
  )
}

function IconPerfectMatch({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" stroke="none">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  )
}

function IconSocialDining({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" stroke="none">
      <path d="M17 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V7l-4-4zm-5 16c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm3-10H5V5h10v4z" />
    </svg>
  )
}

export function BottomNav() {
  const { state, dispatch } = useApp()

  const tabs = [
    { id: 'swipe', label: 'Discover', Icon: IconDiscover },
    { id: 'saved', label: 'Saved', Icon: IconSaved, badge: state.likedIds.size },
    { id: 'feed', label: 'Feed', Icon: IconFeed },
    { id: 'perfect-match', label: 'Perfect', Icon: IconPerfectMatch },
    { id: 'social-dining', label: 'Dining', Icon: IconSocialDining, badge: state.matchRequests.length },
    { id: 'profile', label: 'Profile', Icon: IconProfile },
  ]

  return (
    <div className="fixed bottom-0 left-0 right-0 glass-strong border-t border-white/50 flex safe-area-pb z-50">
      {tabs.map((tab) => {
        const isActive = state.screen === tab.id
        return (
          <button
            key={tab.id}
            onClick={() => dispatch({ type: 'SET_SCREEN', payload: tab.id as any })}
            className={`flex-1 flex flex-col items-center py-3 gap-1 transition-all duration-200 relative ${
              isActive
                ? 'text-accent scale-105'
                : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
            }`}
          >
            {isActive && (
              <span className="absolute top-1 left-1/2 -translate-x-1/2 w-5 h-1 bg-accent rounded-full" />
            )}
            <tab.Icon className="w-6 h-6" />
            <span className="text-xs font-medium">{tab.label}</span>
            {tab.badge ? (
              <span className="absolute top-2 right-2 bg-accent text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center shadow-sm animate-scale-in">
                {tab.badge}
              </span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
