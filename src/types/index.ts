export interface Restaurant {
  id: string
  name: string
  cuisine: string
  priceLevel: 1 | 2 | 3 | 4
  distance: number // in km
  rating: number // 1-5
  photo: string
  address: string
  hours?: string
  bookingUrl: string
  tags: string[]
  matchReasons: string[]
  lat?: number
  lng?: number
  placeId?: string
}

export type TasteNote = 'Salty/Savory' | 'Sweet' | 'Sour/Tangy' | 'Spicy/Hot' | 'Bitter/Roasty'
export type TextureNote = 'Crispy' | 'Creamy' | 'Juicy/Meaty' | 'Warm/Soupy' | 'Cold/Refreshing'
export type FlavorProfile =
  | 'Garlicky' | 'Smoky/Grilled' | 'Buttery' | 'Herby/Fresh' | 'Rich/Fatty'
  | 'Light/Clean' | 'Sweet-Salty' | 'Spicy-Sour' | 'Mala' | 'Teriyaki-style'

export interface FlavorVector {
  tastes: TasteNote[]
  textures: TextureNote[]
  profiles: FlavorProfile[]
  location: string
  groupSize: 'solo' | 'small' | 'large'
  priceLevel?: 1 | 2 | 3 | 4
  notes?: string
}

export type ChatRole = 'user' | 'assistant' | 'system'

export interface ChatMessage {
  id: string
  role: ChatRole
  content: string
  isStreaming?: boolean
}

export interface UserPrefs {
  mood: string
  craving: string
  cuisine: string
  groupSize: string
  location?: string
  lat?: number
  lng?: number
  flavorVector?: FlavorVector
  allergies?: string[]
}

export type FoodFlavor = 'sweet' | 'savory' | 'spicy' | 'sour' | 'creamy' | 'smoky'
export type FoodTemperature = 'hot' | 'warm' | 'cold'
export type FoodFullness = 'light' | 'medium' | 'heavy'
export type FoodMood = 'comfort' | 'indulgent' | 'refreshing' | 'healthy' | 'adventurous' | 'familiar'

export type Protein = 'chicken' | 'beef' | 'seafood' | 'pasta' | 'dessert' | 'coffee'
export type Cuisine = 'Filipino' | 'Oriental' | 'Japanese' | 'Korean' | 'American' | 'Italian' | 'Chinese' | 'Thai' | 'Indian' | 'Mexican' | 'Mediterranean'

export interface GeneratedDish {
  id: string
  name: string
  description: string
  flavor_profile: string
  why_authentic: string
  protein: Protein
  cuisine: Cuisine
}

export interface Food {
  id: string
  name: string
  restaurantId: string
  restaurantName: string
  cuisine: string
  photo: string
  description?: string
  tags: string[]
  rating?: number
  price?: number
  calories?: number
  isSpicy?: boolean
  isVegetarian?: boolean
  isDrink?: boolean
  flavor?: FoodFlavor[]
  temperature?: FoodTemperature
  fullness?: FoodFullness
  foodMood?: FoodMood[]
  traitPills?: string[]
  shortReason?: string
  matchScore?: number
  matchReasons?: string[]
  distance?: number // in km
  isOpen?: boolean
  hours?: string
  protein?: Protein
}

export interface Review {
  id: string
  restaurantId: string
  author: string
  rating: number
  text: string
  photo?: string
  date: string
}

export interface AppUser {
  name: string
  email: string
}

export type DiningMode = 'solo' | 'friends' | 'date' | 'business'
export type OpenToType = 'food-companion' | 'drinking-buddy' | 'travel-buddies' | 'local-friend'

export interface SoloDinerProfile {
  id: string
  name: string
  age: number
  avatarEmoji: string
  craving: string
  restaurantId: string
  restaurantName: string
  diningTime: string // "7:30 pm"
  openTo: OpenToType[]
  bio?: string
  timestamp: number
}

export interface MatchRequest {
  id: string
  senderId: string
  senderName: string
  receiverId: string
  dinerProfile: SoloDinerProfile
  status: 'pending' | 'accepted' | 'rejected'
  createdAt: number
}

export type Screen = 'welcome' | 'auth' | 'guest' | 'onboarding' | 'profile-setup' | 'location' | 'allergies' | 'craving' | 'mood-setup' | 'ai-chat' | 'ai-suggestions' | 'swipe' | 'saved' | 'detail' | 'feed' | 'profile' | 'perfect-match' | 'social-dining'

export interface UserProfile {
  name: string
  avatarEmoji: string
}

export interface AppState {
  screen: Screen
  user: AppUser | null
  prefs: UserPrefs | null
  likedIds: Set<string>
  reviews: Review[]
  selectedRestaurantId: string | null
  restaurants: Restaurant[]
  loading: boolean
  error: string | null
  profile: UserProfile
  onboardingComplete: boolean
  seenIds: Set<string>
  flavorVector: FlavorVector | null
  chatbotOpen: boolean
  chatHistory: ChatMessage[]
  darkMode: boolean
  swipeSession: {
    likedTraits: Record<string, number>
    passedTraits: Record<string, number>
  }
  // Social dining mode
  diningMode: DiningMode | null
  soloDinerProfile: SoloDinerProfile | null
  availableDiners: SoloDinerProfile[]
  matchRequests: MatchRequest[]
  seenDinerIds: Set<string>
  selectedDiningRestaurantId: string | null
  selectedDiningTime: string | null
}

export type AppAction =
  | { type: 'SET_SCREEN'; payload: Screen }
  | { type: 'SET_USER'; payload: AppUser | null }
  | { type: 'SET_PREFS'; payload: UserPrefs }
  | { type: 'LIKE'; payload: string }
  | { type: 'DISLIKE'; payload: string }
  | { type: 'ADD_REVIEW'; payload: Review }
  | { type: 'SELECT_RESTAURANT'; payload: string | null }
  | { type: 'SET_RESTAURANTS'; payload: Restaurant[] }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'COMPLETE_ONBOARDING' }
  | { type: 'SET_PROFILE'; payload: UserProfile }
  | { type: 'RESET_PREFS' }
  | { type: 'MARK_SEEN'; payload: string }
  | { type: 'SET_FLAVOR_VECTOR'; payload: FlavorVector }
  | { type: 'SET_CHATBOT_OPEN'; payload: boolean }
  | { type: 'SET_CHAT_HISTORY'; payload: ChatMessage[] }
  | { type: 'APPEND_CHAT_MESSAGE'; payload: ChatMessage }
  | { type: 'UPDATE_LAST_ASSISTANT_MESSAGE'; payload: string }
  | { type: 'TOGGLE_DARK_MODE' }
  | { type: 'RECORD_SWIPE_TRAITS'; payload: { traits: string[]; direction: 'like' | 'pass' } }
  // Social dining
  | { type: 'SET_DINING_MODE'; payload: DiningMode }
  | { type: 'SET_SOLO_DINER_PROFILE'; payload: SoloDinerProfile }
  | { type: 'SET_AVAILABLE_DINERS'; payload: SoloDinerProfile[] }
  | { type: 'SEND_MATCH_REQUEST'; payload: { dinerId: string; profile: SoloDinerProfile } }
  | { type: 'APPROVE_MATCH'; payload: string } // matchRequestId
  | { type: 'REJECT_MATCH'; payload: string } // matchRequestId
  | { type: 'MARK_DINER_SEEN'; payload: string } // dinerId
  | { type: 'SET_DINING_RESTAURANT'; payload: string } // restaurantId
  | { type: 'SET_DINING_TIME'; payload: string } // time string
