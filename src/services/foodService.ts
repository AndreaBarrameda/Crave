import { Food, Restaurant, UserPrefs, FoodFlavor, FoodTemperature, FoodFullness, FoodMood } from '../types'

// Craving intent map — translates abstract cravings to structured attribute weights
const CRAVING_INTENT_MAP: Record<
  string,
  { flavors: string[]; temperatures: string[]; fullness: string[]; moods: string[] }
> = {
  comfort: { flavors: ['savory', 'creamy', 'smoky'], temperatures: ['warm', 'hot'], fullness: ['medium', 'heavy'], moods: ['comfort', 'familiar'] },
  refreshing: { flavors: ['sour', 'sweet'], temperatures: ['cold'], fullness: ['light'], moods: ['refreshing', 'healthy'] },
  indulgent: { flavors: ['creamy', 'sweet', 'smoky'], temperatures: ['warm', 'hot'], fullness: ['heavy'], moods: ['indulgent'] },
  healthy: { flavors: ['sour', 'sweet'], temperatures: ['cold', 'warm'], fullness: ['light'], moods: ['healthy', 'refreshing'] },
  adventurous: { flavors: ['spicy', 'sour', 'smoky'], temperatures: ['hot', 'warm'], fullness: ['medium'], moods: ['adventurous'] },
  light: { flavors: ['sour', 'sweet'], temperatures: ['cold'], fullness: ['light'], moods: ['healthy', 'refreshing'] },
  heavy: { flavors: ['savory', 'creamy', 'smoky'], temperatures: ['hot', 'warm'], fullness: ['heavy'], moods: ['comfort', 'indulgent'] },
  sweet: { flavors: ['sweet', 'creamy'], temperatures: ['cold', 'warm'], fullness: ['light', 'medium'], moods: ['indulgent', 'refreshing'] },
  spicy: { flavors: ['spicy', 'sour'], temperatures: ['hot', 'warm'], fullness: ['medium'], moods: ['adventurous'] },
  warm: { flavors: ['savory', 'smoky'], temperatures: ['warm', 'hot'], fullness: ['medium'], moods: ['comfort', 'familiar'] },
  cold: { flavors: ['sweet', 'sour'], temperatures: ['cold'], fullness: ['light'], moods: ['refreshing'] },
}

/**
 * Derive structured attributes from food name, cuisine, and tags
 */
function deriveFoodAttributes(food: Partial<Food>): {
  flavor: FoodFlavor[]
  temperature: FoodTemperature
  fullness: FoodFullness
  foodMood: FoodMood[]
} {
  const flavor: FoodFlavor[] = []
  let temperature: FoodTemperature = 'warm'
  let fullness: FoodFullness = 'medium'
  const foodMood: FoodMood[] = []

  const foodName = (food.name || '').toLowerCase()
  const foodCuisine = (food.cuisine || '').toLowerCase()
  const foodTags = (food.tags || []).map((t) => t.toLowerCase())

  // Derive flavors
  if (food.isSpicy || foodTags.some((t) => t.includes('spicy'))) {
    flavor.push('spicy')
  }
  if (foodTags.some((t) => t.includes('creamy') || t.includes('rich'))) {
    flavor.push('creamy')
  }
  if (foodTags.some((t) => t.includes('savory') || t.includes('umami'))) {
    flavor.push('savory')
  }
  if (foodTags.some((t) => t.includes('sweet'))) {
    flavor.push('sweet')
  }
  if (foodTags.some((t) => t.includes('sour') || t.includes('tangy'))) {
    flavor.push('sour')
  }
  if (foodTags.some((t) => t.includes('smoky') || t.includes('grilled') || t.includes('bbq'))) {
    flavor.push('smoky')
  }
  if (flavor.length === 0) {
    flavor.push('savory') // default
  }

  // Derive temperature
  if (foodTags.some((t) => t.includes('cold') || t.includes('iced') || t.includes('refreshing'))) {
    temperature = 'cold'
  } else if (foodCuisine.includes('ice cream') || foodCuisine.includes('salad') || foodName.includes('iced')) {
    temperature = 'cold'
  } else if (foodTags.some((t) => t.includes('hot') || t.includes('warm') || t.includes('soupy'))) {
    temperature = 'hot'
  } else if (
    ['coffee', 'milk tea', 'pasta', 'thai', 'japanese', 'italian', 'chinese', 'grilled', 'breakfast'].some((c) =>
      foodCuisine.includes(c)
    )
  ) {
    temperature = 'warm'
  } else {
    temperature = 'warm' // default
  }

  // Derive fullness
  if (food.isDrink || foodTags.some((t) => t.includes('light')) || foodCuisine.includes('salad')) {
    fullness = 'light'
  } else if (foodTags.some((t) => t.includes('filling') || t.includes('heavy') || t.includes('rich'))) {
    fullness = 'heavy'
  } else {
    fullness = 'medium'
  }

  // Derive foodMood
  if (foodTags.some((t) => t.includes('comfort') || t.includes('traditional') || t.includes('familiar'))) {
    foodMood.push('comfort')
  }
  if (
    ['ice cream', 'dessert', 'pastry', 'chocolate', 'indulgent', 'premium'].some((c) => foodCuisine.includes(c) || foodTags.some((t) => t.includes(c)))
  ) {
    foodMood.push('indulgent')
  }
  if (foodTags.some((t) => t.includes('refreshing') || t.includes('light') || t.includes('fresh'))) {
    foodMood.push('refreshing')
  }
  if (foodTags.some((t) => t.includes('healthy') || t.includes('clean') || t.includes('light'))) {
    foodMood.push('healthy')
  }
  if (food.isSpicy || foodTags.some((t) => t.includes('spicy'))) {
    foodMood.push('adventurous')
  }
  if (foodTags.some((t) => t.includes('traditional'))) {
    foodMood.push('familiar')
  }
  if (foodMood.length === 0) {
    foodMood.push('familiar') // default
  }

  return { flavor: [...new Set(flavor)], temperature, fullness, foodMood: [...new Set(foodMood)] }
}

/**
 * Derive trait pills from food attributes — max 2 readable traits for display
 */
function deriveTraitPills(food: Partial<Food>): string[] {
  const pills: string[] = []

  // Temperature first (most visually descriptive)
  if (food.temperature === 'cold') pills.push('Cold')
  else if (food.temperature === 'hot') pills.push('Hot')
  else if (food.temperature === 'warm') pills.push('Warm')

  // Then primary flavor
  if (food.flavor?.includes('spicy')) pills.push('Spicy')
  else if (food.flavor?.includes('creamy')) pills.push('Creamy')
  else if (food.flavor?.includes('savory')) pills.push('Savory')
  else if (food.flavor?.includes('sweet')) pills.push('Sweet')
  else if (food.flavor?.includes('smoky')) pills.push('Smoky')
  else if (food.flavor?.includes('sour')) pills.push('Tangy')

  // Fallback: fullness descriptor
  if (pills.length < 2) {
    if (food.fullness === 'heavy') pills.push('Filling')
    else if (food.fullness === 'light') pills.push('Light')
  }

  return pills.slice(0, 2)
}

/**
 * Score a food for user based on craving intent, session traits, distance, open status, and rating
 */
function scoreFoodForUser(
  food: Food,
  craving: string,
  swipeSession: { likedTraits: Record<string, number>; passedTraits: Record<string, number> }
): { score: number; topSignals: string[] } {
  let score = 0
  const topSignals: string[] = []

  // 1. Craving intent match (40%) — semantic + keyword
  if (craving) {
    const cravingLower = craving.toLowerCase()
    let cravingScore = 0

    // Expand craving to intents
    Object.entries(CRAVING_INTENT_MAP).forEach(([intent, weights]) => {
      if (cravingLower.includes(intent)) {
        // Check attribute matches
        if (food.flavor && weights.flavors.some((f) => food.flavor!.includes(f as FoodFlavor))) {
          cravingScore += 15
          topSignals.push(`${intent} match`)
        }
        if (food.temperature && weights.temperatures.includes(food.temperature)) {
          cravingScore += 10
          topSignals.push(`${intent} temp`)
        }
        if (food.fullness && weights.fullness.includes(food.fullness)) {
          cravingScore += 10
          topSignals.push(`${intent} fullness`)
        }
        if (food.foodMood && weights.moods.some((m) => food.foodMood!.includes(m as FoodMood))) {
          cravingScore += 15
          topSignals.push(`${intent} mood`)
        }
      }
    })

    // Direct keyword matching on name, cuisine, tags
    const keywords = cravingLower.split(/[,\s.!?]+/).filter((w) => w.length > 2)
    keywords.forEach((keyword) => {
      if (food.name.toLowerCase().includes(keyword)) {
        cravingScore += 20
        topSignals.push(`name match "${keyword}"`)
      }
      if (food.cuisine.toLowerCase().includes(keyword)) {
        cravingScore += 18
        topSignals.push(`cuisine "${keyword}"`)
      }
      if (food.tags?.some((t) => t.toLowerCase().includes(keyword))) {
        cravingScore += 12
        topSignals.push(`tag "${keyword}"`)
      }
    })

    score += cravingScore * 0.4
  }

  // 2. Session swipe trait inference (25%)
  if (food.flavor || food.foodMood) {
    let sessionScore = 0

    // Match liked traits
    if (food.flavor) {
      food.flavor.forEach((f) => {
        if (swipeSession.likedTraits[f]) {
          sessionScore += swipeSession.likedTraits[f] * 3
          topSignals.push(`you liked ${f}`)
        }
        if (swipeSession.passedTraits[f]) {
          sessionScore -= swipeSession.passedTraits[f] * 1.5
        }
      })
    }
    if (food.foodMood) {
      food.foodMood.forEach((m) => {
        if (swipeSession.likedTraits[m]) {
          sessionScore += swipeSession.likedTraits[m] * 2
          topSignals.push(`you liked ${m}`)
        }
        if (swipeSession.passedTraits[m]) {
          sessionScore -= swipeSession.passedTraits[m]
        }
      })
    }
    if (food.temperature && swipeSession.likedTraits[food.temperature]) {
      sessionScore += swipeSession.likedTraits[food.temperature] * 2
      topSignals.push(`you liked ${food.temperature}`)
    }

    score += sessionScore * 0.25
  }

  // 3. Distance (10%)
  let distanceScore = 0
  if (food.distance) {
    if (food.distance < 1) distanceScore = 10
    else if (food.distance < 2) distanceScore = 7
    else if (food.distance < 3) distanceScore = 5
    else distanceScore = 2
    if (distanceScore > 0) topSignals.push(`${food.distance.toFixed(1)}km away`)
  }
  score += distanceScore * 0.1

  // 4. Open now (10%)
  let openScore = 0
  if (food.isOpen === true) {
    openScore = 10
    topSignals.push('open now')
  } else if (food.isOpen === false) {
    openScore = -25 // heavy penalty but not total exclusion
    topSignals.push('closed')
  }
  score += openScore * 0.1

  // 5. Rating (10%)
  const ratingScore = (food.rating || 3.0) - 3.0
  score += ratingScore * 5 * 0.1
  if (food.rating) topSignals.push(`${food.rating.toFixed(1)}★`)

  // 6. Small random jitter for variety (reduced from ±8 to ±3)
  score += (Math.random() - 0.5) * 3

  return {
    score,
    topSignals: topSignals.slice(0, 3), // Keep top 3 signals
  }
}

/**
 * Generate a short, punchy match reason from scoring signals
 */
function generateShortMatchReason(topSignals: string[], food: Food, craving: string): string {
  // Rule-based short reasons based on top signals
  const signalsStr = topSignals.join(' ').toLowerCase()

  // Temperature + flavor combo
  if (food.temperature && food.flavor?.length) {
    const tempLabel = food.temperature === 'cold' ? 'Cold' : food.temperature === 'hot' ? 'Hot' : 'Warm'
    const flavorLabel = food.flavor[0].charAt(0).toUpperCase() + food.flavor[0].slice(1)
    if (topSignals.some((s) => s.includes('match') || s.includes(craving))) {
      return `${tempLabel} & ${flavorLabel}`
    }
  }

  // Mood-based
  if (food.foodMood?.includes('comfort')) return 'Great comfort pick'
  if (food.foodMood?.includes('indulgent')) return 'Rich & indulgent'
  if (food.foodMood?.includes('healthy')) return 'Healthy pick'
  if (food.foodMood?.includes('refreshing')) return 'Cool & refreshing'
  if (food.foodMood?.includes('adventurous')) return 'Bold & adventurous'

  // Craving-specific
  if (craving.toLowerCase().includes('spicy') && food.isSpicy) return 'Hits the spicy'
  if (craving.toLowerCase().includes('comfort')) return 'Comfort food'
  if (craving.toLowerCase().includes('light')) return 'Light & fresh'
  if (craving.toLowerCase().includes('sweet')) return 'Sweet treat'

  // Score-based fallbacks
  if (topSignals.includes('open now')) return 'Open now nearby'
  if (signalsStr.includes('you liked')) return 'Similar to your likes'
  if (topSignals.some((s) => s.includes('★'))) return 'Popular pick'

  // Generic
  if (food.temperature && food.flavor) {
    const tempLabel = food.temperature === 'cold' ? 'Cold' : food.temperature === 'hot' ? 'Hot' : 'Warm'
    const flavorLabel = food.flavor[0].charAt(0).toUpperCase() + food.flavor[0].slice(1)
    return `${tempLabel} & ${flavorLabel}`
  }

  return 'Great choice'
}

// Mock food database - each cuisine has signature dishes
const FOOD_DATABASE: Partial<Food>[] = [
  // Coffee & Beverages
  {
    name: 'Espresso',
    cuisine: 'Coffee',
    description: 'Rich, concentrated shot of Italian coffee',
    tags: ['coffee', 'bitter', 'roasty', 'strong', 'quick'],
    photo: 'https://images.unsplash.com/photo-1559056169-641ef0ac8b9d?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
  {
    name: 'Cappuccino',
    cuisine: 'Coffee',
    description: 'Espresso with steamed milk and foam',
    tags: ['coffee', 'creamy', 'warm', 'smooth', 'italian'],
    photo: 'https://images.unsplash.com/photo-1517668808822-9ebb02ae2a0e?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
  {
    name: 'Iced Latte',
    cuisine: 'Coffee',
    description: 'Cold espresso with milk and ice',
    tags: ['coffee', 'cold', 'refreshing', 'creamy', 'smooth'],
    photo: 'https://images.unsplash.com/photo-1517701550927-30cf4ba20d38?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
  {
    name: 'Mocha',
    cuisine: 'Coffee',
    description: 'Espresso with chocolate and steamed milk',
    tags: ['coffee', 'chocolate', 'sweet', 'creamy', 'warm'],
    photo: 'https://images.unsplash.com/photo-1578365746322-22e889f0f773?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
  {
    name: 'Affogato',
    cuisine: 'Coffee',
    description: 'Vanilla ice cream drowned in hot espresso',
    tags: ['coffee', 'sweet', 'creamy', 'dessert', 'indulgent'],
    photo: 'https://images.unsplash.com/photo-1585518419759-ce2b05f8ea98?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
    isDrink: true,
  },
  {
    name: 'Cold Brew',
    cuisine: 'Coffee',
    description: 'Smooth cold-steeped coffee, naturally sweet',
    tags: ['coffee', 'cold', 'refreshing', 'smooth', 'drink'],
    photo: 'https://images.unsplash.com/photo-1517668808822-9ebb02ae2a0e?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
    isDrink: true,
  },
  {
    name: 'Caramel Frappuccino',
    cuisine: 'Coffee',
    description: 'Icy blended coffee with sweet caramel and whipped cream',
    tags: ['coffee', 'cold', 'sweet', 'creamy', 'drink'],
    photo: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
    isDrink: true,
  },
  // Milk Tea
  {
    name: 'Taro Milk Tea',
    cuisine: 'Milk Tea',
    description: 'Creamy purple taro root tea with tapioca pearls',
    tags: ['milk tea', 'sweet', 'creamy', 'cold', 'boba', 'drink'],
    photo: 'https://images.unsplash.com/photo-1599599810694-ad08eae63ee0?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
    isDrink: true,
  },
  {
    name: 'Brown Sugar Boba',
    cuisine: 'Milk Tea',
    description: 'Sweet milk tea with chewy caramelized brown sugar boba',
    tags: ['milk tea', 'boba', 'sweet', 'creamy', 'drink'],
    photo: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
    isDrink: true,
  },
  {
    name: 'Wintermelon Tea',
    cuisine: 'Milk Tea',
    description: 'Light, refreshing wintermelon tea with milk',
    tags: ['milk tea', 'light', 'refreshing', 'sweet', 'drink'],
    photo: 'https://images.unsplash.com/photo-1527080394000-e1587348b547?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
    isDrink: true,
  },
  {
    name: 'Oolong Milk Tea',
    cuisine: 'Milk Tea',
    description: 'Rich oolong tea with velvety steamed milk',
    tags: ['milk tea', 'warm', 'creamy', 'drink'],
    photo: 'https://images.unsplash.com/photo-1517668808822-9ebb02ae2a0e?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
    isDrink: true,
  },
  {
    name: 'Matcha Latte',
    cuisine: 'Milk Tea',
    description: 'Frothy green matcha tea with steamed milk',
    tags: ['matcha', 'creamy', 'warm', 'drink', 'tea'],
    photo: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
    isDrink: true,
  },
  // Pastry
  {
    name: 'Croissant',
    cuisine: 'Pastry',
    description: 'Buttery, flaky French pastry',
    tags: ['pastry', 'crispy', 'buttery', 'breakfast', 'baked'],
    photo: 'https://images.unsplash.com/photo-1612874742237-6526221fcf4f?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
  {
    name: 'Cinnamon Roll',
    cuisine: 'Pastry',
    description: 'Warm, gooey cinnamon roll with icing',
    tags: ['pastry', 'sweet', 'warm', 'comfort', 'baked'],
    photo: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
  {
    name: 'Blueberry Muffin',
    cuisine: 'Pastry',
    description: 'Fluffy muffin loaded with fresh blueberries',
    tags: ['pastry', 'sweet', 'fruity', 'light', 'baked'],
    photo: 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
  {
    name: 'Almond Danish',
    cuisine: 'Pastry',
    description: 'Sweet Danish pastry with almond filling',
    tags: ['pastry', 'sweet', 'nutty', 'baked', 'breakfast'],
    photo: 'https://images.unsplash.com/photo-1585518419759-ce2b05f8ea98?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
  {
    name: 'Cheese Bread',
    cuisine: 'Pastry',
    description: 'Soft bread with melted cheddar cheese on top',
    tags: ['pastry', 'cheesy', 'savory', 'baked', 'warm'],
    photo: 'https://images.unsplash.com/photo-1599599810694-ad08eae63ee0?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
  {
    name: 'Strawberry Tart',
    cuisine: 'Pastry',
    description: 'Crisp pastry shell with custard and fresh strawberries',
    tags: ['pastry', 'sweet', 'fruity', 'elegant', 'baked'],
    photo: 'https://images.unsplash.com/photo-1535920527894-b400fb4ef0b5?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
  // Ice Cream
  {
    name: 'Mango Sorbet',
    cuisine: 'Ice Cream',
    description: 'Refreshing tropical mango ice without dairy',
    tags: ['ice cream', 'fruity', 'cold', 'refreshing', 'light'],
    photo: 'https://images.unsplash.com/photo-1563245372-f403bf289076?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
  {
    name: 'Ube Ice Cream',
    cuisine: 'Ice Cream',
    description: 'Creamy purple ube root ice cream, Filipino favorite',
    tags: ['ice cream', 'sweet', 'creamy', 'cold', 'traditional'],
    photo: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
  {
    name: 'Strawberry Sundae',
    cuisine: 'Ice Cream',
    description: 'Vanilla ice cream with strawberries, syrup, and whipped cream',
    tags: ['ice cream', 'sweet', 'fruity', 'cold', 'indulgent'],
    photo: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
  {
    name: 'Cookies & Cream',
    cuisine: 'Ice Cream',
    description: 'Creamy vanilla with chocolate cookie chunks',
    tags: ['ice cream', 'sweet', 'creamy', 'cold', 'comfort'],
    photo: 'https://images.unsplash.com/photo-1572346aa2f8-4b94-8e1c-42b0b7f8c2f9?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
  {
    name: 'Salted Caramel Gelato',
    cuisine: 'Ice Cream',
    description: 'Rich Italian gelato with sweet and salty caramel swirl',
    tags: ['ice cream', 'sweet', 'creamy', 'cold', 'premium'],
    photo: 'https://images.unsplash.com/photo-1563245372-f403bf289076?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
  // Juice & Smoothie
  {
    name: 'Mango Shake',
    cuisine: 'Juice & Smoothie',
    description: 'Thick, creamy mango shake with condensed milk',
    tags: ['smoothie', 'mango', 'sweet', 'creamy', 'drink'],
    photo: 'https://images.unsplash.com/photo-1527080394000-e1587348b547?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
    isDrink: true,
  },
  {
    name: 'Strawberry Smoothie',
    cuisine: 'Juice & Smoothie',
    description: 'Fresh strawberry blend with yogurt and honey',
    tags: ['smoothie', 'fruity', 'light', 'healthy', 'drink'],
    photo: 'https://images.unsplash.com/photo-1527080394000-e1587348b547?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
    isDrink: true,
  },
  {
    name: 'Watermelon Juice',
    cuisine: 'Juice & Smoothie',
    description: 'Refreshing cold watermelon juice with lime',
    tags: ['juice', 'refreshing', 'light', 'cold', 'drink'],
    photo: 'https://images.unsplash.com/photo-1599599810694-ad08eae63ee0?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
    isDrink: true,
  },
  {
    name: 'Green Detox Smoothie',
    cuisine: 'Juice & Smoothie',
    description: 'Spinach, kale, green apple and ginger blend',
    tags: ['smoothie', 'healthy', 'light', 'fresh', 'drink'],
    photo: 'https://images.unsplash.com/photo-1527080394000-e1587348b547?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
    isDrink: true,
  },
  {
    name: 'Pineapple Cooler',
    cuisine: 'Juice & Smoothie',
    description: 'Tropical pineapple juice with coconut water',
    tags: ['juice', 'tropical', 'refreshing', 'sweet', 'drink'],
    photo: 'https://images.unsplash.com/photo-1599599810694-ad08eae63ee0?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
    isDrink: true,
  },
  // Desserts
  {
    name: 'Chocolate Lava Cake',
    cuisine: 'Dessert',
    description: 'Warm chocolate cake with molten center',
    tags: ['dessert', 'sweet', 'chocolate', 'warm', 'indulgent'],
    photo: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
  {
    name: 'Mango Cheesecake',
    cuisine: 'Dessert',
    description: 'Creamy cheesecake with fresh mango topping',
    tags: ['dessert', 'sweet', 'creamy', 'fruity', 'light'],
    photo: 'https://images.unsplash.com/photo-1533134242443-742ae80e7d64?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
  {
    name: 'Tiramisu',
    cuisine: 'Dessert',
    description: 'Italian dessert with mascarpone and espresso',
    tags: ['dessert', 'sweet', 'creamy', 'coffee', 'italian'],
    photo: 'https://images.unsplash.com/photo-1571877227200-a0fb556c2a8e?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
  {
    name: 'Matcha Ice Cream',
    cuisine: 'Dessert',
    description: 'Creamy green tea ice cream',
    tags: ['dessert', 'sweet', 'cold', 'refreshing', 'light'],
    photo: 'https://images.unsplash.com/photo-1563805042-7684c019e157?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
  {
    name: 'Churros',
    cuisine: 'Dessert',
    description: 'Crispy fried dough with chocolate sauce',
    tags: ['dessert', 'crispy', 'sweet', 'fried', 'comfort'],
    photo: 'https://images.unsplash.com/photo-1612440856355-d0a16e311d01?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
  {
    name: 'Crème Brûlée',
    cuisine: 'Dessert',
    description: 'Silky custard with caramelized sugar top',
    tags: ['dessert', 'sweet', 'creamy', 'rich', 'elegant'],
    photo: 'https://images.unsplash.com/photo-1470959375944-7acc4e3fee0a?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
  {
    name: 'Leche Flan',
    cuisine: 'Dessert',
    description: 'Filipino caramel custard dessert',
    tags: ['dessert', 'sweet', 'creamy', 'traditional', 'caramel'],
    photo: 'https://images.unsplash.com/photo-1488477181946-6428a0291840?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
  {
    name: 'Brownies',
    cuisine: 'Dessert',
    description: 'Fudgy chocolate brownies',
    tags: ['dessert', 'sweet', 'chocolate', 'rich', 'comfort'],
    photo: 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
  {
    name: 'Fruit Tart',
    cuisine: 'Dessert',
    description: 'Crispy pastry filled with custard and fresh fruit',
    tags: ['dessert', 'sweet', 'fresh', 'light', 'elegant'],
    photo: 'https://images.unsplash.com/photo-1535920527894-b400fb4ef0b5?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
  {
    name: 'Strawberry Shortcake',
    cuisine: 'Dessert',
    description: 'Fluffy cake with whipped cream and fresh strawberries',
    tags: ['dessert', 'sweet', 'fruity', 'light', 'fluffy'],
    photo: 'https://images.unsplash.com/photo-1584511835256-705fa1d0f01c?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
  // Breakfast
  {
    name: 'Eggs Benedict',
    cuisine: 'Breakfast',
    description: 'Toasted English muffin with poached eggs and hollandaise',
    tags: ['breakfast', 'rich', 'creamy', 'savory', 'warm'],
    photo: 'https://images.unsplash.com/photo-1574158622682-e40e69881006?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: false,
  },
  {
    name: 'Pancakes with Maple Syrup',
    cuisine: 'Breakfast',
    description: 'Fluffy pancakes with butter and maple syrup',
    tags: ['breakfast', 'sweet', 'comfort', 'fluffy', 'warm'],
    photo: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
  {
    name: 'Avocado Toast',
    cuisine: 'Breakfast',
    description: 'Whole grain toast with smashed avocado and egg',
    tags: ['breakfast', 'fresh', 'light', 'healthy', 'vegetarian'],
    photo: 'https://images.unsplash.com/photo-1515811590769-180099cde64e?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
  {
    name: 'Shakshuka',
    cuisine: 'Breakfast',
    description: 'Eggs poached in spicy tomato sauce',
    tags: ['breakfast', 'spicy', 'warm', 'savory', 'middle-eastern'],
    photo: 'https://images.unsplash.com/photo-1625949304868-551a8d8c6f76?w=500&h=500&fit=crop',
    isSpicy: true,
    isVegetarian: true,
  },
  // Fast Food
  {
    name: 'Crispy Fried Chicken',
    cuisine: 'Fast Food',
    description: 'Golden fried chicken with crispy coating',
    tags: ['fast-food', 'crispy', 'fried', 'savory', 'comfort'],
    photo: 'https://images.unsplash.com/photo-1626082063570-4d6ab6dd93ef?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: false,
  },
  {
    name: 'Classic Cheeseburger',
    cuisine: 'Fast Food',
    description: 'Juicy beef patty with melted cheese',
    tags: ['fast-food', 'burger', 'savory', 'juicy', 'comfort'],
    photo: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: false,
  },
  {
    name: 'French Fries',
    cuisine: 'Fast Food',
    description: 'Crispy golden fried potatoes',
    tags: ['fast-food', 'crispy', 'fried', 'comfort', 'quick'],
    photo: 'https://images.unsplash.com/photo-1585238341710-4b4e6784d0e0?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
  // Salads
  {
    name: 'Caesar Salad',
    cuisine: 'Salad',
    description: 'Crisp romaine with creamy caesar dressing and parmesan',
    tags: ['salad', 'fresh', 'light', 'creamy', 'healthy'],
    photo: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
  {
    name: 'Greek Salad',
    cuisine: 'Salad',
    description: 'Fresh veggies with feta cheese and olives',
    tags: ['salad', 'fresh', 'light', 'healthy', 'tangy'],
    photo: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
  {
    name: 'Grilled Chicken Salad',
    cuisine: 'Salad',
    description: 'Mixed greens with grilled chicken breast',
    tags: ['salad', 'fresh', 'light', 'healthy', 'protein'],
    photo: 'https://images.unsplash.com/photo-1567521464027-f127ff144326?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: false,
  },
  // Filipino dishes
  {
    name: 'Adobo',
    cuisine: 'Filipino',
    description: 'Braised meat in vinegar, soy sauce, and spices',
    tags: ['salty', 'savory', 'warm', 'traditional', 'comfort'],
    photo: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: false,
  },
  {
    name: 'Sinigang',
    cuisine: 'Filipino',
    description: 'Sour tamarind soup with meat and vegetables',
    tags: ['sour', 'tangy', 'warm', 'comfort', 'traditional'],
    photo: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: false,
  },
  {
    name: 'Kare-Kare',
    cuisine: 'Filipino',
    description: 'Peanut-based stew with vegetables and meat',
    tags: ['creamy', 'rich', 'warm', 'comfort', 'traditional'],
    photo: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: false,
  },
  {
    name: 'Lumpia',
    cuisine: 'Filipino',
    description: 'Fried spring rolls with meat and vegetables',
    tags: ['crispy', 'savory', 'fried', 'appetizer'],
    photo: 'https://images.unsplash.com/photo-1623321165601-e2e11daf5a14?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: false,
  },
  // Seafood dishes
  {
    name: 'Grilled Fish',
    cuisine: 'Seafood',
    description: 'Fresh grilled fish with lemon and herbs',
    tags: ['grilled', 'seafood', 'fresh', 'light', 'herby'],
    photo: 'https://images.unsplash.com/photo-1580959375944-abd7e991f971?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: false,
  },
  {
    name: 'Shrimp Scampi',
    cuisine: 'Seafood',
    description: 'Garlic butter shrimp with pasta',
    tags: ['garlicky', 'seafood', 'buttery', 'rich', 'creamy'],
    photo: 'https://images.unsplash.com/photo-1599599810694-ad08eae63ee0?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: false,
  },
  {
    name: 'Ceviche',
    cuisine: 'Seafood',
    description: 'Raw fish cured in citrus juice',
    tags: ['sour', 'tangy', 'cold', 'refreshing', 'fresh'],
    photo: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&h=500&fit=crop',
    isSpicy: true,
    isVegetarian: false,
  },
  // Thai dishes
  {
    name: 'Pad Thai',
    cuisine: 'Thai',
    description: 'Stir-fried noodles with shrimp and peanuts',
    tags: ['spicy', 'sweet-salty', 'asian', 'noodles'],
    photo: 'https://images.unsplash.com/photo-1455619452474-d2be8b1e4e31?w=500&h=500&fit=crop',
    isSpicy: true,
    isVegetarian: false,
  },
  {
    name: 'Tom Yum Soup',
    cuisine: 'Thai',
    description: 'Spicy and sour soup with lemongrass',
    tags: ['spicy', 'sour', 'warm', 'thai', 'aromatic'],
    photo: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&h=500&fit=crop',
    isSpicy: true,
    isVegetarian: false,
  },
  {
    name: 'Green Curry',
    cuisine: 'Thai',
    description: 'Creamy green curry with chicken and vegetables',
    tags: ['spicy', 'creamy', 'thai', 'warm', 'aromatic'],
    photo: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&h=500&fit=crop',
    isSpicy: true,
    isVegetarian: false,
  },
  // Japanese dishes
  {
    name: 'Sushi Roll',
    cuisine: 'Japanese',
    description: 'Fresh fish and vegetables wrapped in rice and seaweed',
    tags: ['fresh', 'light', 'cold', 'japanese', 'clean'],
    photo: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: false,
  },
  {
    name: 'Tonkotsu Ramen',
    cuisine: 'Japanese',
    description: 'Rich pork bone broth noodle soup',
    tags: ['warm', 'creamy', 'rich', 'noodles', 'japanese'],
    photo: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: false,
  },
  {
    name: 'Teriyaki Chicken',
    cuisine: 'Japanese',
    description: 'Glazed chicken with sesame and sweet soy sauce',
    tags: ['sweet-salty', 'japanese', 'teriyaki', 'savory', 'umami'],
    photo: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: false,
  },
  {
    name: 'Miso Soup',
    cuisine: 'Japanese',
    description: 'Warm salty soup with tofu and seaweed',
    tags: ['warm', 'umami', 'japanese', 'savory', 'light'],
    photo: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
  {
    name: 'Tempura',
    cuisine: 'Japanese',
    description: 'Light and crispy battered vegetables and shrimp',
    tags: ['crispy', 'japanese', 'light', 'fresh', 'fried'],
    photo: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: false,
  },
  {
    name: 'Yakitori',
    cuisine: 'Japanese',
    description: 'Grilled chicken skewers with teriyaki sauce',
    tags: ['grilled', 'japanese', 'umami', 'savory', 'warm'],
    photo: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: false,
  },
  {
    name: 'Unagi (Eel)',
    cuisine: 'Japanese',
    description: 'Glazed freshwater eel with sweet soy glaze',
    tags: ['umami', 'japanese', 'savory', 'rich', 'warm'],
    photo: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: false,
  },
  {
    name: 'Edamame',
    cuisine: 'Japanese',
    description: 'Steamed soybeans with sea salt',
    tags: ['fresh', 'japanese', 'light', 'savory', 'healthy'],
    photo: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
  // Italian dishes
  {
    name: 'Spaghetti Carbonara',
    cuisine: 'Italian',
    description: 'Creamy pasta with bacon and parmesan',
    tags: ['creamy', 'buttery', 'rich', 'italian', 'pasta'],
    photo: 'https://images.unsplash.com/photo-1612874742237-6526221fcf4f?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: false,
  },
  {
    name: 'Margherita Pizza',
    cuisine: 'Italian',
    description: 'Fresh mozzarella, basil, and tomato pizza',
    tags: ['fresh', 'herby', 'italian', 'light'],
    photo: 'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
  {
    name: 'Risotto',
    cuisine: 'Italian',
    description: 'Creamy arborio rice with mushrooms and parmesan',
    tags: ['creamy', 'rich', 'italian', 'warm', 'comfort'],
    photo: 'https://images.unsplash.com/photo-1476124369162-f4978d5a9d64?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
  // Chinese dishes
  {
    name: 'Kung Pao Chicken',
    cuisine: 'Chinese',
    description: 'Spicy stir-fried chicken with peanuts',
    tags: ['spicy', 'garlicky', 'chinese', 'savory', 'warm'],
    photo: 'https://images.unsplash.com/photo-1606802686431-8c145b89da15?w=500&h=500&fit=crop',
    isSpicy: true,
    isVegetarian: false,
  },
  {
    name: 'Dumplings',
    cuisine: 'Chinese',
    description: 'Steamed or fried pork and vegetable dumplings',
    tags: ['savory', 'warm', 'chinese', 'comfort', 'appetizer'],
    photo: 'https://images.unsplash.com/photo-1563245372-f403bf289096?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: false,
  },
  {
    name: 'Mapo Tofu',
    cuisine: 'Chinese',
    description: 'Spicy tofu in chili and bean paste sauce',
    tags: ['spicy', 'mala', 'sichuan', 'tofu', 'warm'],
    photo: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&h=500&fit=crop',
    isSpicy: true,
    isVegetarian: true,
  },
  // Umami-Rich Dishes
  {
    name: 'Mushroom Risotto',
    cuisine: 'Italian',
    description: 'Creamy rice with mushrooms and parmesan (umami bomb)',
    tags: ['umami', 'creamy', 'rich', 'warm', 'savory'],
    photo: 'https://images.unsplash.com/photo-1476124369162-f4978d5a9d64?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
  {
    name: 'Beef Steak',
    cuisine: 'Grilled',
    description: 'Premium aged beef with umami-rich crust',
    tags: ['umami', 'grilled', 'juicy', 'meaty', 'savory'],
    photo: 'https://images.unsplash.com/photo-1460306855917-335d671fb3d4?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: false,
  },
  {
    name: 'Tomato Pasta',
    cuisine: 'Italian',
    description: 'Al dente pasta with rich tomato and basil sauce',
    tags: ['umami', 'italian', 'savory', 'warm', 'fresh'],
    photo: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
  {
    name: 'Chicken Stock Soup',
    cuisine: 'Comfort',
    description: 'Rich, savory broth with vegetables',
    tags: ['umami', 'warm', 'savory', 'comfort', 'healthy'],
    photo: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: false,
  },
  // Grilled/BBQ dishes
  {
    name: 'BBQ Ribs',
    cuisine: 'Grilled',
    description: 'Smoky, tender BBQ ribs with sauce',
    tags: ['smoky', 'grilled', 'bbq', 'juicy', 'meaty', 'umami'],
    photo: 'https://images.unsplash.com/photo-1555939594-58d7cb561341?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: false,
  },
  {
    name: 'Grilled Steak',
    cuisine: 'Grilled',
    description: 'Premium beef steak, perfectly grilled',
    tags: ['grilled', 'juicy', 'meaty', 'premium', 'savory'],
    photo: 'https://images.unsplash.com/photo-1460306855917-335d671fb3d4?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: false,
  },
  {
    name: 'Grilled Vegetables',
    cuisine: 'Grilled',
    description: 'Seasonal vegetables grilled with herbs',
    tags: ['grilled', 'fresh', 'herby', 'light', 'vegetarian'],
    photo: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500&h=500&fit=crop',
    isSpicy: false,
    isVegetarian: true,
  },
]

/**
 * Generate food recommendations based on restaurants and user preferences
 */
export async function generateFoodRecommendations(
  restaurants: Restaurant[],
  prefs: UserPrefs | null,
  _flavorVector: any | null
): Promise<Food[]> {
  const foods: Food[] = []

  // Map restaurants to available foods
  restaurants.forEach((restaurant) => {
    // Extract cuisine type from restaurant
    const cuisineMatch = restaurant.cuisine.match(/[A-Z][a-z]+|[A-Z]{2,}(?=[A-Z][a-z])|[A-Z]{2,}$/)
    const cuisineType = cuisineMatch ? cuisineMatch[0] : 'Asian'

    // Find foods matching this cuisine
    const matchingFoods = FOOD_DATABASE.filter(
      (food) => food.cuisine?.toLowerCase() === cuisineType.toLowerCase()
    )

    // Take first 1-3 foods per restaurant to avoid duplication
    matchingFoods.slice(0, 2).forEach((food, _foodIdx: number) => {
      // Check if restaurant is open (mock logic)
      const currentHour = new Date().getHours()
      const isOpen = currentHour >= 10 && currentHour < 22 // Assume 10am-10pm

      const foodObject: Food = {
        id: `${restaurant.id}-food-${_foodIdx}`,
        name: food.name || '',
        restaurantId: restaurant.id,
        restaurantName: restaurant.name,
        cuisine: food.cuisine || '',
        photo: food.photo || restaurant.photo,
        description: food.description,
        tags: food.tags || [],
        rating: restaurant.rating,
        isSpicy: food.isSpicy,
        isVegetarian: food.isVegetarian,
        price: restaurant.priceLevel,
        distance: restaurant.distance,
        isOpen,
        hours: restaurant.hours,
      }

      // Derive food attributes
      const attributes = deriveFoodAttributes(foodObject)
      foodObject.flavor = attributes.flavor
      foodObject.temperature = attributes.temperature
      foodObject.fullness = attributes.fullness
      foodObject.foodMood = attributes.foodMood
      foodObject.traitPills = deriveTraitPills(foodObject)

      foods.push(foodObject)
    })
  })

  // Score foods by user's craving
  if (prefs?.craving) {
    const swipeSession = { likedTraits: {}, passedTraits: {} } // Empty session for initial recommendations
    foods.forEach((food) => {
      const { score, topSignals } = scoreFoodForUser(food, prefs.craving || '', swipeSession)
      food.matchScore = score
      food.shortReason = generateShortMatchReason(topSignals, food, prefs.craving || '')
      food.matchReasons = topSignals.slice(0, 2) // Keep top 2 for compatibility
    })

    // Sort by match score
    foods.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0))
  }

  return foods.slice(0, 30) // Return top 30 foods
}

/**
 * Get featured food for hero card - highest scoring food
 */
export function getFeaturedFood(foods: Food[]): Food | null {
  if (foods.length === 0) return null
  return foods[0]
}

/**
 * Craving-focused similarity scoring for infinite recommendations
 * Scores foods based primarily on how well they match user's craving text
 */
export function scoreByPreferenceSimilarity(
  foods: Food[],
  craving: string,
  _mood: string,
  _cuisines: string[],
  _dietary: string[],
  _occasion: string,
  _priceLevel: number | undefined,
  swipeSession?: { likedTraits: Record<string, number>; passedTraits: Record<string, number> }
): Food[] {
  const session = swipeSession || { likedTraits: {}, passedTraits: {} }

  const scored = foods.map((food) => {
    const { score, topSignals } = scoreFoodForUser(food, craving, session)
    food.matchScore = score
    food.shortReason = generateShortMatchReason(topSignals, food, craving)
    food.matchReasons = topSignals.slice(0, 2) // Keep for compatibility
    return food
  })

  // Sort by score, then shuffle items with similar scores for variety
  const sorted = scored.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0))

  // Group foods by similar score bands (within 5 points) and shuffle within each group
  const result: Food[] = []
  let i = 0
  while (i < sorted.length) {
    const baseScore = sorted[i].matchScore || 0
    const band: Food[] = [sorted[i]]

    // Collect all foods within 5 points of this one
    let j = i + 1
    while (j < sorted.length && (sorted[j].matchScore || 0) >= baseScore - 5) {
      band.push(sorted[j])
      j++
    }

    // Shuffle this band for variety
    for (let k = band.length - 1; k > 0; k--) {
      const randomIdx = Math.floor(Math.random() * (k + 1));
      [band[k], band[randomIdx]] = [band[randomIdx], band[k]]
    }

    result.push(...band)
    i = j
  }

  return result.slice(0, Math.min(foods.length, 100))
}

/**
 * Generate infinite food recommendations with batching
 * Returns a new batch of foods each time called
 * Early batches: highly filtered by craving
 * Later batches: gradually add randomization
 */
export function generateInfiniteBatch(
  restaurants: any[],
  batchNumber: number,
  userCraving: string,
  userMood: string,
  userCuisines: string[],
  userDietary: string[],
  _userOccasion: string,
  swipeSession?: { likedTraits: Record<string, number>; passedTraits: Record<string, number> }
): Food[] {
  const foods: Food[] = []

  // Randomness increases gradually: batch 1 = 0%, batch 2 = 5%, batch 3 = 20%, batch 4 = 50%, batch 5+ = 100%
  let randomnessLevel = 0
  if (batchNumber === 2) randomnessLevel = 0.05
  else if (batchNumber === 3) randomnessLevel = 0.2
  else if (batchNumber === 4) randomnessLevel = 0.5
  else if (batchNumber >= 5) randomnessLevel = 1.0

  // Vary batch size based on batch number
  const foodsPerRestaurant = batchNumber === 1 ? 2 : Math.max(1, 3 - batchNumber)

  // Helper function: check if food matches user's craving keywords
  function matchesCraving(food: Partial<Food>): boolean {
    if (!userCraving || userCraving.length < 2) return true

    const cravingLower = userCraving.toLowerCase()
    const foodName = food.name?.toLowerCase() || ''
    const foodCuisine = food.cuisine?.toLowerCase() || ''
    const foodTags = (food.tags || []).map((t) => t.toLowerCase())
    const foodDesc = food.description?.toLowerCase() || ''

    // Direct keyword matching
    const cravingKeywords = cravingLower.split(/[,\s.!?]+/).filter((w) => w.length > 2)
    for (const keyword of cravingKeywords) {
      if (
        foodName.includes(keyword) ||
        foodCuisine.includes(keyword) ||
        foodDesc.includes(keyword) ||
        foodTags.some((tag) => tag.includes(keyword))
      ) {
        return true
      }
    }

    // Cuisine-based matching for specific food types
    const cravingSpecificMatches = [
      { pattern: /coffee|cafe|espresso|latte|cappuccino/, cuisines: ['coffee'] },
      { pattern: /milk tea|boba|bubble tea|tea/, cuisines: ['milk tea'] },
      { pattern: /ice cream|gelato|sorbet|frozen/, cuisines: ['ice cream'] },
      { pattern: /pastry|croissant|muffin|bread|danish/, cuisines: ['pastry'] },
      { pattern: /smoothie|juice|shake|refreshing/, cuisines: ['juice & smoothie'] },
    ]

    for (const match of cravingSpecificMatches) {
      if (match.pattern.test(cravingLower) && match.cuisines.includes(foodCuisine)) {
        return true
      }
    }

    return false
  }

  restaurants.forEach((restaurant) => {
    const cuisineMatch = restaurant.cuisine.match(/[A-Z][a-z]+|[A-Z]{2,}(?=[A-Z][a-z])|[A-Z]{2,}$/)
    const cuisineType = cuisineMatch ? cuisineMatch[0] : 'Asian'

    let candidateFoods: Partial<Food>[] = []

    // Early batches (1-3): Heavily filtered by craving matching
    if (batchNumber <= 3) {
      // First try: foods that match craving + restaurant cuisine
      const cravingMatched = FOOD_DATABASE.filter(
        (food) =>
          food.cuisine?.toLowerCase() === cuisineType.toLowerCase() && matchesCraving(food)
      )
      if (cravingMatched.length > 0) {
        candidateFoods = cravingMatched
      } else {
        // Fallback: just restaurant cuisine if no craving matches
        candidateFoods = FOOD_DATABASE.filter(
          (food) => food.cuisine?.toLowerCase() === cuisineType.toLowerCase()
        )
      }
    }
    // Mid batches (4): Mix of cuisine-matched and craving-matched
    else if (batchNumber === 4) {
      const cuisineMatched = FOOD_DATABASE.filter(
        (food) => food.cuisine?.toLowerCase() === cuisineType.toLowerCase()
      )
      const cravingMatched = FOOD_DATABASE.filter((food) => matchesCraving(food))
      candidateFoods = [...new Set([...cuisineMatched, ...cravingMatched])]
    }
    // Late batches (5+): Full database for discovery
    else {
      candidateFoods = FOOD_DATABASE.slice()
    }

    // Select foods with preference for relevant ones, gradually allowing randomness
    const selectedFoods: Partial<Food>[] = []
    for (let i = 0; i < foodsPerRestaurant && candidateFoods.length > 0; i++) {
      if (Math.random() < randomnessLevel) {
        // Pick random food from entire database (exploration)
        const randomIdx = Math.floor(Math.random() * FOOD_DATABASE.length)
        selectedFoods.push(FOOD_DATABASE[randomIdx])
      } else {
        // Pick from candidates (relevant to craving/cuisine)
        const idx = (batchNumber * i + i) % candidateFoods.length
        selectedFoods.push(candidateFoods[idx])
      }
    }

    selectedFoods.forEach((food, idx) => {
      const currentHour = new Date().getHours()
      const isOpen = currentHour >= 10 && currentHour < 22

      const foodObject: Food = {
        id: `${restaurant.id}-food-batch${batchNumber}-${idx}-${Math.random()}`,
        name: food.name || '',
        restaurantId: restaurant.id,
        restaurantName: restaurant.name,
        cuisine: food.cuisine || '',
        photo: food.photo || restaurant.photo,
        description: food.description,
        tags: food.tags || [],
        rating: restaurant.rating,
        isSpicy: food.isSpicy,
        isVegetarian: food.isVegetarian,
        isDrink: food.isDrink,
        price: restaurant.priceLevel,
        distance: restaurant.distance,
        isOpen,
        hours: restaurant.hours,
      }

      // Derive food attributes
      const attributes = deriveFoodAttributes(foodObject)
      foodObject.flavor = attributes.flavor
      foodObject.temperature = attributes.temperature
      foodObject.fullness = attributes.fullness
      foodObject.foodMood = attributes.foodMood
      foodObject.traitPills = deriveTraitPills(foodObject)

      foods.push(foodObject)
    })
  })

  // Score based on user preferences with session traits
  const scoredFoods = scoreByPreferenceSimilarity(
    foods,
    userCraving,
    userMood,
    userCuisines,
    userDietary,
    _userOccasion,
    undefined,
    swipeSession
  )

  // In mid-late batches, add some shuffling for discovery while keeping scored order
  if (randomnessLevel >= 0.5) {
    return scoredFoods.sort(() => Math.random() - 0.5 * randomnessLevel)
  }

  // Early batches: return by score (craving-matched items first)
  return scoredFoods
}

/**
 * Categorize foods for feed display
 * Filters closed foods from most categories; open foods appear first
 */
export function categorizeFoods(foods: Food[]) {
  const categories = {
    featured: foods.slice(0, 1),
    trending: foods
      .filter((f) => f.isOpen !== false)
      .slice(0, 6),
    spicy: foods
      .filter((f) => f.isSpicy && f.isOpen !== false)
      .slice(0, 6),
    vegetarian: foods
      .filter((f) => f.isVegetarian && f.isOpen !== false)
      .slice(0, 6),
    byCraving: foods
      .filter((f) => f.isOpen !== false)
      .slice(0, 6),
    desserts: foods
      .filter((f) => f.cuisine?.toLowerCase() === 'dessert' && f.isOpen !== false)
      .slice(0, 6),
    breakfast: foods
      .filter((f) => f.cuisine?.toLowerCase() === 'breakfast' && f.isOpen !== false)
      .slice(0, 6),
    fastFood: foods
      .filter((f) => f.cuisine?.toLowerCase() === 'fast food' && f.isOpen !== false)
      .slice(0, 6),
    salads: foods
      .filter((f) => f.cuisine?.toLowerCase() === 'salad' && f.isOpen !== false)
      .slice(0, 6),
    coffee: foods
      .filter((f) => f.cuisine?.toLowerCase() === 'coffee' && f.isOpen !== false)
      .slice(0, 6),
    milkTea: foods
      .filter((f) => f.cuisine?.toLowerCase() === 'milk tea' && f.isOpen !== false)
      .slice(0, 6),
    iceCream: foods
      .filter((f) => f.cuisine?.toLowerCase() === 'ice cream' && f.isOpen !== false)
      .slice(0, 6),
    pastries: foods
      .filter((f) => f.cuisine?.toLowerCase() === 'pastry' && f.isOpen !== false)
      .slice(0, 6),
    smoothies: foods
      .filter((f) => f.cuisine?.toLowerCase() === 'juice & smoothie' && f.isOpen !== false)
      .slice(0, 6),
    drinks: foods
      .filter((f) => f.isDrink && f.isOpen !== false)
      .slice(0, 8),
    openNow: foods.filter((f) => f.isOpen === true).slice(0, 6),
    nearYou: [...foods]
      .filter((f) => f.isOpen !== false)
      .sort((a, b) => (a.distance || 999) - (b.distance || 999))
      .slice(0, 6),
  }

  return categories
}

/**
 * Detect if craving is a specific food/cuisine name vs emotional/sensory intent
 */
export function isSpecificFoodQuery(craving: string): boolean {
  const SPECIFIC_FOOD_KEYWORDS = [
    'sushi', 'ramen', 'burger', 'pizza', 'pasta', 'steak', 'tacos', 'noodles',
    'fried chicken', 'dumplings', 'curry', 'pho', 'salad', 'sandwich', 'adobo',
    'sinigang', 'risotto', 'tempura', 'teriyaki', 'pad thai', 'dim sum', 'shawarma',
    'kebab', 'poke', 'gyoza', 'udon', 'carbonara', 'tiramisu', 'croissant', 'espresso',
    'latte', 'boba', 'milk tea', 'ice cream', 'gelato', 'cheesecake', 'brownie',
    'pancakes', 'waffles', 'smoothie', 'juice', 'tea', 'coffee', 'breakfast', 'dessert',
    'filipino', 'japanese', 'thai', 'italian', 'chinese', 'korean', 'mexican', 'seafood',
    'grilled', 'bbq', 'soup', 'donburi', 'katsu', 'okonomiyaki', 'sashimi', 'rolls',
    'spring rolls', 'banh mi', 'empanadas', 'churros', 'flan', 'leche', 'fried rice',
    'beef', 'chicken', 'fish', 'shrimp', 'tofu', 'vegetables',
  ]
  const lowerCraving = craving.toLowerCase()
  return SPECIFIC_FOOD_KEYWORDS.some(keyword => lowerCraving.includes(keyword))
}

/**
 * Score a food for Perfect Match based on craving type
 */
export function scoreFoodForPerfectMatch(
  food: Food,
  craving: string,
  swipeSession: { likedTraits: Record<string, number>; passedTraits: Record<string, number> }
): { score: number; reason: string } {
  let score = 0
  let reason = ''

  const isSpecific = isSpecificFoodQuery(craving)
  const lowerCraving = craving.toLowerCase()
  const lowerName = food.name.toLowerCase()
  const lowerCuisine = (food.cuisine || '').toLowerCase()
  const foodTags = (food.tags || []).map(t => t.toLowerCase())

  if (isSpecific) {
    // SPECIFIC FOOD QUERY MODE
    // Exact name match
    if (lowerName.includes(lowerCraving) || lowerCraving.split(' ').every(w => lowerName.includes(w))) {
      score += 60
    }

    // Cuisine match
    if (lowerCuisine.includes(lowerCraving) || lowerCraving.split(' ').some(w => lowerCuisine.includes(w))) {
      score += 40
    }

    // Tag keyword matches (max 3)
    const tagMatches = foodTags.filter(tag =>
      lowerCraving.split(' ').some(w => tag.includes(w) && w.length > 2)
    ).length
    score += Math.min(tagMatches, 3) * 20

    // Open status
    if (food.isOpen === true) {
      score += 15
    } else if (food.isOpen === false) {
      score -= 30
    }

    // Distance
    if (food.distance !== undefined) {
      if (food.distance < 1) score += 10
      else if (food.distance < 2) score += 7
      else if (food.distance < 3) score += 4
      else score += 1
    }

    // Rating
    if (food.rating !== undefined) {
      score += (food.rating - 3.5) * 6
    }

    // Session liked traits
    const likedTraitMatches = Object.keys(swipeSession.likedTraits).filter(trait =>
      lowerCuisine.includes(trait) || foodTags.some(tag => tag.includes(trait))
    ).length
    score += likedTraitMatches * 8

    // Reason
    if (lowerName.includes(lowerCraving) || lowerCraving.split(' ').every(w => lowerName.includes(w))) {
      reason = `Exact match for "${craving}"`
    } else {
      reason = `Best ${food.cuisine} pick`
    }
  } else {
    // EMOTIONAL/SENSORY QUERY MODE
    const intent = CRAVING_INTENT_MAP[lowerCraving] || CRAVING_INTENT_MAP.adventurous

    // Flavor attribute matches
    const flavorMatches = (food.flavor || []).filter(f =>
      intent.flavors.includes(f)
    ).length
    score += flavorMatches * 20

    // Mood attribute matches
    const moodMatches = (food.foodMood || []).filter(m =>
      intent.moods.includes(m)
    ).length
    score += moodMatches * 20

    // Temperature match
    if (food.temperature && intent.temperatures.includes(food.temperature)) {
      score += 15
    }

    // Fullness match
    if (food.fullness && intent.fullness.includes(food.fullness)) {
      score += 15
    }

    // Session liked traits
    const likedTraitMatches = (food.flavor || []).filter(f =>
      swipeSession.likedTraits[f]
    ).length
    score += likedTraitMatches * 10

    // Open status
    if (food.isOpen === true) {
      score += 15
    } else if (food.isOpen === false) {
      score -= 30
    }

    // Distance
    if (food.distance !== undefined) {
      if (food.distance < 1) score += 10
      else if (food.distance < 2) score += 7
      else if (food.distance < 3) score += 4
      else score += 1
    }

    // Rating
    if (food.rating !== undefined) {
      score += (food.rating - 3.5) * 6
    }

    // Reason derived from intent
    const topMood = intent.moods[0]
    const tempLabel = food.temperature === 'hot' ? 'Warm' : food.temperature === 'warm' ? 'Warm' : 'Cool'

    if (topMood === 'comfort') reason = `${tempLabel} & comforting`
    else if (topMood === 'refreshing') reason = `Light & refreshing`
    else if (topMood === 'indulgent') reason = `Rich & indulgent`
    else if (topMood === 'healthy') reason = `Fresh & healthy`
    else reason = `Great match`
  }

  return { score, reason }
}

/**
 * Get Perfect Match results: best single result + alternatives (no restaurant duplication)
 */
export function getPerfectMatchResults(
  foods: Food[],
  craving: string,
  swipeSession: { likedTraits: Record<string, number>; passedTraits: Record<string, number> }
): { best: Food | null; alternatives: Food[] } {
  // Score all foods
  const scored = foods.map(food => {
    const { score, reason } = scoreFoodForPerfectMatch(food, craving, swipeSession)
    return { ...food, matchScore: score, shortReason: reason }
  })

  // Sort descending by score
  const sorted = scored.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0))

  // Deduplicate by restaurantId
  const seenRestaurants = new Set<string>()
  const deduped: Food[] = []
  for (const food of sorted) {
    if (!seenRestaurants.has(food.restaurantId)) {
      seenRestaurants.add(food.restaurantId)
      deduped.push(food)
    }
  }

  return {
    best: deduped[0] ?? null,
    alternatives: deduped.slice(1, 5),
  }
}

/**
 * Find restaurants serving an AI-recommended dish
 * Scores restaurants based on cuisine match, cuisine tags, distance, rating, and user preferences
 */
export function findRestaurantsForAIDish(
  restaurants: Restaurant[],
  aiDish: { name: string; cuisine: string; flavor_profile: string; protein: string },
  userPrefs: UserPrefs | null,
  _userLocation?: { lat: number; lng: number }
): Array<Restaurant & { matchScore: number; matchReason: string }> {
  const cuisineLower = aiDish.cuisine.toLowerCase()
  const proteinLower = aiDish.protein?.toLowerCase() || ''

  const scored = restaurants
    .map((restaurant) => {
      let score = 0
      let matchReason = ''

      // Cuisine match (primary)
      const cuisineMatch = restaurant.cuisine.toLowerCase().includes(cuisineLower)
      if (cuisineMatch) {
        score += 50
        matchReason = `Specializes in ${aiDish.cuisine}`
      }

      // Cuisine tags match
      const hasCuisineTags = restaurant.tags?.some((tag) =>
        tag.toLowerCase().includes(cuisineLower)
      )
      if (hasCuisineTags) {
        score += 25
        if (!matchReason) matchReason = `Offers ${aiDish.cuisine} cuisine`
      }

      // Protein/dish tags match
      if (proteinLower) {
        const hasProteinTags = restaurant.tags?.some((tag) =>
          tag.toLowerCase().includes(proteinLower)
        )
        if (hasProteinTags) {
          score += 20
          matchReason = matchReason
            ? `${matchReason} • Serves ${aiDish.protein}`
            : `Serves authentic ${aiDish.protein}`
        }
      }

      // User's allergies check
      if (userPrefs?.allergies && userPrefs.allergies.length > 0) {
        const allergiesInTags = userPrefs.allergies.some((allergy) =>
          restaurant.tags?.some((tag) => tag.toLowerCase().includes(allergy.toLowerCase()))
        )
        if (!allergiesInTags) {
          score += 10
        }
      }

      // Distance
      if (restaurant.distance !== undefined) {
        if (restaurant.distance < 1) score += 15
        else if (restaurant.distance < 2) score += 12
        else if (restaurant.distance < 3) score += 8
        else if (restaurant.distance < 5) score += 4
      }

      // Rating
      if (restaurant.rating !== undefined && restaurant.rating > 3) {
        score += (restaurant.rating - 3) * 5
      }

      // Flavor match with user's preferences (if available)
      if (userPrefs?.flavorVector) {
        const profilesStr = (userPrefs.flavorVector.profiles || []).join(' ')
        const tastesStr = (userPrefs.flavorVector.tastes || []).join(' ')
        const flavorWords = (profilesStr + ' ' + tastesStr + ' ' + aiDish.flavor_profile).toLowerCase()

        if (flavorWords.includes('savory') || flavorWords.includes('umami')) score += 5
        if (flavorWords.includes('spicy') && userPrefs.craving?.toLowerCase().includes('spicy'))
          score += 5
        if (flavorWords.includes('fresh') && userPrefs.craving?.toLowerCase().includes('healthy'))
          score += 5
      }

      // Open status
      // Assume restaurant.hours or isOpen logic - for now just prefer open restaurants
      // (Food object has isOpen, but Restaurant object may not have this directly)

      if (!matchReason) {
        matchReason = `Perfect for ${aiDish.cuisine} craving`
      }

      return {
        ...restaurant,
        matchScore: score,
        matchReason,
      }
    })
    .sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0))
    .slice(0, 5)

  return scored
}
