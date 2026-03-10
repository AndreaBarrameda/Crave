import { FlavorVector, ChatMessage } from '../types'

interface StreamChatOptions {
  messages: ChatMessage[]
  onToken: (token: string) => void
  onDone: () => void
  onError: (error: Error) => void
  signal?: AbortSignal
}

export async function streamChatCompletion(opts: StreamChatOptions): Promise<void> {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY as string | undefined
  if (!apiKey) {
    throw new Error('VITE_OPENAI_API_KEY is not set')
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: opts.messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
        stream: true,
      }),
      signal: opts.signal,
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error?.message || `API error: ${response.statusText}`)
    }

    const reader = response.body?.getReader()
    if (!reader) throw new Error('No response body')

    const decoder = new TextDecoder()
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        if (!line.trim()) continue
        if (line.startsWith('data: ')) {
          const data = line.slice(6)
          if (data === '[DONE]') {
            opts.onDone()
            return
          }
          try {
            const parsed = JSON.parse(data)
            const token = parsed.choices?.[0]?.delta?.content || ''
            if (token) opts.onToken(token)
          } catch {
            // Skip parse errors
          }
        }
      }
    }

    opts.onDone()
  } catch (error) {
    if (error instanceof Error && error.name !== 'AbortError') {
      opts.onError(error)
    }
  }
}

export function buildOnboardingMessages(history: ChatMessage[]): ChatMessage[] {
  const systemPrompt: ChatMessage = {
    id: 'system',
    role: 'system',
    content: `You are TasteMatch's friendly concierge AI. Help the user discover their food preferences through natural conversation.

Your goal: Understand their taste notes (sweet, salty, spicy, etc.), texture preferences (crispy, creamy, juicy, etc.), flavor profiles (garlicky, smoky, herby, etc.), group size, and budget.

Keep it conversational - ask 1-2 follow-up questions per message. After 3-5 exchanges, when you have enough info, end with:
<FLAVOR_READY>

Example good response: "Ooh, spicy and creamy is a great combo! Love that. Do you prefer hot spicy or more subtle? And are you dining solo or with others?"`,
  }

  return [systemPrompt, ...history]
}

export async function extractFlavorVector(
  conversationHistory: ChatMessage[]
): Promise<FlavorVector> {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY as string | undefined
  if (!apiKey) {
    throw new Error('VITE_OPENAI_API_KEY is not set')
  }

  const systemPrompt = `You are a flavor profile analyzer. Extract the user's food preferences from the conversation and return ONLY valid JSON matching this exact structure:
{
  "tastes": ["Salty/Savory" | "Sweet" | "Sour/Tangy" | "Spicy/Hot" | "Bitter/Roasty"],
  "textures": ["Crispy" | "Creamy" | "Juicy/Meaty" | "Warm/Soupy" | "Cold/Refreshing"],
  "profiles": ["Garlicky" | "Smoky/Grilled" | "Buttery" | "Herby/Fresh" | "Rich/Fatty" | "Light/Clean" | "Sweet-Salty" | "Spicy-Sour" | "Mala" | "Teriyaki-style"],
  "location": "string (default: 'Cebu')",
  "groupSize": "solo" | "small" | "large",
  "priceLevel": 1 | 2 | 3 | 4 (optional),
  "notes": "brief summary (optional)"
}

Ensure all values are valid. If a field is missing from conversation, use sensible defaults.`

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          ...conversationHistory.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        ],
        response_format: { type: 'json_object' },
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error?.message || `API error: ${response.statusText}`)
    }

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content
    if (!content) throw new Error('No response from API')

    const parsed = JSON.parse(content)

    // Provide defaults for missing fields
    return {
      tastes: parsed.tastes || ['Salty/Savory'],
      textures: parsed.textures || ['Crispy'],
      profiles: parsed.profiles || ['Light/Clean'],
      location: parsed.location || 'Cebu',
      groupSize: parsed.groupSize || 'small',
      priceLevel: parsed.priceLevel,
      notes: parsed.notes,
    }
  } catch (error) {
    console.error('Failed to extract flavor vector:', error)
    // Return safe defaults on error
    return {
      tastes: ['Salty/Savory'],
      textures: ['Crispy'],
      profiles: ['Light/Clean'],
      location: 'Cebu',
      groupSize: 'small',
    }
  }
}

export function buildChatbotSystemPrompt(
  flavorVector: any,
  restaurantNames: string[],
  currentRestaurantName?: string,
  availableCuisines?: string[]
): string {
  let prompt = `You are TasteMatch's friendly chatbot. Help users explore restaurants and refine their food preferences.`

  if (flavorVector) {
    prompt += `

User's Flavor Profile:
- Tastes: ${flavorVector.tastes?.join(', ') || 'Not specified'}
- Textures: ${flavorVector.textures?.join(', ') || 'Not specified'}
- Profiles: ${flavorVector.profiles?.join(', ') || 'Not specified'}
- Group Size: ${flavorVector.groupSize || 'Not specified'}
- Price Level: ${flavorVector.priceLevel ? `${flavorVector.priceLevel}/4` : 'Any'}
- Location: ${flavorVector.location || 'Cebu'}`
  }

  if (restaurantNames.length > 0) {
    prompt += `

Available Restaurants: ${restaurantNames.join(', ')}`
  }

  if (availableCuisines && availableCuisines.length > 0) {
    prompt += `

Available Cuisines & Categories: ${availableCuisines.join(', ')}`
  }

  if (currentRestaurantName) {
    prompt += `

Currently Viewing: ${currentRestaurantName}`
  }

  prompt += `

CRAVING TAG RULE:
Every time the user mentions a food preference, craving, or specific dish, include exactly one tag at the end of your response:
<CRAVING: [concise craving phrase]>
- Place it on its own line at the very end of your message
- The craving should be a short phrase like "spicy pork adobo", "iced milk tea", "creamy pasta", or "something sweet"
- If the user's preference is unclear or they're just greeting, omit the tag

Example:
User: "I want something spicy"
Response: "Great choice! Here are some spicy options you might love... [suggestions]
<CRAVING: something spicy>"

Keep responses concise (2-3 sentences). Answer food questions, make restaurant recommendations, and help refine preferences. Be friendly and use food emojis when appropriate.`

  return prompt
}

export async function parseFlavorFromText(
  cravingText: string,
  location: string = 'Cebu'
): Promise<FlavorVector> {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY as string | undefined
  if (!apiKey) {
    throw new Error('VITE_OPENAI_API_KEY is not set')
  }

  const systemPrompt = `You are a flavor profile analyzer. Parse the user's food craving and return ONLY valid JSON matching this structure:
{
  "tastes": ["Salty/Savory" | "Sweet" | "Sour/Tangy" | "Spicy/Hot" | "Bitter/Roasty"],
  "textures": ["Crispy" | "Creamy" | "Juicy/Meaty" | "Warm/Soupy" | "Cold/Refreshing"],
  "profiles": ["Garlicky" | "Smoky/Grilled" | "Buttery" | "Herby/Fresh" | "Rich/Fatty" | "Light/Clean" | "Sweet-Salty" | "Spicy-Sour" | "Mala" | "Teriyaki-style"],
  "groupSize": "solo" | "small" | "large",
  "priceLevel": 1 | 2 | 3 | 4 (optional),
  "notes": "brief summary"
}

Be smart: if they say "spicy Japanese", extract spicy tastes + Japanese flavor profiles. Include multiple options.`

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `User's craving: "${cravingText}"` },
        ],
        response_format: { type: 'json_object' },
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error?.message || `API error: ${response.statusText}`)
    }

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content
    if (!content) throw new Error('No response from API')

    const parsed = JSON.parse(content)

    return {
      tastes: parsed.tastes || ['Salty/Savory'],
      textures: parsed.textures || ['Crispy'],
      profiles: parsed.profiles || ['Light/Clean'],
      location,
      groupSize: parsed.groupSize || 'small',
      priceLevel: parsed.priceLevel,
      notes: parsed.notes || cravingText,
    }
  } catch (error) {
    console.error('Failed to parse flavor from text:', error)
    // Fallback: try simple keyword matching
    return {
      tastes: cravingText.toLowerCase().includes('spicy') ? ['Spicy/Hot'] : ['Salty/Savory'],
      textures: cravingText.toLowerCase().includes('crispy') ? ['Crispy'] :
                cravingText.toLowerCase().includes('creamy') ? ['Creamy'] : ['Crispy'],
      profiles: cravingText.toLowerCase().includes('japanese') ? ['Teriyaki-style'] :
                cravingText.toLowerCase().includes('thai') ? ['Spicy-Sour'] :
                cravingText.toLowerCase().includes('italian') ? ['Buttery'] : ['Light/Clean'],
      location,
      groupSize: 'small',
      notes: cravingText,
    }
  }
}

export interface GeneratedDishFromAI {
  name: string
  description: string
  flavor_profile: string
  why_authentic: string
}

/**
 * Generate 5 authentic dishes for a protein+cuisine combo using AI
 */
export async function generateDishExamples(
  protein: string,
  cuisine: string,
  flavorVector?: any
): Promise<GeneratedDishFromAI[]> {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY as string | undefined
  if (!apiKey) {
    console.error('VITE_OPENAI_API_KEY is not set, returning fallback dishes')
    return getFallbackDishes(protein, cuisine)
  }

  const flavorContext = flavorVector
    ? `The user's flavor preferences: ${flavorVector.profiles?.join(', ') || 'varied'}, ${
        flavorVector.textures?.join(', ') || 'varied'
      } textures. They prefer ${flavorVector.tastes?.join(', ') || 'balanced'} tastes.`
    : ''

  const systemPrompt = `You are a culinary expert specializing in authentic cuisine. Generate exactly 5 authentic ${protein.toUpperCase()} dishes from ${cuisine} cuisine.

${flavorContext}

Return ONLY a valid JSON array with exactly 5 objects. Each object MUST have these exact fields:
{
  "name": "Dish Name",
  "description": "One sentence description of the dish and how it's typically served",
  "flavor_profile": "Key flavors and taste profile (e.g., 'Sweet, savory, umami-rich')",
  "why_authentic": "Why this is authentic to ${cuisine} cuisine (one sentence)"
}

Requirements:
- Include variety (grilled, stewed, fried, braised if applicable)
- Keep descriptions concise and appetizing
- Ensure all dishes are authentic and actually made with ${protein}
- Order by popularity/common availability
- NO markdown, NO extra text, ONLY the JSON array`

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [{ role: 'system', content: systemPrompt }],
        response_format: { type: 'json_object' },
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      console.error('AI API error:', error)
      return getFallbackDishes(protein, cuisine)
    }

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content

    if (!content) {
      console.warn('No content from AI, using fallback')
      return getFallbackDishes(protein, cuisine)
    }

    // Try to parse as JSON array
    let parsed = JSON.parse(content)

    // Handle case where API wraps array in an object
    if (!Array.isArray(parsed)) {
      parsed = parsed.dishes || parsed.results || []
    }

    // Validate and return first 5
    const dishes = Array.isArray(parsed) ? parsed : []
    return dishes
      .slice(0, 5)
      .filter((d: any) => d.name && d.description && d.flavor_profile && d.why_authentic)
  } catch (error) {
    console.error('Failed to generate dishes:', error)
    return getFallbackDishes(protein, cuisine)
  }
}

/**
 * Fallback dishes if AI is unavailable
 */
function getFallbackDishes(protein: string, cuisine: string): GeneratedDishFromAI[] {
  const fallbackMap: Record<string, Record<string, GeneratedDishFromAI[]>> = {
    chicken: {
      Japanese: [
        {
          name: 'Chicken Teriyaki',
          description: 'Grilled chicken breast glazed with sweet-savory teriyaki sauce, served with steamed rice',
          flavor_profile: 'Sweet, savory, umami-rich from mirin and soy sauce',
          why_authentic: 'Classic Japanese glaze technique using mirin, soy sauce, and sake',
        },
        {
          name: 'Yakitori',
          description: 'Skewered chicken pieces grilled over charcoal with tare sauce and sprinkled with sesame',
          flavor_profile: 'Smoky, savory, slightly sweet from glaze',
          why_authentic: 'Traditional Japanese street food perfected over centuries',
        },
        {
          name: 'Chicken Katsu',
          description: 'Breaded and fried chicken cutlet served with tonkatsu sauce and fresh cabbage',
          flavor_profile: 'Crispy exterior, juicy inside, tangy-sweet sauce',
          why_authentic: 'Japanese comfort food derived from Western schnitzel',
        },
        {
          name: 'Oyakodon',
          description: 'Chicken and egg rice bowl simmered in sweet dashi broth with onions',
          flavor_profile: 'Warm, savory, comforting umami depth',
          why_authentic: 'Traditional Osaka-style donburi dish meaning parent and child',
        },
        {
          name: 'Chicken Soboro',
          description: 'Ground chicken simmered in a slightly sweet soy-based sauce, topped over rice',
          flavor_profile: 'Savory, warm, delicately sweet',
          why_authentic: 'Simple, everyday Japanese home cooking style',
        },
      ],
      Filipino: [
        {
          name: 'Chicken Adobo',
          description: 'Braised chicken in a savory sauce of soy, vinegar, and garlic served with rice',
          flavor_profile: 'Savory, tangy, deeply garlicky',
          why_authentic: 'National dish of the Philippines with Spanish-Asian fusion',
        },
        {
          name: 'Chicken Tinola',
          description: 'Chicken soup with ginger, leafy greens, and turmeric in a light broth',
          flavor_profile: 'Warm, ginger-forward, herbal and light',
          why_authentic: 'Traditional Filipino comfort soup with medicinal ginger',
        },
        {
          name: 'Chicken Fried Rice',
          description: 'Wok-fried rice with diced chicken, egg, and mixed vegetables',
          flavor_profile: 'Savory, aromatic, slightly crispy texture',
          why_authentic: 'Asian-influenced Filipino everyday meal',
        },
        {
          name: 'Chicken Barbecue',
          description: 'Marinated and grilled chicken skewers glazed with banana ketchup and brown sugar',
          flavor_profile: 'Sweet, smoky, slightly charred',
          why_authentic: 'Filipino street food favorite often served at celebrations',
        },
        {
          name: 'Chicken Caldereta',
          description: 'Braised chicken in a rich red sauce with bell peppers, olives, and potatoes',
          flavor_profile: 'Rich, tomato-forward, slightly spicy',
          why_authentic: 'Spanish-influenced Filipino stew popular at fiestas',
        },
      ],
    },
    beef: {
      Japanese: [
        {
          name: 'Yakiniku',
          description: 'Premium beef slices grilled at your table and dipped in savory sauce',
          flavor_profile: 'Smoky, savory, tender and juicy',
          why_authentic: 'Japanese BBQ tradition highlighting quality beef',
        },
        {
          name: 'Beef Sukiyaki',
          description: 'Thinly sliced beef simmered in a sweet soy broth with vegetables and tofu',
          flavor_profile: 'Sweet, savory, warm and comforting',
          why_authentic: 'Classic Japanese hot pot dish for special occasions',
        },
      ],
    },
    seafood: {
      Japanese: [
        {
          name: 'Salmon Sashimi',
          description: 'Fresh premium salmon sliced thin and served with soy, wasabi, and ginger',
          flavor_profile: 'Clean, fresh, delicate umami',
          why_authentic: 'Hallmark of Japanese sushi culture and craftsmanship',
        },
        {
          name: 'Tempura Shrimp',
          description: 'Battered and deep-fried shrimp served with a light dipping sauce',
          flavor_profile: 'Crispy, sweet, delicate shrimp flavor',
          why_authentic: 'Japanese tempura technique showcasing ingredient quality',
        },
      ],
    },
    pasta: {
      Italian: [
        {
          name: 'Carbonara',
          description: 'Creamy pasta with guanciale, Pecorino Romano, and egg yolk emulsion',
          flavor_profile: 'Creamy, savory, rich and buttery',
          why_authentic: 'Traditional Roman dish using just a few quality ingredients',
        },
        {
          name: 'Cacio e Pepe',
          description: 'Simple pasta coated in Pecorino Romano and freshly cracked black pepper',
          flavor_profile: 'Peppery, savory, creamy from cheese',
          why_authentic: 'Classic Roman pasta from Lazio region using minimal ingredients',
        },
      ],
    },
    dessert: {
      Japanese: [
        {
          name: 'Matcha Cheesecake',
          description: 'Creamy cheesecake with bitter matcha green tea swirl',
          flavor_profile: 'Slightly bitter, creamy, delicate tea flavor',
          why_authentic: 'Modern Japanese fusion of Western cheesecake with matcha',
        },
        {
          name: 'Dorayaki',
          description: 'Two fluffy pancakes sandwiched with sweet red bean paste',
          flavor_profile: 'Sweet, mild, fluffy and airy',
          why_authentic: 'Traditional Japanese sweet loved since the Edo period',
        },
      ],
    },
    coffee: {
      Japanese: [
        {
          name: 'Japanese Iced Coffee',
          description: 'Chilled pour-over coffee served over ice, typically unsweetened',
          flavor_profile: 'Clean, bright, smooth and balanced',
          why_authentic: 'Japanese coffee culture famous for precision and quality',
        },
        {
          name: 'Coffee Jelly',
          description: 'Wobbly coffee-flavored gelatin served with whipped cream and sugar',
          flavor_profile: 'Coffee-forward, sweet, smooth texture',
          why_authentic: 'Vintage Japanese dessert from the 1960s, still beloved',
        },
      ],
    },
  }

  const proteinLower = protein.toLowerCase()

  // Try exact match
  if (fallbackMap[proteinLower]?.[cuisine]) {
    return fallbackMap[proteinLower][cuisine]
  }

  // Return a generic set
  return [
    {
      name: `Classic ${protein}`,
      description: `A traditional ${cuisine} preparation of ${protein}`,
      flavor_profile: 'Authentic and delicious',
      why_authentic: `Signature dish from ${cuisine} cuisine`,
    },
    {
      name: `${protein} Stir-Fry`,
      description: `Wok-cooked ${protein} with vegetables and aromatic spices`,
      flavor_profile: 'Savory and aromatic',
      why_authentic: `Popular ${cuisine} cooking style`,
    },
    {
      name: `${protein} Grilled`,
      description: `Charcoal-grilled ${protein} with minimal seasoning to highlight flavor`,
      flavor_profile: 'Smoky and tender',
      why_authentic: `Traditional grilling method from ${cuisine}`,
    },
    {
      name: `${protein} Braised`,
      description: `Slow-cooked ${protein} in a rich, savory sauce`,
      flavor_profile: 'Rich and deeply flavored',
      why_authentic: `Time-honored ${cuisine} cooking technique`,
    },
    {
      name: `${protein} Soup`,
      description: `Warm broth with ${protein} and seasonal vegetables`,
      flavor_profile: 'Comforting and nourishing',
      why_authentic: `Comfort food staple in ${cuisine} cooking`,
    },
  ]
}
