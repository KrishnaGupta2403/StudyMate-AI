'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ChevronLeft, ChevronRight, RotateCcw, Volume2, VolumeX, Mic } from 'lucide-react'
import { generateTheme } from '@/lib/gemini'

interface Flashcard {
  question: string
  answer: string
}

interface FlashcardViewerProps {
  flashcards: Flashcard[]
  topic: string
  onClose: () => void
}

export default function FlashcardViewer({ flashcards, topic, onClose }: FlashcardViewerProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [theme, setTheme] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [voiceSupported, setVoiceSupported] = useState(false)
  const [isListening, setIsListening] = useState(false)

  useEffect(() => {
    // Check if speech synthesis and recognition are supported
    if ('speechSynthesis' in window) {
      setVoiceSupported(true)
    }
    
    const loadTheme = async () => {
      try {
        const themeResponse = await generateTheme(topic || 'General Knowledge')
        setTheme(themeResponse.theme)
      } catch (error) {
        console.error('Error loading theme:', error)
        // Set default theme
        setTheme({
          name: "Default Blue",
          colors: {
            bg: "#0F172A",
            text: "#F1F5F9",
            primary: "#3B82F6",
            secondary: "#1E40AF"
          },
          icon: "📚",
          style: "modern"
        })
      } finally {
        setLoading(false)
      }
    }

    loadTheme()
  }, [topic])

  const nextCard = () => {
    if (currentIndex < flashcards.length - 1) {
      setCurrentIndex(currentIndex + 1)
      setIsFlipped(false)
    }
  }

  const prevCard = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1)
      setIsFlipped(false)
    }
  }

  const flipCard = () => {
    setIsFlipped(!isFlipped)
  }

  const resetCard = () => {
    setIsFlipped(false)
  }

  const speakText = (text: string) => {
    if (!voiceSupported) return
    
    // Stop any current speech
    window.speechSynthesis.cancel()
    
    const speech = new SpeechSynthesisUtterance(text)
    speech.rate = 0.9
    speech.pitch = 1.1
    
    speech.onstart = () => setIsSpeaking(true)
    speech.onend = () => setIsSpeaking(false)
    
    window.speechSynthesis.speak(speech)
  }

  const stopSpeaking = () => {
    window.speechSynthesis.cancel()
    setIsSpeaking(false)
  }

  const startVoiceRecognition = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) return

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    const recognition = new SpeechRecognition()
    
    recognition.continuous = false
    recognition.interimResults = false
    recognition.lang = 'en-US'

    recognition.onstart = () => {
      setIsListening(true)
    }

    recognition.onresult = (event) => {
      const command = event.results[0][0].transcript.toLowerCase()
      handleVoiceCommand(command)
    }

    recognition.onend = () => {
      setIsListening(false)
    }

    recognition.start()
  }

  const handleVoiceCommand = (command: string) => {
    if (command.includes('next') || command.includes('next card')) {
      nextCard()
    } else if (command.includes('previous') || command.includes('previous card') || command.includes('back')) {
      prevCard()
    } else if (command.includes('flip') || command.includes('flip card')) {
      flipCard()
    } else if (command.includes('read') || command.includes('read card')) {
      const currentCard = flashcards[currentIndex]
      const text = isFlipped ? currentCard.answer : currentCard.question
      speakText(text)
    } else if (command.includes('reset') || command.includes('start over')) {
      resetCard()
    }
  }

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      >
        <div className="bg-white rounded-lg p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading theme...</p>
        </div>
      </motion.div>
    )
  }

  const currentCard = flashcards[currentIndex]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-6"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${theme?.colors?.bg || '#0F172A'} 0%, ${theme?.colors?.secondary || '#1E40AF'} 100%)`
        }}
      >
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-white/20">
          <div className="flex items-center space-x-3">
            <span className="text-2xl">{theme?.icon || '📚'}</span>
            <div>
              <h2 className="text-xl font-bold text-white">{theme?.name || 'Flashcards'}</h2>
              <p className="text-white/80 text-sm">Card {currentIndex + 1} of {flashcards.length}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {/* Voice Controls */}
            {voiceSupported && (
              <>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={startVoiceRecognition}
                  className={`p-2 rounded-lg transition-colors ${
                    isListening
                      ? 'bg-red-500 text-white'
                      : 'bg-white/20 text-white hover:bg-white/30'
                  }`}
                  title={isListening ? 'Listening...' : 'Voice Commands'}
                >
                  <Mic className="w-5 h-5" />
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={isSpeaking ? stopSpeaking : () => {
                    const text = isFlipped ? currentCard.answer : currentCard.question
                    speakText(text)
                  }}
                  className={`p-2 rounded-lg transition-colors ${
                    isSpeaking
                      ? 'bg-red-500 text-white'
                      : 'bg-white/20 text-white hover:bg-white/30'
                  }`}
                  title={isSpeaking ? 'Stop Speaking' : 'Read Aloud'}
                >
                  {isSpeaking ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                </motion.button>
              </>
            )}
            
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={onClose}
              className="text-white/80 hover:text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </motion.button>
          </div>
        </div>

        {/* Flashcard */}
        <div className="flex-1 flex items-center justify-center p-8">
          <motion.div
            className="w-full max-w-2xl aspect-[3/2] relative cursor-pointer"
            onClick={flipCard}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <motion.div
              className="absolute inset-0 bg-white rounded-xl shadow-lg p-8 flex items-center justify-center text-center"
              animate={{
                rotateY: isFlipped ? 180 : 0,
              }}
              transition={{ duration: 0.6, type: "spring" }}
              style={{
                transformStyle: "preserve-3d",
                backfaceVisibility: "hidden"
              }}
            >
              <div className="text-2xl font-semibold text-gray-800">
                {currentCard.question}
              </div>
            </motion.div>

            <motion.div
              className="absolute inset-0 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl shadow-lg p-8 flex items-center justify-center text-center"
              animate={{
                rotateY: isFlipped ? 0 : -180,
              }}
              transition={{ duration: 0.6, type: "spring" }}
              style={{
                transformStyle: "preserve-3d",
                backfaceVisibility: "hidden",
                transform: "rotateY(180deg)"
              }}
            >
              <div className="text-xl text-white">
                {currentCard.answer}
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Controls */}
        <div className="p-6 border-t border-white/20">
          <div className="flex items-center justify-between">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={prevCard}
              disabled={currentIndex === 0}
              className="flex items-center space-x-2 px-4 py-2 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </motion.button>

            <div className="flex items-center space-x-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={resetCard}
                className="flex items-center space-x-2 px-4 py-2 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset</span>
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={flipCard}
                className="px-6 py-2 bg-white text-gray-800 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
              >
                {isFlipped ? 'Show Question' : 'Show Answer'}
              </motion.button>
            </div>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={nextCard}
              disabled={currentIndex === flashcards.length - 1}
              className="flex items-center space-x-2 px-4 py-2 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </motion.button>
          </div>

          {/* Progress Bar */}
          <div className="mt-4">
            <div className="w-full bg-white/20 rounded-full h-2">
              <motion.div
                className="bg-white h-2 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${((currentIndex + 1) / flashcards.length) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>

          {/* Voice Commands Help */}
          {voiceSupported && (
            <div className="mt-4 p-3 bg-white/10 rounded-lg">
              <p className="text-sm text-center text-white/80">
                Voice Commands: "Next card", "Previous card", "Flip card", "Read card", "Reset"
              </p>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}
