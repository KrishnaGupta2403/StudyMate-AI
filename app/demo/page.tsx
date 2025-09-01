'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { Brain, ArrowRight, Play } from 'lucide-react'
import FlashcardViewer from '@/components/FlashcardViewer'

const demoFlashcards = [
  {
    question: "What is Artificial Intelligence?",
    answer: "AI is the simulation of human intelligence in machines that are programmed to think and learn like humans."
  },
  {
    question: "What is Machine Learning?",
    answer: "Machine Learning is a subset of AI that enables computers to learn and improve from experience without being explicitly programmed."
  },
  {
    question: "What is Deep Learning?",
    answer: "Deep Learning is a subset of Machine Learning that uses neural networks with multiple layers to model and understand complex patterns."
  },
  {
    question: "What is Natural Language Processing?",
    answer: "NLP is a branch of AI that helps computers understand, interpret, and manipulate human language."
  },
  {
    question: "What is Computer Vision?",
    answer: "Computer Vision is a field of AI that trains computers to interpret and understand visual information from the world."
  }
]

export default function DemoPage() {
  const [showViewer, setShowViewer] = useState(false)

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Navigation */}
      <nav className="flex justify-between items-center p-6">
        <Link href="/" className="flex items-center space-x-2">
          <Brain className="w-8 h-8 text-blue-600" />
          <span className="text-2xl font-bold text-gray-900">StudyMate</span>
        </Link>
        
        <Link href="/register">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Get Started
          </motion.button>
        </Link>
      </nav>

      <div className="container mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-5xl font-bold text-gray-900 mb-6"
          >
            See StudyMate in Action
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto"
          >
            Experience our AI-powered flashcard generator with beautiful animations and custom themes.
          </motion.p>

          <motion.button
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowViewer(true)}
            className="inline-flex items-center space-x-2 px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg text-lg font-semibold hover:shadow-lg transition-all"
          >
            <Play className="w-5 h-5" />
            <span>Try Demo Flashcards</span>
          </motion.button>
        </div>

        {/* Features Grid */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="grid md:grid-cols-3 gap-8 mb-16"
        >
          <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
              <Brain className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">AI-Generated Content</h3>
            <p className="text-gray-600">
              Upload any document and watch as AI automatically creates relevant Q&A pairs.
            </p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
              <Play className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Smooth Animations</h3>
            <p className="text-gray-600">
              Enjoy fluid flip animations and smooth transitions throughout the app.
            </p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
              <Brain className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Custom Themes</h3>
            <p className="text-gray-600">
              AI-generated themes that perfectly match your study content.
            </p>
          </div>
        </motion.div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="text-center"
        >
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Ready to Transform Your Study Experience?</h2>
          <p className="text-gray-600 mb-8">Join thousands of students who are already learning smarter with StudyMate.</p>
          
          <Link href="/register">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="inline-flex items-center space-x-2 px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg text-lg font-semibold hover:shadow-lg transition-all"
            >
              <span>Start Creating Flashcards</span>
              <ArrowRight className="w-5 h-5" />
            </motion.button>
          </Link>
        </motion.div>
      </div>

      {/* Flashcard Viewer Modal */}
      {showViewer && (
        <FlashcardViewer
          flashcards={demoFlashcards}
          topic="Artificial Intelligence"
          onClose={() => setShowViewer(false)}
        />
      )}
    </div>
  )
}
