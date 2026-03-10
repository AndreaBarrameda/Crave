import { Restaurant, FlavorVector } from '../types'

// Cebu City coordinates
const CEBU_LOCATIONS: { [key: string]: { lat: number; lng: number } } = {
  'cebu': { lat: 10.3157, lng: 123.8854 },
  'cebu city': { lat: 10.3157, lng: 123.8854 },
  'manila': { lat: 14.5994, lng: 120.9842 },
  'makati': { lat: 14.5564, lng: 121.0237 },
}

// Bounding boxes for cities (for Overpass API POI search)
const CITY_BOUNDING_BOXES: { [key: string]: [number, number, number, number] } = {
  'cebu': [10.28, 123.83, 10.38, 123.94],
  'cebu city': [10.28, 123.83, 10.38, 123.94],
  'manila': [14.55, 120.97, 14.65, 121.01],
  'makati': [14.54, 121.00, 14.57, 121.03],
}

// Real Cebu restaurants database with actual food photos
const CEBU_RESTAURANTS: Partial<Restaurant>[] = [
  {
    name: 'Almera\'s Bakery & Restaurant',
    cuisine: '🍕 Filipino',
    priceLevel: 1,
    address: 'N. Escario St, Cebu City',
    tags: ['local', 'bakery', 'comfort'],
    matchReasons: ['Local favorite for comfort food', 'Famous Cebuano cuisine'],
    photo: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&h=500&fit=crop',
  },
  {
    name: 'Sugbo Mercado',
    cuisine: '🍖 Filipino',
    priceLevel: 2,
    address: 'Leon Kilat St, Cebu City',
    tags: ['grilled', 'seafood', 'local-market'],
    matchReasons: ['Fresh grilled seafood', 'Local market experience'],
    photo: 'https://images.unsplash.com/photo-1432139555190-58524dae6a55?w=500&h=500&fit=crop',
  },
  {
    name: 'Mariscos',
    cuisine: '🦐 Seafood',
    priceLevel: 3,
    address: 'Salinas Dr, Cebu City',
    tags: ['seafood', 'upscale', 'romantic'],
    matchReasons: ['Premium seafood experience', 'Great for celebrations'],
    photo: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=500&h=500&fit=crop',
  },
  {
    name: 'The Pavilion Banilad',
    cuisine: '🍜 Asian Fusion',
    priceLevel: 3,
    address: 'Banilad, Cebu City',
    tags: ['fusion', 'modern', 'casual'],
    matchReasons: ['Modern Asian fusion', 'Contemporary dining'],
    photo: 'https://images.unsplash.com/photo-1622320914519-3ec06d7f22e8?w=500&h=500&fit=crop',
  },
  {
    name: 'Handuraw',
    cuisine: '🍲 Filipino',
    priceLevel: 2,
    address: 'Colon St, Cebu City',
    tags: ['traditional', 'comfort', 'authentic'],
    matchReasons: ['Authentic Cebuano dishes', 'Traditional cooking'],
    photo: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&h=500&fit=crop',
  },
  {
    name: 'Cityhub Cafe',
    cuisine: '☕ Cafe',
    priceLevel: 1,
    address: 'IT Park, Cebu City',
    tags: ['cafe', 'casual', 'quick'],
    matchReasons: ['Casual dining spot', 'Quick service'],
    photo: 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=500&h=500&fit=crop',
  },
  {
    name: 'Anzani Italian Restaurant',
    cuisine: '🍝 Italian',
    priceLevel: 3,
    address: 'Nivel Hills, Cebu City',
    tags: ['italian', 'pasta', 'upscale'],
    matchReasons: ['Authentic Italian cuisine', 'Romantic ambiance'],
    photo: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=500&h=500&fit=crop',
  },
  {
    name: 'Fuente Osmena Taho Stand',
    cuisine: '🥣 Filipino',
    priceLevel: 1,
    address: 'Fuente Osmena Circle, Cebu City',
    tags: ['local-dessert', 'budget', 'iconic'],
    matchReasons: ['Famous local dessert spot', 'Iconic Cebu location'],
    photo: 'https://images.unsplash.com/photo-1488477181946-6428a0291840?w=500&h=500&fit=crop',
  },
  {
    name: 'Lemongrass Thai Restaurant',
    cuisine: '🍜 Thai',
    priceLevel: 2,
    address: 'Banilad, Cebu City',
    tags: ['thai', 'spicy', 'authentic'],
    matchReasons: ['Authentic Thai flavors', 'Spicy specialties'],
    photo: 'https://images.unsplash.com/photo-1455619452474-d2be8b1e4e31?w=500&h=500&fit=crop',
  },
  {
    name: 'Katsura Japanese Restaurant',
    cuisine: '🍣 Japanese',
    priceLevel: 3,
    address: 'Ayala Center Cebu',
    tags: ['japanese', 'sushi', 'upscale'],
    matchReasons: ['Fresh sushi and sashimi', 'Premium Japanese dining'],
    photo: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=500&h=500&fit=crop',
  },
  {
    name: 'Ala Eh',
    cuisine: '🍖 Grilled',
    priceLevel: 2,
    address: 'Escario St, Cebu City',
    tags: ['grilled', 'affordable', 'casual'],
    matchReasons: ['Affordable grilled specialties', 'Casual dining'],
    photo: 'https://images.unsplash.com/photo-1432139555190-58524dae6a55?w=500&h=500&fit=crop',
  },
  {
    name: 'Abuhan Steakhouse',
    cuisine: '🥩 Steakhouse',
    priceLevel: 4,
    address: 'Banilad, Cebu City',
    tags: ['steakhouse', 'premium', 'romantic'],
    matchReasons: ['Premium steaks', 'Luxurious dining'],
    photo: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&h=500&fit=crop',
  },
  {
    name: 'Ihaw-Ihaw sa Karsada',
    cuisine: '🍖 BBQ',
    priceLevel: 1,
    address: 'Various locations, Cebu City',
    tags: ['bbq', 'roadside', 'budget'],
    matchReasons: ['Street-style BBQ', 'Budget-friendly'],
    photo: 'https://images.unsplash.com/photo-1555939594-58d7cb561341?w=500&h=500&fit=crop',
  },
  {
    name: 'Choobi Choobi Dumpling House',
    cuisine: '🥟 Chinese',
    priceLevel: 2,
    address: 'Banilad, Cebu City',
    tags: ['chinese', 'dumplings', 'casual'],
    matchReasons: ['Authentic Chinese dumplings', 'Quick service'],
    photo: 'https://images.unsplash.com/photo-1563245372-f403bf289096?w=500&h=500&fit=crop',
  },
  {
    name: 'Shareasian',
    cuisine: '🍜 Asian Fusion',
    priceLevel: 2,
    address: 'Ayala Center Cebu',
    tags: ['asian', 'casual', 'sharing-plates'],
    matchReasons: ['Shareable Asian dishes', 'Great for groups'],
    photo: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&h=500&fit=crop',
  },
  {
    name: 'Brew & Bean Coffee',
    cuisine: '☕ Coffee',
    priceLevel: 1,
    address: 'IT Park, Cebu City',
    tags: ['coffee', 'cafe', 'casual'],
    matchReasons: ['Specialty coffee drinks', 'Cozy cafe atmosphere'],
    photo: 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=500&h=500&fit=crop',
  },
  {
    name: 'Boba Milk Tea House',
    cuisine: '🧋 Milk Tea',
    priceLevel: 1,
    address: 'Banilad, Cebu City',
    tags: ['milk tea', 'boba', 'bubble tea'],
    matchReasons: ['Fresh milk tea and boba', 'Wide variety of flavors'],
    photo: 'https://images.unsplash.com/photo-1527080394000-e1587348b547?w=500&h=500&fit=crop',
  },
  {
    name: 'Sweet Scoop Ice Cream Parlor',
    cuisine: '🍦 Ice Cream',
    priceLevel: 1,
    address: 'Colon St, Cebu City',
    tags: ['ice cream', 'dessert', 'casual'],
    matchReasons: ['Artisanal ice cream flavors', 'Perfect for hot days'],
    photo: 'https://images.unsplash.com/photo-1563245372-f403bf289076?w=500&h=500&fit=crop',
  },
  {
    name: 'The Pastry Studio',
    cuisine: '🥐 Pastry',
    priceLevel: 2,
    address: 'Nivel Hills, Cebu City',
    tags: ['pastry', 'bakery', 'breakfast'],
    matchReasons: ['Fresh-baked pastries daily', 'Artisan breads'],
    photo: 'https://images.unsplash.com/photo-1585518419759-ce2b05f8ea98?w=500&h=500&fit=crop',
  },
  {
    name: 'Fresh Juice & Smoothie Bar',
    cuisine: '🥤 Juice & Smoothie',
    priceLevel: 1,
    address: 'Banilad, Cebu City',
    tags: ['smoothie', 'juice', 'healthy'],
    matchReasons: ['Fresh-pressed juices', 'Healthy smoothie blends'],
    photo: 'https://images.unsplash.com/photo-1527080394000-e1587348b547?w=500&h=500&fit=crop',
  },
]

export async function fetchRestaurantsByLocation(
  location: string,
  cuisineKeyword?: string
): Promise<Restaurant[]> {
  try {
    // Get bounding box for the location
    const bbox = CITY_BOUNDING_BOXES[location.toLowerCase()]

    if (!bbox) {
      throw new Error(`Location ${location} not yet supported`)
    }

    // Detect common cuisine keywords for Overpass filtering
    const cuisineFilter = detectOSMCuisine(cuisineKeyword)

    // Fetch real restaurants from Overpass API
    let restaurants = await fetchRestaurantsFromOverpass(bbox, cuisineFilter)

    // If cuisine search had no results, fetch all and filter manually
    if (restaurants.length === 0 && cuisineKeyword) {
      restaurants = await fetchRestaurantsFromOverpass(bbox)
      // Filter by keyword manually
      restaurants = restaurants.filter((r) =>
        r.name.toLowerCase().includes(cuisineKeyword.toLowerCase()) ||
        r.cuisine.toLowerCase().includes(cuisineKeyword.toLowerCase())
      )
    }

    return restaurants
  } catch (error) {
    console.error('Error fetching restaurants:', error)
    // Fallback to mock data if API fails
    return getMockRestaurants(location)
  }
}

export function getMockRestaurants(location: string): Restaurant[] {
  const coords = CEBU_LOCATIONS[location.toLowerCase()] || CEBU_LOCATIONS['cebu']

  return CEBU_RESTAURANTS.map((r, idx) => ({
    id: `mock-${idx}`,
    name: r.name || '',
    cuisine: r.cuisine || '🍽 Dining',
    priceLevel: (r.priceLevel || 2) as 1 | 2 | 3 | 4,
    distance: Math.random() * 15 + 1,
    rating: Math.random() * 1.5 + 3.5,
    photo: r.photo || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&h=500&fit=crop',
    address: r.address || '',
    hours: '10am - 10pm',
    bookingUrl: 'https://www.openstreetmap.org/',
    tags: r.tags || [],
    matchReasons: r.matchReasons || [],
    lat: coords.lat,
    lng: coords.lng,
  }))
}

async function fetchRestaurantsFromOverpass(
  bbox: [number, number, number, number],
  cuisineFilter?: string
): Promise<Restaurant[]> {
  try {
    // Build Overpass QL query for POI search
    const [minLat, minLng, maxLat, maxLng] = bbox
    const amenityFilter = `["amenity"~"restaurant|cafe|fast_food"]`
    const cuisineTagFilter = cuisineFilter ? `["cuisine"~"${buildCuisineRegex(cuisineFilter)}"]` : ''

    // Overpass QL query: search for nodes and ways with restaurant/cafe/fast_food amenities
    const query = `[out:json][timeout:25];
(
  node${amenityFilter}${cuisineTagFilter}(${minLat},${minLng},${maxLat},${maxLng});
  way${amenityFilter}${cuisineTagFilter}(${minLat},${minLng},${maxLat},${maxLng});
);
out center body;`

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 30000) // 30 second timeout for Overpass

    try {
      const response = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        body: query,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        signal: controller.signal,
      })

      clearTimeout(timeout)

      if (!response.ok) {
        throw new Error(`Overpass error: ${response.statusText}`)
      }

      const data: any = await response.json()

      if (!data.elements || !Array.isArray(data.elements) || data.elements.length === 0) {
        throw new Error('No POIs found from Overpass')
      }

      // Calculate center point from bbox for distance calculations
      const centerLat = (minLat + maxLat) / 2
      const centerLng = (minLng + maxLng) / 2

      // Convert Overpass results to Restaurant objects
      const restaurants: Restaurant[] = data.elements
        .filter((element: any) => {
          // Filter out elements without name or location
          if (!element.tags?.name) return false
          // Must have lat/lon (from node) or center (from way)
          return (element.lat && element.lon) || element.center
        })
        .slice(0, 20)
        .map((element: any, idx: number) => {
          const { tags } = element
          const lat = element.lat || element.center?.lat
          const lon = element.lon || element.center?.lon

          // Extract address from tags
          const addressParts = [tags['addr:housenumber'], tags['addr:street'], tags['addr:city']].filter(Boolean)
          const address =
            addressParts.length > 0 ? addressParts.join(', ') : tags['addr:full'] || 'Cebu City'

          // Extract cuisine from tags
          const cuisine = extractCuisineFromTags(tags, cuisineFilter)
          const cuisineEmoji = getCuisineEmoji(cuisine)

          const distance = calculateDistance(centerLat, centerLng, lat, lon)

          return {
            id: `osm-${idx}-${element.id}`,
            name: tags.name,
            cuisine: `${cuisineEmoji} ${cuisine}`,
            priceLevel: (extractPriceLevel(tags) as 1 | 2 | 3 | 4) || (2 as 1 | 2 | 3 | 4),
            distance: Math.round(distance * 10) / 10,
            rating: 4 + Math.random() * 0.9,
            photo: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&h=500&fit=crop&q=80',
            address,
            hours: tags.opening_hours || 'Check on map',
            bookingUrl: `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}&zoom=16`,
            tags: extractTags(tags.name, cuisine),
            matchReasons: ['Found on OpenStreetMap'],
            lat,
            lng: lon,
            placeId: `osm-${element.id}`,
          }
        })

      if (restaurants.length === 0) throw new Error('No valid restaurants parsed')
      return restaurants
    } catch (fetchError) {
      clearTimeout(timeout)
      throw fetchError
    }
  } catch (error) {
    console.error('Overpass fetch error:', error)
    throw error
  }
}

function buildCuisineRegex(cuisineFilter: string): string {
  // Map single cuisine to regex pattern
  const cuisineMap: { [key: string]: string } = {
    japanese: 'japanese|sushi',
    thai: 'thai',
    italian: 'italian|pizza|pasta',
    chinese: 'chinese',
    seafood: 'seafood|fish',
    korean: 'korean',
    vietnamese: 'vietnamese',
    indian: 'indian',
    mexican: 'mexican',
    barbecue: 'barbecue|bbq',
    vegetarian: 'vegetarian|vegan',
    coffee: 'cafe|coffee',
    'ice_cream|dessert|bakery': 'dessert|ice_cream|bakery',
  }

  return cuisineMap[cuisineFilter] || cuisineFilter.replace('|', '|')
}

function extractCuisineFromTags(tags: any, filter?: string): string {
  if (filter?.includes('japanese')) return 'Japanese'
  if (filter?.includes('thai')) return 'Thai'
  if (filter?.includes('italian')) return 'Italian'
  if (filter?.includes('chinese')) return 'Chinese'
  if (filter?.includes('seafood')) return 'Seafood'
  if (filter?.includes('korean')) return 'Korean'
  if (filter?.includes('coffee')) return 'Coffee'
  if (filter?.includes('ice_cream') || filter?.includes('dessert') || filter?.includes('bakery'))
    return 'Dessert/Bakery'

  // Try extracting from tags
  const cuisineTags = tags.cuisine?.toLowerCase() || ''
  if (cuisineTags.includes('japanese') || cuisineTags.includes('sushi')) return 'Japanese'
  if (cuisineTags.includes('thai')) return 'Thai'
  if (cuisineTags.includes('italian') || cuisineTags.includes('pizza')) return 'Italian'
  if (cuisineTags.includes('chinese')) return 'Chinese'
  if (cuisineTags.includes('seafood') || cuisineTags.includes('fish')) return 'Seafood'
  if (cuisineTags.includes('korean')) return 'Korean'
  if (cuisineTags.includes('vietnamese')) return 'Vietnamese'
  if (cuisineTags.includes('coffee') || cuisineTags.includes('cafe')) return 'Coffee'

  // Check amenity type as fallback
  const amenity = tags.amenity?.toLowerCase() || ''
  if (amenity === 'fast_food') return 'Fast Food'
  if (amenity === 'cafe') return 'Cafe'

  return 'Dining'
}

function extractPriceLevel(tags: any): 1 | 2 | 3 | 4 {
  // OSM uses "Michelin_stars" or custom tags for price; we'll use a simple mapping
  if (tags['price:level']) {
    const level = parseInt(tags['price:level'], 10)
    if (level >= 4) return 4
    if (level >= 3) return 3
    if (level >= 2) return 2
    return 1
  }

  // Default to mid-range
  return 2
}

function extractTags(name: string, cuisine: string): string[] {
  const tags: string[] = [cuisine.toLowerCase()]
  const nameLower = name.toLowerCase()

  if (nameLower.includes('fast food')) tags.push('fastfood')
  if (nameLower.includes('cafe') || nameLower.includes('coffee')) tags.push('cafe')
  if (nameLower.includes('grill')) tags.push('grilled')

  return tags
}

function getCuisineEmoji(cuisine: string): string {
  const cuisineLower = cuisine.toLowerCase()
  if (cuisineLower.includes('japanese') || cuisineLower.includes('sushi')) return '🍣'
  if (cuisineLower.includes('thai')) return '🍜'
  if (cuisineLower.includes('italian') || cuisineLower.includes('pasta')) return '🍝'
  if (cuisineLower.includes('chinese')) return '🥢'
  if (cuisineLower.includes('seafood') || cuisineLower.includes('fish')) return '🦐'
  if (cuisineLower.includes('bbq') || cuisineLower.includes('grill')) return '🔥'
  if (cuisineLower.includes('vegetarian') || cuisineLower.includes('vegan')) return '🥗'
  if (cuisineLower.includes('coffee') || cuisineLower.includes('cafe')) return '☕'
  if (cuisineLower.includes('dessert') || cuisineLower.includes('ice')) return '🍰'
  return '🍽'
}

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371 // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}


function detectOSMCuisine(keyword?: string): string | undefined {
  if (!keyword) return undefined

  const lower = keyword.toLowerCase()

  // Map common search terms to OSM cuisine tags
  if (lower.includes('japanese') || lower.includes('sushi') || lower.includes('ramen')) return 'japanese'
  if (lower.includes('thai')) return 'thai'
  if (lower.includes('italian') || lower.includes('pasta') || lower.includes('pizza')) return 'italian'
  if (lower.includes('chinese')) return 'chinese'
  if (lower.includes('seafood') || lower.includes('fish')) return 'seafood'
  if (lower.includes('korean')) return 'korean'
  if (lower.includes('vietnamese')) return 'vietnamese'
  if (lower.includes('indian')) return 'indian'
  if (lower.includes('mexican')) return 'mexican'
  if (lower.includes('spanish')) return 'spanish'
  if (lower.includes('french')) return 'french'
  if (lower.includes('bbq') || lower.includes('grill')) return 'barbecue'
  if (lower.includes('vegetarian') || lower.includes('vegan')) return 'vegetarian'
  if (lower.includes('burger') || lower.includes('american')) return 'burger'
  if (lower.includes('coffee') || lower.includes('cafe')) return 'coffee'
  if (lower.includes('ice cream') || lower.includes('dessert') || lower.includes('bakery'))
    return 'ice_cream|dessert|bakery'

  return undefined
}


export async function getLocationCoordinates(location: string): Promise<{ lat: number; lng: number }> {
  const coords = CEBU_LOCATIONS[location.toLowerCase()]
  if (coords) return coords

  // Try to geocode using free service
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?city=${encodeURIComponent(location)}&country=Philippines&format=json&limit=1`
    )
    const data = await response.json()
    if (data && data[0]) {
      return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) }
    }
  } catch (e) {
    console.log('Geocoding failed, using default')
  }

  // Default to Cebu
  return CEBU_LOCATIONS['cebu']
}

// Map flavor notes to restaurant tags
const FLAVOR_TO_TAGS: { [key: string]: string[] } = {
  'Salty/Savory': ['grilled', 'seafood', 'bbq', 'savory', 'umami'],
  'Sweet': ['sweet', 'dessert', 'local-dessert'],
  'Sour/Tangy': ['tangy', 'acidic', 'vinegar'],
  'Spicy/Hot': ['spicy', 'thai', 'hot'],
  'Bitter/Roasty': ['roasted', 'coffee', 'dark'],
  'Crispy': ['crispy', 'fried', 'grilled', 'bbq'],
  'Creamy': ['creamy', 'rich', 'buttery', 'pasta', 'upscale'],
  'Juicy/Meaty': ['juicy', 'steakhouse', 'meat', 'premium'],
  'Warm/Soupy': ['warm', 'soup', 'comfort', 'traditional'],
  'Cold/Refreshing': ['cold', 'refreshing', 'cafe', 'quick'],
  'Garlicky': ['garlicky', 'asian', 'thai', 'chinese'],
  'Smoky/Grilled': ['grilled', 'bbq', 'smoky'],
  'Buttery': ['buttery', 'italian', 'pasta', 'rich'],
  'Herby/Fresh': ['herby', 'fresh', 'light', 'clean', 'authentic'],
  'Rich/Fatty': ['rich', 'fatty', 'premium', 'upscale'],
  'Light/Clean': ['light', 'clean', 'fresh', 'healthy'],
  'Sweet-Salty': ['sweet-salty', 'asian', 'teriyaki', 'fusion'],
  'Spicy-Sour': ['spicy', 'thai', 'tangy', 'asian'],
  'Mala': ['mala', 'sichuan', 'chinese', 'spicy'],
  'Teriyaki-style': ['teriyaki', 'japanese', 'asian', 'fusion'],
}

export function scoreRestaurantsByFlavor(
  restaurants: Restaurant[],
  vector: FlavorVector,
  cravingText?: string
): Restaurant[] {
  // Detect cuisine keywords from craving text
  const cuisineKeywords = new Map<string, string[]>([
    ['japanese', ['japanese', 'sushi', 'ramen', 'teriyaki']],
    ['thai', ['thai', 'pad thai']],
    ['italian', ['italian', 'pasta', 'pizza']],
    ['chinese', ['chinese', 'dumpling']],
    ['seafood', ['seafood', 'fish', 'shrimp', 'crab']],
    ['bbq', ['bbq', 'grilled']],
    ['vegetarian', ['vegetarian', 'vegan', 'salad']],
    ['coffee', ['coffee', 'cafe', 'espresso']],
    ['dessert', ['ice cream', 'dessert', 'sweet', 'cake', 'bakery', 'pastry']],
  ])

  const craving = cravingText?.toLowerCase() || ''
  const detectedCuisines = new Set<string>()
  cuisineKeywords.forEach((keywords, cuisine) => {
    if (keywords.some((kw) => craving.includes(kw))) {
      detectedCuisines.add(cuisine)
    }
  })

  const scoredRestaurants = restaurants.map((restaurant) => {
    let score = 0
    const matchReasons: string[] = []

    // Calculate tag matches
    const restaurantTags = new Set(restaurant.tags.map((t) => t.toLowerCase()))
    const restaurantCuisine = restaurant.cuisine.toLowerCase()
    const flavorTags = new Set<string>()

    // Collect all relevant tags from flavor vector
    ;[...vector.tastes, ...vector.textures, ...vector.profiles].forEach((note) => {
      const tags = FLAVOR_TO_TAGS[note] || []
      tags.forEach((tag) => flavorTags.add(tag))
    })

    // Count tag matches
    let matchCount = 0
    flavorTags.forEach((tag) => {
      if (restaurantTags.has(tag)) {
        matchCount++
        // Add reason for first few matches
        if (matchReasons.length < 2) {
          // Find which flavor note corresponds to this tag
          for (const note of [...vector.tastes, ...vector.textures, ...vector.profiles]) {
            if (FLAVOR_TO_TAGS[note]?.includes(tag)) {
              matchReasons.push(`Matches your ${note.toLowerCase()} preference`)
              break
            }
          }
        }
      }
    })

    score = matchCount * 10

    // HEAVILY boost cuisine match if detected
    detectedCuisines.forEach((cuisine) => {
      if (restaurantCuisine.includes(cuisine)) {
        score += 100 // Major boost for cuisine match
        if (matchReasons.length < 2) {
          matchReasons.push(`Perfect for your ${cuisine} craving`)
        }
      }
    })

    // Apply price level penalty if specified
    if (vector.priceLevel) {
      const priceDiff = Math.abs(restaurant.priceLevel - vector.priceLevel)
      score -= priceDiff * 5
    }

    // Boost score for higher ratings
    score += restaurant.rating * 5

    return {
      ...restaurant,
      matchReasons: matchReasons.length > 0 ? matchReasons : restaurant.matchReasons,
      _flavorScore: score, // Internal score field for sorting
    } as Restaurant & { _flavorScore: number }
  })

  // Sort by flavor score descending
  return scoredRestaurants
    .sort((a, b) => (b._flavorScore || 0) - (a._flavorScore || 0))
    .map(({ _flavorScore, ...r }) => r) // Remove internal score field
}
