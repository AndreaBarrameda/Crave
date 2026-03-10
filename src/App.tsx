import { useEffect } from 'react'
import { AnimatePresence } from 'framer-motion'
import { useApp } from './context/AppContext'
import { WelcomeScreen } from './screens/WelcomeScreen'
import { AuthScreen } from './screens/AuthScreen'
import { ProfileSetupScreen } from './screens/ProfileSetupScreen'
import { LocationSelectionScreen } from './screens/LocationSelectionScreen'
import { AllergiesScreen } from './screens/AllergiesScreen'
import { MoodSetup } from './screens/MoodSetup'
import { PreferenceScreen } from './screens/AIChatOnboarding'
import { AISuggestionsScreen } from './screens/AISuggestionsScreen'
import { SwipeScreen } from './screens/SwipeScreen'
import { SavedScreen } from './screens/SavedScreen'
import { DetailScreen } from './screens/DetailScreen'
import { OnboardingScreen } from './screens/OnboardingScreen'
import { FeedScreen } from './screens/FeedScreen'
import { ProfileScreen } from './screens/ProfileScreen'
import { PerfectMatchScreen } from './screens/PerfectMatchScreen'
import { SocialDiningScreen } from './screens/SocialDiningScreen'
import { BottomNav } from './components/BottomNav'
import { ChatBot } from './components/ChatBot'

export function App() {
  const { state } = useApp()

  // Apply dark mode class to document
  useEffect(() => {
    if (state.darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [state.darkMode])

  // Auto-clear localStorage if ?reset=true in URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('reset') === 'true') {
      localStorage.clear()
      window.location.href = window.location.pathname
    }
  }, [])

  const showBottomNav = !['welcome', 'auth', 'onboarding', 'profile-setup', 'location', 'allergies', 'craving', 'mood-setup', 'ai-chat', 'ai-suggestions', 'detail', 'perfect-match', 'social-dining'].includes(state.screen)

  return (
    <div className="w-screen h-screen bg-cream dark:bg-gray-900 overflow-hidden">
      <AnimatePresence mode="wait">
        {state.screen === 'welcome' && <WelcomeScreen key="welcome" />}
        {state.screen === 'auth' && <AuthScreen key="auth" />}
        {state.screen === 'onboarding' && <OnboardingScreen key="onboarding" />}
        {state.screen === 'profile-setup' && <ProfileSetupScreen key="profile-setup" />}
        {state.screen === 'location' && <LocationSelectionScreen key="location" />}
        {state.screen === 'allergies' && <AllergiesScreen key="allergies" />}
        {state.screen === 'craving' && <PreferenceScreen key="craving" />}
        {state.screen === 'mood-setup' && <MoodSetup key="mood" />}
        {state.screen === 'ai-chat' && <PreferenceScreen key="ai-chat" />}
        {state.screen === 'ai-suggestions' && <AISuggestionsScreen key="ai-suggestions" />}
        {state.screen === 'swipe' && <SwipeScreen key="swipe" />}
        {state.screen === 'saved' && <SavedScreen key="saved" />}
        {state.screen === 'detail' && <DetailScreen key="detail" />}
        {state.screen === 'feed' && <FeedScreen key="feed" />}
        {state.screen === 'profile' && <ProfileScreen key="profile" />}
        {state.screen === 'perfect-match' && <PerfectMatchScreen key="perfect-match" />}
        {state.screen === 'social-dining' && <SocialDiningScreen key="social-dining" />}
      </AnimatePresence>
      {showBottomNav && <BottomNav />}
      {showBottomNav && <ChatBot />}
    </div>
  )
}
