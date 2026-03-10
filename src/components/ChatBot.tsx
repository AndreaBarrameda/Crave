import { useState, useRef, useEffect, useId } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useApp } from '../context/AppContext'
import {
  streamChatCompletion,
  buildChatbotSystemPrompt,
} from '../services/openaiService'
import { ChatMessage } from '../types'

// Available cuisines/categories from foodService
const AVAILABLE_CUISINES = [
  'Filipino', 'Seafood', 'Thai', 'Japanese', 'Italian', 'Chinese', 'Grilled',
  'Coffee', 'Milk Tea', 'Ice Cream', 'Pastry', 'Juice & Smoothie',
  'Dessert', 'Breakfast', 'Fast Food', 'Salad'
]

export function ChatBot() {
  const { state, dispatch } = useApp()
  const [inputValue, setInputValue] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [abortController, setAbortController] = useState<AbortController | null>(null)
  const [greetingInitialized, setGreetingInitialized] = useState(false)
  const [showUpdatingIndicator, setShowUpdatingIndicator] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const greetingId = useId()

  const apiKeyMissing = !import.meta.env.VITE_OPENAI_API_KEY

  // Initialize greeting when drawer opens (use global chatHistory)
  useEffect(() => {
    if (state.chatbotOpen && state.chatHistory.length === 0 && !greetingInitialized) {
      const currentRestaurant = state.selectedRestaurantId
        ? state.restaurants.find((r) => r.id === state.selectedRestaurantId)
        : null

      const restaurantNames = state.restaurants
        .map((r) => r.name)
        .slice(0, 5)
        .join(', ')

      let greeting = "Hi there! 👋 Ready to explore more? "

      if (state.flavorVector) {
        greeting += `I see you love ${state.flavorVector.tastes?.slice(0, 2).join(' & ')} flavors. `
      }

      if (currentRestaurant) {
        greeting += `Currently viewing ${currentRestaurant.name}. Want to know more?`
      } else if (restaurantNames) {
        greeting += `I've got restaurants like ${restaurantNames}. What appeals to you?`
      } else {
        greeting += 'What kind of food are you looking for?'
      }

      const greetingMsg: ChatMessage = {
        id: greetingId,
        role: 'assistant',
        content: greeting,
      }
      dispatch({ type: 'APPEND_CHAT_MESSAGE', payload: greetingMsg })
      setGreetingInitialized(true)
    }
  }, [state.chatbotOpen, state.chatHistory.length, state.selectedRestaurantId, state.flavorVector, state.restaurants, greetingInitialized, greetingId, dispatch])

  // Auto-scroll (using global chatHistory)
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [state.chatHistory])

  // Auto-resize textarea
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto'
      inputRef.current.style.height = Math.min(inputRef.current.scrollHeight, 100) + 'px'
    }
  }, [inputValue])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      abortController?.abort()
    }
  }, [abortController])

  const sendMessage = async (text: string) => {
    if (!text.trim() || isStreaming || apiKeyMissing) return

    // Generate IDs outside of render
    const userId = `user-${Date.now()}-${Math.random()}`
    const assistantId = `assistant-${Date.now()}-${Math.random()}`

    const userMsg: ChatMessage = {
      id: userId,
      role: 'user',
      content: text.trim(),
    }
    dispatch({ type: 'APPEND_CHAT_MESSAGE', payload: userMsg })
    setInputValue('')

    setIsStreaming(true)
    const controller = new AbortController()
    setAbortController(controller)

    try {
      const currentRestaurant = state.selectedRestaurantId
        ? state.restaurants.find((r) => r.id === state.selectedRestaurantId)
        : null

      const systemPromptText = buildChatbotSystemPrompt(
        state.flavorVector,
        state.restaurants.map((r) => r.name),
        currentRestaurant?.name,
        AVAILABLE_CUISINES
      )

      // Build messages for API using global chatHistory
      const chatHistory = [...state.chatHistory, userMsg]
      const messagesWithSystem = [
        { id: 'system', role: 'system' as const, content: systemPromptText },
        ...chatHistory,
      ]

      // Add empty assistant message to global state
      dispatch({
        type: 'APPEND_CHAT_MESSAGE',
        payload: { id: assistantId, role: 'assistant', content: '', isStreaming: true },
      })

      let fullResponse = ''
      await streamChatCompletion({
        messages: messagesWithSystem,
        onToken: (token) => {
          fullResponse += token
          dispatch({
            type: 'UPDATE_LAST_ASSISTANT_MESSAGE',
            payload: fullResponse,
          })
        },
        onDone: () => {
          // Parse <CRAVING: ...> tag if present
          const cravingMatch = fullResponse.match(/<CRAVING:\s*([^>]+)>/i)
          if (cravingMatch) {
            const extractedCraving = cravingMatch[1].trim()
            const currentCraving = state.prefs?.craving || ''

            if (extractedCraving && extractedCraving !== currentCraving) {
              // Show update indicator briefly
              setShowUpdatingIndicator(true)
              setTimeout(() => setShowUpdatingIndicator(false), 2000)

              // Update prefs with new craving
              dispatch({
                type: 'SET_PREFS',
                payload: {
                  ...(state.prefs ?? {
                    mood: 'Discovery',
                    cuisine: 'Mixed',
                    groupSize: 'small',
                    location: 'Cebu',
                    craving: '',
                  }),
                  craving: extractedCraving.toLowerCase(),
                },
              })
            }
          }

          // Strip the <CRAVING: ...> tag from the visible message
          const cleanedResponse = fullResponse.replace(/<CRAVING:[^>]+>/gi, '').trim()
          dispatch({
            type: 'UPDATE_LAST_ASSISTANT_MESSAGE',
            payload: cleanedResponse,
          })

          setIsStreaming(false)
        },
        onError: (error) => {
          console.error('Chatbot error:', error)
          dispatch({
            type: 'UPDATE_LAST_ASSISTANT_MESSAGE',
            payload: 'Sorry, I hit a hiccup. Try again?',
          })
          setIsStreaming(false)
        },
        signal: controller.signal,
      })
    } catch (error) {
      console.error('Send error:', error)
      setIsStreaming(false)
    }
  }

  return (
    <>
      {/* Floating Button */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        onClick={() => dispatch({ type: 'SET_CHATBOT_OPEN', payload: !state.chatbotOpen })}
        className="fixed bottom-24 right-6 w-14 h-14 rounded-full bg-accent text-white shadow-accent-glow hover:shadow-accent-glow-lg hover:scale-105 active:scale-95 transition-all duration-200 flex items-center justify-center z-40"
      >
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
          <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
        </svg>
      </motion.button>

      {/* Chat Drawer */}
      <AnimatePresence>
        {state.chatbotOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => dispatch({ type: 'SET_CHATBOT_OPEN', payload: false })}
              className="fixed inset-0 bg-black/40 z-40"
            />

            {/* Drawer */}
            <motion.div
              initial={{ y: '100%', opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '100%', opacity: 0 }}
              transition={{ type: 'spring', damping: 35, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 z-50 max-h-[75vh] rounded-t-3xl glass-strong overflow-hidden flex flex-col"
            >
              {/* Header */}
              <div className="sticky top-0 bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm border-b border-white/30 dark:border-gray-700/50 px-6 py-4 flex items-center justify-between rounded-t-3xl">
                <h3 className="font-semibold tracking-tight text-dark dark:text-gray-100">Crave Chat</h3>
                <button
                  onClick={() => dispatch({ type: 'SET_CHATBOT_OPEN', payload: false })}
                  className="text-gray-500 dark:text-gray-400 hover:text-dark dark:hover:text-gray-200 transition-colors"
                >
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
                  </svg>
                </button>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 pb-4">
                {apiKeyMissing ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center max-w-xs">
                      <div className="text-4xl mb-3">⚙️</div>
                      <p className="text-sm font-semibold text-dark dark:text-gray-100 mb-2">
                        AI Chat Needs Setup
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">
                        Add <code className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-xs">VITE_OPENAI_API_KEY</code> to your <code className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-xs">.env.local</code> file to enable AI chat.
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-500">
                        Get an API key from <a href="https://platform.openai.com" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">platform.openai.com</a>
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    {state.chatHistory.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div>
                          <div
                            className={`max-w-xs px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                              msg.role === 'user'
                                ? 'bg-accent text-white rounded-br-none shadow-sm'
                                : 'glass-sm text-dark dark:text-gray-100 rounded-bl-none'
                            }`}
                          >
                            <p className="text-sm leading-relaxed">{msg.content}</p>
                            {msg.isStreaming && (
                              <div className="mt-2 flex gap-1">
                                <div className="w-2 h-2 rounded-full bg-gray-400 dark:bg-gray-600 animate-bounce" />
                                <div className="w-2 h-2 rounded-full bg-gray-400 dark:bg-gray-600 animate-bounce delay-100" />
                                <div className="w-2 h-2 rounded-full bg-gray-400 dark:bg-gray-600 animate-bounce delay-200" />
                              </div>
                            )}
                          </div>
                          {/* Show updating indicator after AI messages with craving tag */}
                          {msg.role === 'assistant' && showUpdatingIndicator && (
                            <motion.div
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: 8 }}
                              className="mt-2 text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1"
                            >
                              <span>✨ Updating your recommendations...</span>
                            </motion.div>
                          )}
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </>
                )}
              </div>

              {/* Input */}
              {!apiKeyMissing && (
                <div className="border-t border-white/30 dark:border-gray-700/50 bg-white/40 dark:bg-gray-900/40 backdrop-blur-sm px-4 py-4">
                  <div className="flex gap-2 items-end">
                    <textarea
                      ref={inputRef}
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault()
                          sendMessage(inputValue)
                        }
                      }}
                      placeholder="Ask me anything..."
                      disabled={isStreaming}
                      className="flex-1 resize-none rounded-2xl glass-sm dark:bg-gray-800/60 dark:border-gray-700 dark:text-gray-100 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent/50 disabled:opacity-60 max-h-20"
                      rows={1}
                    />
                    <button
                      onClick={() => sendMessage(inputValue)}
                      disabled={!inputValue.trim() || isStreaming}
                      className="bg-accent text-white rounded-full p-3 hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M16.6915026,12.4744748 L3.50612381,13.2599618 C3.19218622,13.2599618 3.03521743,13.4170592 3.03521743,13.5741566 L1.15159189,20.0151496 C0.8376543,20.8006365 0.99,21.89 1.77946707,22.52 C2.41,22.99 3.50612381,23.1 4.13399899,22.8429026 L21.714504,14.0454487 C22.6563168,13.5741566 23.1272231,12.6315722 22.9702544,11.6889879 L4.13399899,1.16157549 C3.34915502,0.9 2.40734225,0.9 1.77946707,1.4429026 C0.994623095,2.06 0.837654326,3.0026 1.15159189,3.7880682 L3.03521743,10.2290613 C3.03521743,10.3861566 3.19218622,10.5432539 3.50612381,10.5432539 L16.6915026,11.3287409 C16.6915026,11.3287409 17.1624089,11.3287409 17.1624089,10.8574487 L17.1624089,11.3287409 C17.1624089,11.3287409 17.1624089,12.2713254 16.6915026,12.4744748 Z" />
                      </svg>
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
