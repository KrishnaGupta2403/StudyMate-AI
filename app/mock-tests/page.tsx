'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { 
  FileText, 
  Clock, 
  CheckCircle, 
  XCircle, 
  ArrowLeft, 
  ArrowRight,
  Trophy,
  Target,
  BarChart3,
  Play,
  RotateCcw
} from 'lucide-react'

interface TestQuestion {
  id: string
  question: string
  answer: string
  userAnswer?: string
  isCorrect?: boolean
}

interface Test {
  id: string
  subject: string
  difficulty: string
  score: number
  created_at: string
}

export default function MockTestsPage() {
  const { user } = useAuth()
  const [subjects, setSubjects] = useState<string[]>([])
  const [selectedSubject, setSelectedSubject] = useState('')
  const [selectedDifficulty, setSelectedDifficulty] = useState('')
  const [questions, setQuestions] = useState<TestQuestion[]>([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [userAnswers, setUserAnswers] = useState<{ [key: string]: string }>({})
  const [testStarted, setTestStarted] = useState(false)
  const [testCompleted, setTestCompleted] = useState(false)
  const [score, setScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(0)
  const [testHistory, setTestHistory] = useState<Test[]>([])
  const [loading, setLoading] = useState(false)

  const difficulties = [
    { value: 'easy', label: 'Easy', color: 'bg-green-500', timeLimit: 30 },
    { value: 'medium', label: 'Medium', color: 'bg-yellow-500', timeLimit: 45 },
    { value: 'hard', label: 'Hard', color: 'bg-red-500', timeLimit: 60 }
  ]

  useEffect(() => {
    if (user) {
      fetchSubjects()
      fetchTestHistory()
    }
  }, [user])

  useEffect(() => {
    let timer: NodeJS.Timeout
    if (testStarted && !testCompleted && timeLeft > 0) {
      timer = setTimeout(() => {
        setTimeLeft(timeLeft - 1)
      }, 1000)
    } else if (timeLeft === 0 && testStarted) {
      finishTest()
    }
    return () => clearTimeout(timer)
  }, [timeLeft, testStarted, testCompleted])

  const fetchSubjects = async () => {
    try {
      const { data: flashcards } = await supabase
        .from('flashcards')
        .select('question')
        .eq('user_id', user?.id)

      if (flashcards) {
        // Extract subjects from questions (simplified - in real app, you'd have a subject field)
        const uniqueSubjects = ['Artificial Intelligence', 'Machine Learning', 'Biology', 'History', 'Mathematics']
        setSubjects(uniqueSubjects)
      }
    } catch (error) {
      console.error('Error fetching subjects:', error)
    }
  }

  const fetchTestHistory = async () => {
    try {
      const { data: tests } = await supabase
        .from('tests')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false })
        .limit(10)

      setTestHistory(tests || [])
    } catch (error) {
      console.error('Error fetching test history:', error)
    }
  }

  const startTest = async () => {
    if (!selectedSubject || !selectedDifficulty) return

    setLoading(true)
    try {
      // Fetch flashcards for the selected subject
      const { data: flashcards } = await supabase
        .from('flashcards')
        .select('*')
        .eq('user_id', user?.id)
        .limit(10) // Limit to 10 questions

      if (flashcards && flashcards.length > 0) {
        // Convert flashcards to test questions
        const testQuestions: TestQuestion[] = flashcards.map((card, index) => ({
          id: index.toString(),
          question: card.question,
          answer: card.answer
        }))

        setQuestions(testQuestions)
        setCurrentQuestionIndex(0)
        setUserAnswers({})
        setTestStarted(true)
        setTestCompleted(false)
        setScore(0)

        // Set time limit based on difficulty
        const difficulty = difficulties.find(d => d.value === selectedDifficulty)
        setTimeLeft(difficulty?.timeLimit || 30)
      }
    } catch (error) {
      console.error('Error starting test:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAnswerChange = (questionId: string, answer: string) => {
    setUserAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }))
  }

  const nextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
    }
  }

  const previousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1)
    }
  }

  const finishTest = async () => {
    let correctAnswers = 0
    const updatedQuestions = questions.map(question => {
      const userAnswer = userAnswers[question.id] || ''
      const isCorrect = userAnswer.toLowerCase().trim() === question.answer.toLowerCase().trim()
      if (isCorrect) correctAnswers++
      
      return {
        ...question,
        userAnswer,
        isCorrect
      }
    })

    const finalScore = Math.round((correctAnswers / questions.length) * 100)
    setScore(finalScore)
    setQuestions(updatedQuestions)
    setTestCompleted(true)
    setTestStarted(false)

    // Save test result to database
    try {
      await supabase
        .from('tests')
        .insert({
          user_id: user?.id,
          subject: selectedSubject,
          difficulty: selectedDifficulty,
          score: finalScore
        })

      // Refresh test history
      fetchTestHistory()
    } catch (error) {
      console.error('Error saving test result:', error)
    }
  }

  const resetTest = () => {
    setTestStarted(false)
    setTestCompleted(false)
    setCurrentQuestionIndex(0)
    setUserAnswers({})
    setScore(0)
    setTimeLeft(0)
    setQuestions([])
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const getDifficultyColor = (difficulty: string) => {
    const diff = difficulties.find(d => d.value === difficulty)
    return diff?.color || 'bg-gray-500'
  }

  return (
    <div className="container mx-auto px-6 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Mock Tests</h1>
        <p className="text-gray-600">Practice with difficulty-based quizzes from your flashcards</p>
      </motion.div>

      {!testStarted && !testCompleted && (
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Test Setup */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-2xl shadow-lg p-8"
          >
            <div className="text-center mb-8">
              <FileText className="w-12 h-12 text-purple-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Create New Test</h2>
              <p className="text-gray-600">Select subject and difficulty to start practicing</p>
            </div>

            <div className="space-y-6">
              {/* Subject Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Subject</label>
                <div className="grid grid-cols-2 gap-3">
                  {subjects.map((subject) => (
                    <motion.button
                      key={subject}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setSelectedSubject(subject)}
                      className={`p-3 rounded-xl border-2 transition-colors ${
                        selectedSubject === subject
                          ? 'border-purple-500 bg-purple-50 text-purple-700'
                          : 'border-gray-200 hover:border-purple-300'
                      }`}
                    >
                      {subject}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Difficulty Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Difficulty</label>
                <div className="grid grid-cols-3 gap-3">
                  {difficulties.map((difficulty) => (
                    <motion.button
                      key={difficulty.value}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setSelectedDifficulty(difficulty.value)}
                      className={`p-3 rounded-xl border-2 transition-colors ${
                        selectedDifficulty === difficulty.value
                          ? 'border-purple-500 bg-purple-50 text-purple-700'
                          : 'border-gray-200 hover:border-purple-300'
                      }`}
                    >
                      <div className="flex items-center space-x-2">
                        <div className={`w-3 h-3 rounded-full ${difficulty.color}`}></div>
                        <span>{difficulty.label}</span>
                      </div>
                      <div className="text-xs text-gray-500 mt-1">{difficulty.timeLimit}s per question</div>
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Start Test Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={startTest}
                disabled={!selectedSubject || !selectedDifficulty || loading}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-4 rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Loading...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center space-x-2">
                    <Play className="w-5 h-5" />
                    <span>Start Test</span>
                  </div>
                )}
              </motion.button>
            </div>
          </motion.div>

          {/* Test History */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-2xl shadow-lg p-8"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Recent Tests</h3>
              <Trophy className="w-5 h-5 text-gray-400" />
            </div>

            {testHistory.length === 0 ? (
              <div className="text-center py-12">
                <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No tests taken yet</p>
                <p className="text-sm text-gray-400">Complete your first test to see results here</p>
              </div>
            ) : (
              <div className="space-y-4">
                {testHistory.slice(0, 5).map((test, index) => (
                  <motion.div
                    key={test.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-xl"
                  >
                    <div>
                      <p className="font-medium text-gray-900">{test.subject}</p>
                      <p className="text-sm text-gray-500">
                        {test.difficulty} • {new Date(test.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className={`w-3 h-3 rounded-full ${getDifficultyColor(test.difficulty)}`}></div>
                      <span className="font-semibold text-gray-900">{test.score}%</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      )}

      {/* Test Interface */}
      <AnimatePresence>
        {testStarted && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white rounded-2xl shadow-lg p-8"
          >
            {/* Test Header */}
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{selectedSubject}</h2>
                <p className="text-gray-600">{selectedDifficulty} difficulty</p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">{currentQuestionIndex + 1}/{questions.length}</div>
                  <div className="text-sm text-gray-500">Question</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">{formatTime(timeLeft)}</div>
                  <div className="text-sm text-gray-500">Time Left</div>
                </div>
              </div>
            </div>

            {/* Question */}
            {questions[currentQuestionIndex] && (
              <div className="mb-8">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  Question {currentQuestionIndex + 1}
                </h3>
                <p className="text-lg text-gray-700 mb-6">{questions[currentQuestionIndex].question}</p>
                
                <textarea
                  value={userAnswers[questions[currentQuestionIndex].id] || ''}
                  onChange={(e) => handleAnswerChange(questions[currentQuestionIndex].id, e.target.value)}
                  placeholder="Type your answer here..."
                  className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                  rows={4}
                />
              </div>
            )}

            {/* Navigation */}
            <div className="flex justify-between">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={previousQuestion}
                disabled={currentQuestionIndex === 0}
                className="flex items-center space-x-2 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Previous</span>
              </motion.button>

              {currentQuestionIndex === questions.length - 1 ? (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={finishTest}
                  className="flex items-center space-x-2 px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>Finish Test</span>
                </motion.button>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={nextQuestion}
                  className="flex items-center space-x-2 px-6 py-3 bg-purple-600 text-white rounded-xl hover:bg-purple-700"
                >
                  <span>Next</span>
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Test Results */}
      <AnimatePresence>
        {testCompleted && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white rounded-2xl shadow-lg p-8"
          >
            <div className="text-center mb-8">
              <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Test Completed!</h2>
              <p className="text-gray-600">Here are your results</p>
            </div>

            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className="text-center p-6 bg-blue-50 rounded-xl">
                <div className="text-3xl font-bold text-blue-600">{score}%</div>
                <div className="text-gray-600">Score</div>
              </div>
              <div className="text-center p-6 bg-green-50 rounded-xl">
                <div className="text-3xl font-bold text-green-600">
                  {questions.filter(q => q.isCorrect).length}
                </div>
                <div className="text-gray-600">Correct</div>
              </div>
              <div className="text-center p-6 bg-red-50 rounded-xl">
                <div className="text-3xl font-bold text-red-600">
                  {questions.filter(q => !q.isCorrect).length}
                </div>
                <div className="text-gray-600">Incorrect</div>
              </div>
            </div>

            {/* Question Review */}
            <div className="space-y-4 mb-8">
              <h3 className="text-xl font-semibold text-gray-900">Question Review</h3>
              {questions.map((question, index) => (
                <motion.div
                  key={question.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`p-4 rounded-xl border-2 ${
                    question.isCorrect
                      ? 'border-green-200 bg-green-50'
                      : 'border-red-200 bg-red-50'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    {question.isCorrect ? (
                      <CheckCircle className="w-5 h-5 text-green-600 mt-1" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600 mt-1" />
                    )}
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 mb-2">Q{index + 1}: {question.question}</p>
                      <p className="text-sm text-gray-600 mb-1">
                        <span className="font-medium">Your Answer:</span> {question.userAnswer || 'No answer'}
                      </p>
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Correct Answer:</span> {question.answer}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={resetTest}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-4 rounded-xl font-semibold hover:shadow-lg transition-all"
            >
              <div className="flex items-center justify-center space-x-2">
                <RotateCcw className="w-5 h-5" />
                <span>Take Another Test</span>
              </div>
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
