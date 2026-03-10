import { createContext, useContext, useReducer, ReactNode } from 'react'
import { AppState, AppAction, Screen, AppUser } from '../types'

function getInitialState(): AppState {
  // Clear old data on first app load (fresh session)
  if (!sessionStorage.getItem('tm_session_started')) {
    localStorage.clear()
    sessionStorage.setItem('tm_session_started', 'true')
  }

  // Check for existing user
  const userJson = localStorage.getItem('tm_user')
  const user: AppUser | null = userJson ? JSON.parse(userJson) : null

  const onboardingDone = localStorage.getItem('tm_onboarding_done')
  const profileName = localStorage.getItem('tm_profile_name') || 'Foodie'
  const profileAvatar = localStorage.getItem('tm_profile_avatar') || '🍜'
  const darkModeStr = localStorage.getItem('tm_dark_mode')
  const darkMode = darkModeStr ? JSON.parse(darkModeStr) : false

  // Determine initial screen
  let initialScreen: Screen = 'welcome' // default: no user
  if (user) {
    // User exists
    initialScreen = onboardingDone ? 'ai-chat' : 'onboarding'
  }

  return {
    screen: initialScreen,
    user,
    prefs: null,
    likedIds: new Set<string>(),
    reviews: [],
    selectedRestaurantId: null,
    restaurants: [],
    loading: false,
    error: null,
    profile: { name: profileName, avatarEmoji: profileAvatar },
    onboardingComplete: !!onboardingDone,
    seenIds: new Set<string>(),
    flavorVector: null,
    chatbotOpen: false,
    chatHistory: [],
    darkMode,
    swipeSession: { likedTraits: {}, passedTraits: {} },
    // Social dining
    diningMode: null,
    soloDinerProfile: null,
    availableDiners: [],
    matchRequests: [],
    seenDinerIds: new Set<string>(),
    selectedDiningRestaurantId: null,
    selectedDiningTime: null,
  }
}

const initialState = getInitialState()

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_SCREEN':
      return { ...state, screen: action.payload }
    case 'SET_USER': {
      if (action.payload) {
        localStorage.setItem('tm_user', JSON.stringify(action.payload))
      } else {
        localStorage.removeItem('tm_user')
      }
      return { ...state, user: action.payload }
    }
    case 'SET_PREFS':
      return { ...state, prefs: action.payload, screen: ['feed', 'swipe'].includes(state.screen) ? state.screen : ('ai-suggestions' as Screen) }
    case 'LIKE': {
      const likedIds = new Set(state.likedIds)
      likedIds.add(action.payload)
      return { ...state, likedIds }
    }
    case 'DISLIKE':
      return state
    case 'ADD_REVIEW':
      return { ...state, reviews: [...state.reviews, action.payload] }
    case 'SELECT_RESTAURANT':
      return {
        ...state,
        selectedRestaurantId: action.payload,
        screen: action.payload ? 'detail' : state.screen,
      }
    case 'SET_RESTAURANTS':
      return { ...state, restaurants: action.payload, error: null }
    case 'SET_LOADING':
      return { ...state, loading: action.payload }
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false }
    case 'COMPLETE_ONBOARDING':
      localStorage.setItem('tm_onboarding_done', 'true')
      return { ...state, screen: 'ai-chat', onboardingComplete: true }
    case 'SET_PROFILE': {
      localStorage.setItem('tm_profile_name', action.payload.name)
      localStorage.setItem('tm_profile_avatar', action.payload.avatarEmoji)
      return { ...state, profile: action.payload }
    }
    case 'RESET_PREFS': {
      localStorage.removeItem('tm_onboarding_done')
      localStorage.removeItem('tm_profile_name')
      localStorage.removeItem('tm_profile_avatar')
      localStorage.removeItem('tm_user')
      localStorage.removeItem('tm_allergies')
      return {
        ...state,
        user: null,
        prefs: null,
        likedIds: new Set(),
        reviews: [],
        seenIds: new Set(),
        selectedRestaurantId: null,
        screen: 'welcome',
        profile: { name: 'Foodie', avatarEmoji: '🍜' },
        flavorVector: null,
        chatHistory: [],
        chatbotOpen: false,
        swipeSession: { likedTraits: {}, passedTraits: {} },
      }
    }
    case 'MARK_SEEN': {
      const seenIds = new Set(state.seenIds)
      seenIds.add(action.payload)
      return { ...state, seenIds }
    }
    case 'SET_FLAVOR_VECTOR':
      return { ...state, flavorVector: action.payload }
    case 'SET_CHATBOT_OPEN':
      return { ...state, chatbotOpen: action.payload }
    case 'SET_CHAT_HISTORY':
      return { ...state, chatHistory: action.payload }
    case 'APPEND_CHAT_MESSAGE':
      return { ...state, chatHistory: [...state.chatHistory, action.payload] }
    case 'UPDATE_LAST_ASSISTANT_MESSAGE': {
      const h = [...state.chatHistory]
      const last = h[h.length - 1]
      if (last?.role === 'assistant') h[h.length - 1] = { ...last, content: action.payload }
      return { ...state, chatHistory: h }
    }
    case 'TOGGLE_DARK_MODE': {
      const newDarkMode = !state.darkMode
      localStorage.setItem('tm_dark_mode', JSON.stringify(newDarkMode))
      return { ...state, darkMode: newDarkMode }
    }
    case 'RECORD_SWIPE_TRAITS': {
      const { traits, direction } = action.payload
      const session = { ...state.swipeSession }
      if (direction === 'like') {
        traits.forEach((t) => {
          session.likedTraits[t] = (session.likedTraits[t] || 0) + 1
        })
      } else {
        traits.forEach((t) => {
          session.passedTraits[t] = (session.passedTraits[t] || 0) + 0.5
        })
      }
      return { ...state, swipeSession: session }
    }
    default:
      return state
  }
}

interface AppContextType {
  state: AppState
  dispatch: React.Dispatch<AppAction>
}

const AppContext = createContext<AppContextType | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState)
  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
