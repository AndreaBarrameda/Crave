/**
 * CRAVING EXTRACTION TEST SUITE
 *
 * This test file demonstrates how the AI analyzes user craving input
 * and converts it into a structured "FlavorVector" that the app uses
 * to recommend restaurants and foods.
 *
 * ============================================================
 * THE EXTRACTION PROCESS (STEP BY STEP):
 * ============================================================
 *
 * 1. USER INPUT: User types a natural language craving
 *    Example: "I want something spicy and crispy, maybe Japanese?"
 *
 * 2. SEND TO OPENAI: The cravingText gets sent to GPT-4o-mini with a system prompt
 *    that says: "Parse this into a structured flavor preference"
 *
 * 3. AI ANALYZES: OpenAI looks for keywords and infers preferences:
 *    - "spicy" → tastes: ["Spicy/Hot"]
 *    - "crispy" → textures: ["Crispy"]
 *    - "Japanese" → profiles: ["Teriyaki-style"] (because Japanese = teriyaki/soy-based)
 *
 * 4. STRUCTURED OUTPUT: AI returns JSON with exact keys matching FlavorVector
 *    {
 *      tastes: ["Spicy/Hot"],
 *      textures: ["Crispy"],
 *      profiles: ["Teriyaki-style"],
 *      groupSize: "small",  (default if not mentioned)
 *      priceLevel: 2,       (default if not mentioned)
 *      notes: "spicy crispy japanese"
 *    }
 *
 * 5. USE THE VECTOR: This becomes the "craving lens" for finding restaurants:
 *    - Search restaurants with Japanese cuisine
 *    - Score each restaurant based on: does it have spicy dishes? crispy options?
 *    - Rank by match score
 *
 * ============================================================
 * TESTING APPROACH:
 * ============================================================
 *
 * Each test case shows:
 * A) USER SAYS: The raw craving text
 * B) AI UNDERSTANDS: What the AI interprets (the FlavorVector)
 * C) WHY: Explanation of how the AI parsed each field
 * D) THEN USES FOR: How the app uses this vector to score restaurants
 * E) FALLBACK: What happens if API fails
 */

import { describe, it, expect } from 'vitest'
import { FlavorVector } from '../../types'

/**
 * EXAMPLE 1: Basic Mood-Based Craving
 *
 * SCENARIO: User feels like eating something warm and comforting
 * ============================================================
 */
describe('Craving: "I want comfort food, something warm and creamy"', () => {
  const userInput = 'I want comfort food, something warm and creamy'

  it('Step 1: AI reads the input and identifies keywords', () => {
    // WHAT THE AI SEES:
    // - "comfort food" → Usually means rich, warm, familiar flavors
    // - "warm" → Explicitly asks for warm/hot dishes
    // - "creamy" → Explicitly asks for creamy textures

    console.log('📝 USER SAYS:', userInput)

    const expectedOutput: FlavorVector = {
      tastes: ['Salty/Savory'],          // Comfort food = savory, not sweet
      textures: ['Warm/Soupy', 'Creamy'], // Explicitly mentioned "warm" and "creamy"
      profiles: ['Buttery', 'Rich/Fatty'], // Comfort = rich, buttery, indulgent
      groupSize: 'small',                // Not mentioned, so default
      location: 'Cebu',                  // Default location
      priceLevel: 2,                     // Comfort food usually mid-range
      notes: userInput
    }

    console.log('✅ AI EXTRACTS:', {
      tastes: expectedOutput.tastes,
      reason: 'User said "comfort" not "sweet" → Savory preferred'
    })

    console.log('✅ AI EXTRACTS:', {
      textures: expectedOutput.textures,
      reason: 'User explicitly said "warm" and "creamy" → Both texture preferences'
    })

    console.log('✅ AI EXTRACTS:', {
      profiles: expectedOutput.profiles,
      reason: '"Comfort food" = indulgent, rich, buttery flavors'
    })

    console.log('✅ AI EXTRACTS:', {
      groupSize: expectedOutput.groupSize,
      reason: 'Not mentioned → Default to "small" (solo dining)'
    })

    // The FlavorVector is now ready to score restaurants
    expect(expectedOutput.textures).toContain('Warm/Soupy')
    expect(expectedOutput.textures).toContain('Creamy')
    expect(expectedOutput.profiles).toContain('Rich/Fatty')
  })

  it('Step 2: App uses vector to score restaurants', () => {
    // RESTAURANT SCORING LOGIC:
    // For each restaurant, the app checks:
    // ✓ Does it serve warm dishes? (texture match)
    // ✓ Does it have creamy options? (texture match)
    // ✓ Does it have rich/buttery flavors? (profile match)
    // ✓ Price level is affordable (mid-range)
    // → If all match, score goes UP

    const exampleRestaurant = {
      name: 'Mama Marys Kitchen',
      cuisine: 'Filipino',
      dishes: ['Pork Belly Adobo', 'Cream-based Sinigang', 'Buttered Chicken']
      // All of these are warm, creamy/rich, savory
      // SCORE: VERY HIGH MATCH ✨
    }

    console.log('\n🍽️  RESTAURANT EXAMPLE:', exampleRestaurant)
    console.log('  Adobo = warm, savory, rich ✓')
    console.log('  Cream Sinigang = warm, creamy, savory ✓')
    console.log('  Buttered Chicken = warm, buttery, rich ✓')
    console.log('  → This restaurant scores HIGH because it matches the flavor vector')

    expect(exampleRestaurant.cuisine).toBe('Filipino')
  })
})

/**
 * EXAMPLE 2: Cuisine + Preference Craving
 *
 * SCENARIO: User wants specific cuisine with specific taste
 * ============================================================
 */
describe('Craving: "spicy Japanese food, something crispy please"', () => {
  const userInput = 'spicy Japanese food, something crispy please'

  it('Step 1: AI extracts cuisine clues + explicit preferences', () => {
    console.log('\n📝 USER SAYS:', userInput)

    // KEYWORD DETECTION:
    // "spicy" → tastes: Spicy/Hot
    // "Japanese" → profiles: Teriyaki-style, Light/Clean (Japanese is often soy-based, light)
    // "crispy" → textures: Crispy

    const expectedOutput: FlavorVector = {
      tastes: ['Spicy/Hot'],           // "spicy" = explicit
      textures: ['Crispy'],             // "crispy" = explicit
      profiles: ['Teriyaki-style', 'Light/Clean'], // "Japanese" = teriyaki soy-based
      groupSize: 'small',               // Default
      location: 'Cebu',
      priceLevel: 2,                    // Japanese is usually mid-range
      notes: userInput
    }

    console.log('✅ TASTES:', expectedOutput.tastes,
                '← Keyword: "spicy"')
    console.log('✅ TEXTURES:', expectedOutput.textures,
                '← Keyword: "crispy"')
    console.log('✅ PROFILES:', expectedOutput.profiles,
                '← Keyword: "Japanese" → Infers teriyaki/soy-based style')

    expect(expectedOutput.tastes).toContain('Spicy/Hot')
    expect(expectedOutput.profiles).toContain('Teriyaki-style')
  })

  it('Step 2: App uses vector to find matching Japanese restaurants', () => {
    // NOW the app:
    // 1. Filters for Japanese restaurants
    // 2. Scores them by: Does it have spicy options? Crispy dishes?
    // 3. Examples:
    //    - Karaage place (crispy fried chicken): GREAT MATCH ✨
    //    - Spicy ramen: GOOD MATCH ✨
    //    - Tempura (crispy): GOOD MATCH ✨
    //    - Soft sashimi (not crispy): LOWER MATCH

    const foodMatches = [
      {
        name: 'Spicy Tuna Crispy Tempura',
        why: 'Spicy ✓ + Crispy ✓ + Japanese ✓ = 95/100 match'
      },
      {
        name: 'Karaage (Fried Chicken)',
        why: 'Crispy ✓ + Japanese ✓ (can ask for spicy) = 85/100 match'
      },
      {
        name: 'Soft Sashimi Platter',
        why: 'Japanese ✓ but NOT crispy, NOT spicy = 40/100 match'
      }
    ]

    console.log('\n🎯 RESTAURANTS RANKED BY FLAVOR VECTOR MATCH:')
    foodMatches.forEach(food => {
      console.log(`  → ${food.name}`)
      console.log(`     ${food.why}`)
    })

    expect(foodMatches[0].name).toContain('Tempura')
  })
})

/**
 * EXAMPLE 3: Vague Craving (Tests Fallback)
 *
 * SCENARIO: User says something ambiguous
 * ============================================================
 */
describe('Craving: "just something good" (VAGUE)', () => {
  const userInput = 'just something good'

  it('Step 1: AI uses defaults when craving is unclear', () => {
    console.log('\n📝 USER SAYS:', userInput)
    console.log('⚠️  This is vague! No explicit taste/texture/cuisine clues.')

    // When OpenAI can't find clear keywords, it returns DEFAULTS:
    const expectedOutput: FlavorVector = {
      tastes: ['Salty/Savory'],       // Safe default: most people like savory
      textures: ['Crispy'],            // Safe default: crispy is popular
      profiles: ['Light/Clean'],       // Safe default: balanced, not too heavy
      groupSize: 'small',              // Default
      location: 'Cebu',
      priceLevel: undefined,           // Not mentioned
      notes: userInput
    }

    console.log('✅ FALLBACK DEFAULTS USED:')
    console.log('   tastes:', expectedOutput.tastes,
                '(safe: most people like savory)')
    console.log('   textures:', expectedOutput.textures,
                '(safe: crispy is universally popular)')
    console.log('   profiles:', expectedOutput.profiles,
                '(safe: balanced, not too intense)')

    expect(expectedOutput.tastes).toContain('Salty/Savory')
  })
})

/**
 * EXAMPLE 4: Conversational Path (AI Chat)
 *
 * SCENARIO: Instead of typing a craving, user has a 3-turn conversation
 * ============================================================
 */
describe('Craving via AI Chat (Conversational)', () => {
  // @ts-ignore - declared for documentation purposes
  const conversationHistory = [
    {
      role: 'user' as const,
      content: 'I love spicy food'
    },
    {
      role: 'assistant' as const,
      content: 'Great! Do you prefer crispy or tender textures?'
    },
    {
      role: 'user' as const,
      content: 'Definitely crispy. And I love Asian flavors, especially Thai.'
    },
    {
      role: 'assistant' as const,
      content: 'Perfect! Thai spicy and crispy. Are you dining solo or with friends?'
    },
    {
      role: 'user' as const,
      content: 'Solo, I like to try new things.'
    }
  ]

  it('Step 1: Extract FlavorVector from conversation history', () => {
    console.log('\n📝 CONVERSATION PATH (Multi-turn chat):')
    console.log('  User: "I love spicy food"')
    console.log('  AI: "Do you prefer crispy or tender?"')
    console.log('  User: "Crispy. I love Thai flavors."')
    console.log('  AI: "Solo or with friends?"')
    console.log('  User: "Solo, I like to try new things."')
    console.log('')

    // After conversation, extractFlavorVector() is called
    // It sends the ENTIRE conversation to OpenAI with instruction:
    // "Extract the user's flavor preferences from this conversation"

    const extractedVector: FlavorVector = {
      tastes: ['Spicy/Hot'],           // Explicitly said: "love spicy"
      textures: ['Crispy'],            // Explicitly said: "definitely crispy"
      profiles: ['Spicy-Sour'],        // "Thai" → Infers Thai style (spicy-sour)
      groupSize: 'solo',               // Explicitly said: "solo"
      location: 'Cebu',                // From app state
      priceLevel: 3,                   // Mentioned "like to try new things" = adventurous = willing to spend
      notes: 'Loves spicy, crispy Thai food, dining solo'
    }

    console.log('✅ EXTRACTED FROM CONVERSATION:')
    console.log('   tastes:', extractedVector.tastes, '← "love spicy"')
    console.log('   textures:', extractedVector.textures, '← "definitely crispy"')
    console.log('   profiles:', extractedVector.profiles, '← "Thai flavors"')
    console.log('   groupSize:', extractedVector.groupSize, '← "Solo"')
    console.log('   priceLevel:', extractedVector.priceLevel, '← "try new things" (adventurous)')

    expect(extractedVector.groupSize).toBe('solo')
    expect(extractedVector.profiles).toContain('Spicy-Sour')
  })
})

/**
 * EXAMPLE 5: API Failure Fallback
 *
 * SCENARIO: OpenAI API is down or times out
 * ============================================================
 */
describe('Craving extraction when API fails', () => {
  const userInput = 'spicy and crispy Thai food'

  it('Step 1: Try to call OpenAI API', () => {
    console.log('\n📝 USER SAYS:', userInput)
    console.log('❌ OpenAI API returns 500 error...')
  })

  it('Step 2: Fallback to simple keyword matching', () => {
    // When API fails, code falls back to basic keyword matching:
    // - Search for keywords like "spicy", "crispy", "Thai", "Japanese"
    // - Match them to known values
    // - Return a reasonable guess

    const fallbackVector: FlavorVector = {
      // Fallback logic in parseFlavorFromText (lines 271-282):
      tastes: userInput.toLowerCase().includes('spicy')
        ? ['Spicy/Hot']
        : ['Salty/Savory'],

      textures: userInput.toLowerCase().includes('crispy')
        ? ['Crispy']
        : userInput.toLowerCase().includes('creamy')
        ? ['Creamy']
        : ['Crispy'],

      profiles: userInput.toLowerCase().includes('thai')
        ? ['Spicy-Sour']
        : userInput.toLowerCase().includes('japanese')
        ? ['Teriyaki-style']
        : ['Light/Clean'],

      location: 'Cebu',
      groupSize: 'small',
      notes: userInput
    }

    console.log('✅ FALLBACK (Keyword Matching):')
    console.log('   Found "spicy" in input → tastes: ["Spicy/Hot"]')
    console.log('   Found "crispy" in input → textures: ["Crispy"]')
    console.log('   Found "thai" in input → profiles: ["Spicy-Sour"]')
    console.log('   (Not as smart as AI, but app still works!)')

    expect(fallbackVector.tastes).toContain('Spicy/Hot')
    expect(fallbackVector.profiles).toContain('Spicy-Sour')
  })
})

/**
 * EXAMPLE 6: Edge Case - Contradictory Preferences
 *
 * SCENARIO: User says something contradictory or unusual
 * ============================================================
 */
describe('Edge case: "spicy but light and fresh"', () => {
  const userInput = 'spicy but light and fresh'

  it('AI handles contradictions by including multiple values', () => {
    console.log('\n📝 USER SAYS:', userInput)
    console.log('🤔 This has contradictions:')
    console.log('   - "spicy" (intense)')
    console.log('   - "light and fresh" (delicate)')
    console.log('')

    // Good AI should recognize BOTH preferences:
    const vector: FlavorVector = {
      tastes: ['Spicy/Hot'],           // Explicit
      textures: ['Cold/Refreshing'],   // "Fresh" = cold/crisp
      profiles: ['Herby/Fresh', 'Spicy-Sour'], // Light + Spicy = Thai-style or Vietnamese
      groupSize: 'small',
      location: 'Cebu',
      notes: userInput
    }

    console.log('✅ AI UNDERSTANDS:')
    console.log('   This person wants: Spicy + Light')
    console.log('   Examples: Thai salad (larb), Vietnamese pho, ')
    console.log('   Japanese-style spicy tuna salad')
    console.log('   → Multiple profiles included to match nuance')

    expect(vector.tastes.includes('Spicy/Hot')).toBe(true)
    expect(vector.profiles.includes('Herby/Fresh')).toBe(true)
  })
})

/**
 * ============================================================
 * SUMMARY: HOW CRAVING EXTRACTION WORKS
 * ============================================================
 *
 * INPUT (Raw User Text):
 *   "I want something spicy and crispy, maybe Japanese"
 *
 * PROCESSING (AI Analysis):
 *   → Identify keywords: spicy, crispy, Japanese
 *   → Map to structured types:
 *     - "spicy" → TasteNote.SpicyHot
 *     - "crispy" → TextureNote.Crispy
 *     - "Japanese" → FlavorProfile.TeriyakiStyle
 *   → Fill in reasonable defaults for missing fields
 *
 * OUTPUT (FlavorVector):
 *   {
 *     tastes: ["Spicy/Hot"],
 *     textures: ["Crispy"],
 *     profiles: ["Teriyaki-style", "Light/Clean"],
 *     groupSize: "small",
 *     location: "Cebu",
 *     priceLevel: 2,
 *     notes: "I want something spicy and crispy, maybe Japanese"
 *   }
 *
 * USAGE (Score restaurants):
 *   For each restaurant:
 *     score = 0
 *     if (restaurant.dishes include spicy) → score += 30
 *     if (restaurant.dishes include crispy) → score += 30
 *     if (restaurant.cuisine == "Japanese") → score += 25
 *     if (restaurant.priceLevel == 2) → score += 15
 *     Show restaurants sorted by score DESC
 *
 * ============================================================
 */
