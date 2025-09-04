'use client'

import { useState, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/contexts/AuthContext'
import { useDropzone } from 'react-dropzone'
import { Upload, FileText, BookOpen, Mic, Volume2, VolumeX } from 'lucide-react'
import FlashcardViewer from '@/components/FlashcardViewer'

interface Flashcard {
  question: string
  answer: string
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2
    }
  }
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: [0.4, 0.0, 0.2, 1]
    }
  }
}

export default function FlashcardsPage() {
  const [uploading, setUploading] = useState(false)
  const [flashcards, setFlashcards] = useState<Flashcard[]>([])
  const [topic, setTopic] = useState('')
  const [showViewer, setShowViewer] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [voiceSupported, setVoiceSupported] = useState(false)
  
  const { user } = useAuth()

  useEffect(() => {
    // Check if speech synthesis is supported
    if ('speechSynthesis' in window) {
      setVoiceSupported(true)
    }
  }, [])

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return

    // Check if user is authenticated
    if (!user?.id) {
      setError('Please log in to upload files')
      return
    }

    const file = acceptedFiles[0]
    setUploading(true)
    setError('')
    setSuccess('')

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('userId', user?.id || '') // Add user ID to the form data

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        throw new Error('Failed to upload file')
      }

      const result = await response.json()
      
      if (result.flashcards) {
        setFlashcards(result.flashcards)
        setSuccess(`Successfully generated ${result.flashcards.length} flashcards!${result.message ? ` ${result.message}` : ''}`)
      } else {
        throw new Error('No flashcards generated')
      }
    } catch (error: any) {
      setError(error.message || 'Failed to process file')
    } finally {
      setUploading(false)
    }
  }, [voiceSupported])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt'],
    },
    maxFiles: 1,
  })

  const handleSaveFlashcards = async () => {
    if (!flashcards.length || !topic) {
      setError('Please provide a topic for your flashcards')
      return
    }

    try {
      const response = await fetch('/api/flashcards', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          flashcards,
          topic,
          userId: user?.id,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to save flashcards')
      }

      setSuccess('Flashcards saved successfully!')
      setFlashcards([])
      setTopic('')
    } catch (error: any) {
      setError(error.message || 'Failed to save flashcards')
    }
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

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="container mx-auto px-6 py-8"
    >
      {/* Header */}
      <motion.div
        variants={itemVariants}
        className="mb-8"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Flashcards</h1>
            <p className="text-gray-600">Upload documents and generate AI-powered flashcards with voice support</p>
          </div>
          {voiceSupported && (
            <motion.button
              whileHover={{ scale: 1.05, rotate: 5 }}
              whileTap={{ scale: 0.95 }}
              onClick={isSpeaking ? stopSpeaking : () => speakText('Welcome to the flashcards page. You can upload documents to generate flashcards.')}
              className={`p-3 rounded-xl transition-colors ${
                isSpeaking
                  ? 'bg-red-100 text-red-600'
                  : 'bg-blue-100 text-blue-600 hover:bg-blue-200'
              }`}
              title={isSpeaking ? 'Stop Speaking' : 'Voice Guide'}
            >
              {isSpeaking ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </motion.button>
          )}
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Upload Section */}
        <motion.div
          variants={itemVariants}
          className="bg-white rounded-2xl shadow-lg p-8"
        >
          <div className="text-center mb-8">
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.6 }}
            >
              <BookOpen className="w-12 h-12 text-blue-600 mx-auto mb-4" />
            </motion.div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Generate Flashcards</h2>
            <p className="text-gray-600">Upload a PDF or text file to create AI-powered flashcards</p>
          </div>

          <motion.div
            {...getRootProps()}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
              isDragActive
                ? 'border-blue-400 bg-blue-50 scale-105'
                : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50'
            }`}
          >
            <input {...getInputProps()} />
            <motion.div
              animate={isDragActive ? { y: [0, -5, 0] } : {}}
              transition={{ duration: 0.5, repeat: isDragActive ? Infinity : 0 }}
            >
              <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            </motion.div>
            {isDragActive ? (
              <p className="text-blue-600 font-medium">Drop the file here...</p>
            ) : (
              <div>
                <p className="text-gray-600 mb-2">
                  Drag & drop a file here, or click to select
                </p>
                <p className="text-sm text-gray-500">Supports PDF and TXT files</p>
              </div>
            )}
          </motion.div>

          {uploading && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-4 text-center"
            >
              <div className="inline-flex items-center space-x-2 text-blue-600">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="rounded-full h-4 w-4 border-b-2 border-blue-600"
                />
                <span>Processing your file...</span>
              </div>
            </motion.div>
          )}

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                className="mt-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl"
              >
                {error}
              </motion.div>
            )}

            {success && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                className="mt-4 bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-xl"
              >
                {success}
              </motion.div>
            )}
          </AnimatePresence>

          {flashcards.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 space-y-4"
            >
              <div>
                <label htmlFor="topic" className="block text-sm font-medium text-gray-700 mb-2">
                  Topic for Theme Generation
                </label>
                <input
                  id="topic"
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., Artificial Intelligence, Biology, History"
                />
              </div>

              <div className="flex space-x-4">
                <motion.button
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowViewer(true)}
                  className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors"
                >
                  Preview Flashcards
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSaveFlashcards}
                  className="flex-1 bg-purple-600 text-white py-3 rounded-xl font-semibold hover:bg-purple-700 transition-colors"
                >
                  Save to Library
                </motion.button>
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* Preview Section */}
        <motion.div
          variants={itemVariants}
          className="bg-white rounded-2xl shadow-lg p-8"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900">Generated Flashcards</h3>
            {voiceSupported && (
              <motion.button
                whileHover={{ scale: 1.05, rotate: 5 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => speakText(`You have ${flashcards.length} flashcards generated. Click on any card to hear it read aloud.`)}
                className="p-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
                title="Voice Guide"
              >
                <Mic className="w-4 h-4" />
              </motion.button>
            )}
          </div>
          
          {flashcards.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12"
            >
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              </motion.div>
              <p className="text-gray-500">No flashcards generated yet</p>
              <p className="text-sm text-gray-400">Upload a file to get started</p>
            </motion.div>
          ) : (
            <div className="space-y-4">
              {flashcards.slice(0, 3).map((card, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.02, y: -2 }}
                  className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => speakText(`Question: ${card.question}. Answer: ${card.answer}`)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="font-medium text-gray-900 mb-2">Q: {card.question}</div>
                      <div className="text-gray-600">A: {card.answer}</div>
                    </div>
                    {voiceSupported && (
                      <motion.button
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={(e) => {
                          e.stopPropagation()
                          speakText(`Question: ${card.question}. Answer: ${card.answer}`)
                        }}
                        className="ml-3 p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"
                        title="Read Aloud"
                      >
                        <Volume2 className="w-4 h-4" />
                      </motion.button>
                    )}
                  </div>
                </motion.div>
              ))}
              {flashcards.length > 3 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center text-gray-500"
                >
                  +{flashcards.length - 3} more flashcards
                </motion.div>
              )}
            </div>
          )}
        </motion.div>
      </div>

      {/* Flashcard Viewer Modal */}
      <AnimatePresence>
        {showViewer && (
          <FlashcardViewer
            flashcards={flashcards}
            topic={topic}
            onClose={() => setShowViewer(false)}
          />
        )}
      </AnimatePresence>
    </motion.div>
  )
}
