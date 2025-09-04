'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { useRouter, usePathname } from 'next/navigation'
import { useState, useEffect } from 'react'
import { 
  Home, 
  BarChart3, 
  BookOpen, 
  FileText, 
  User, 
  LogOut, 
  Mic, 
  Volume2, 
  VolumeX 
} from 'lucide-react'

export default function Navbar() {
  const { user, signOut } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [voiceSupported, setVoiceSupported] = useState(false)

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      setVoiceSupported(true)
    }
  }, [])

  const startVoiceRecognition = () => {
    if (!voiceSupported) return

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    const recognition = new SpeechRecognition()
    
    recognition.continuous = false
    recognition.interimResults = false
    recognition.lang = 'en-US'
    
    recognition.onstart = () => {
      setIsListening(true)
      speakText('Listening for voice commands...')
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
    if (command.includes('home') || command.includes('go home')) {
      router.push('/')
    } else if (command.includes('dashboard')) {
      router.push('/dashboard')
    } else if (command.includes('flashcard')) {
      router.push('/flashcards')
    } else if (command.includes('test') || command.includes('mock')) {
      router.push('/mock-tests')
    } else if (command.includes('profile')) {
      router.push('/profile')
    } else if (command.includes('sign out') || command.includes('logout')) {
      signOut()
    }
  }

  const speakText = (text: string) => {
    if (!voiceSupported) return
    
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

  const navItems = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/dashboard', label: 'Dashboard', icon: BarChart3 },
    { href: '/flashcards', label: 'Flashcards', icon: BookOpen },
    { href: '/mock-tests', label: 'Mock Tests', icon: FileText },
    { href: '/profile', label: 'Profile', icon: User },
  ]

  return (
    <motion.nav
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="sticky top-0 z-50 bg-amber-50/95 backdrop-blur-md border-b border-amber-200 shadow-sm"
    >
      <div className="container mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex items-center space-x-2"
          >
            <Link href="/" className="text-2xl font-bold text-amber-700">
              StudyMate
            </Link>
          </motion.div>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              
              return (
                <motion.div
                  key={item.href}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Link
                    href={item.href}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-medium transition-all duration-200 ${
                      isActive
                        ? 'bg-amber-200 text-amber-800 shadow-md'
                        : 'text-amber-700 hover:bg-amber-100'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                    {isActive && (
                      <motion.div
                        layoutId="activeTab"
                        className="absolute inset-0 bg-amber-200 rounded-xl -z-10"
                        initial={false}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                      />
                    )}
                  </Link>
                </motion.div>
              )
            })}
          </div>

          {/* Right Side */}
          <div className="flex items-center space-x-4">
            {/* Voice Assistant */}
            {voiceSupported && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={isListening ? undefined : startVoiceRecognition}
                className={`p-2 rounded-xl transition-colors ${
                  isListening
                    ? 'bg-red-100 text-red-600 animate-pulse'
                    : 'bg-amber-100 text-amber-700'
                }`}
                title={isListening ? 'Listening...' : 'Voice Commands'}
              >
                <Mic className="w-5 h-5" />
              </motion.button>
            )}

            {/* Voice Feedback */}
            {voiceSupported && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={isSpeaking ? stopSpeaking : () => speakText('Voice assistant is ready. Say "Go to Home" or "Open Flashcards" to navigate.')}
                className={`p-2 rounded-xl transition-colors ${
                  isSpeaking
                    ? 'bg-red-100 text-red-600'
                    : 'bg-amber-100 text-amber-700'
                }`}
                title={isSpeaking ? 'Stop Speaking' : 'Voice Guide'}
              >
                {isSpeaking ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </motion.button>
            )}

            {/* User Info */}
            {user ? (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center space-x-3"
              >
                <div className="text-right">
                  <div className="text-sm font-medium text-amber-800">
                    {user.email?.split('@')[0] || 'User'}
                  </div>
                  <div className="text-xs text-amber-600">Signed in</div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={signOut}
                  className="p-2 bg-red-100 text-red-600 rounded-xl hover:bg-red-200 transition-colors"
                  title="Sign Out"
                >
                  <LogOut className="w-5 h-5" />
                </motion.button>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center space-x-3"
              >
                <Link href="/login">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-4 py-2 text-amber-700 transition-colors"
                  >
                    Sign In
                  </motion.button>
                </Link>
                <Link href="/register">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-4 py-2 bg-amber-200 text-amber-800 rounded-xl hover:shadow-md transition-all"
                  >
                    Sign Up
                  </motion.button>
                </Link>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Menu (simplified) */}
      <div className="md:hidden">
        <div className="px-6 py-2 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm ${
                  isActive
                    ? 'bg-amber-200 text-amber-800'
                    : 'text-amber-700'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </div>
      </div>
    </motion.nav>
  )
}
