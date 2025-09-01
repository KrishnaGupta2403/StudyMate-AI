'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { 
  BarChart3, 
  BookOpen, 
  FileText, 
  TrendingUp, 
  Calendar,
  Target,
  Award,
  Activity
} from 'lucide-react'

interface DashboardStats {
  totalFlashcards: number
  totalTests: number
  averageScore: number
  currentStreak: number
  weeklyProgress: number[]
  recentActivity: any[]
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState<DashboardStats>({
    totalFlashcards: 0,
    totalTests: 0,
    averageScore: 0,
    currentStreak: 0,
    weeklyProgress: [0, 0, 0, 0, 0, 0, 0],
    recentActivity: []
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      fetchDashboardData()
    }
  }, [user])

  const fetchDashboardData = async () => {
    try {
      // Fetch flashcards count
      const { count: flashcardsCount } = await supabase
        .from('flashcards')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user?.id)

      // Fetch tests count and average score
      const { data: tests, error: testsError } = await supabase
        .from('tests')
        .select('*')
        .eq('user_id', user?.id)

      const totalTests = tests?.length || 0
      const averageScore = tests?.length > 0 
        ? Math.round(tests.reduce((acc, test) => acc + test.score, 0) / tests.length)
        : 0

      // Mock weekly progress data (in real app, this would come from actual usage data)
      const weeklyProgress = [12, 19, 15, 25, 22, 30, 28]

      // Mock recent activity
      const recentActivity = [
        { type: 'flashcard', action: 'Created 5 new flashcards', time: '2 hours ago' },
        { type: 'test', action: 'Completed Mock Test - Score: 85%', time: '1 day ago' },
        { type: 'flashcard', action: 'Studied 20 flashcards', time: '2 days ago' },
        { type: 'test', action: 'Completed Mock Test - Score: 92%', time: '3 days ago' }
      ]

      setStats({
        totalFlashcards: flashcardsCount || 0,
        totalTests,
        averageScore,
        currentStreak: 7, // Mock streak
        weeklyProgress,
        recentActivity
      })
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const StatCard = ({ icon: Icon, title, value, subtitle, color }: any) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
          {subtitle && <p className="text-sm text-gray-600 mt-1">{subtitle}</p>}
        </div>
        <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </motion.div>
  )

  const ProgressBar = ({ value, max, label }: any) => (
    <div className="mb-4">
      <div className="flex justify-between text-sm text-gray-600 mb-1">
        <span>{label}</span>
        <span>{value}/{max}</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${(value / max) * 100}%` }}
          transition={{ duration: 1, delay: 0.5 }}
          className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full"
        />
      </div>
    </div>
  )

  if (loading) {
    return (
      <div className="container mx-auto px-6 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-6 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">Track your learning progress and performance</p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          icon={BookOpen}
          title="Total Flashcards"
          value={stats.totalFlashcards}
          subtitle="Created"
          color="bg-blue-500"
        />
        <StatCard
          icon={FileText}
          title="Mock Tests"
          value={stats.totalTests}
          subtitle="Completed"
          color="bg-purple-500"
        />
        <StatCard
          icon={TrendingUp}
          title="Average Score"
          value={`${stats.averageScore}%`}
          subtitle="Performance"
          color="bg-green-500"
        />
        <StatCard
          icon={Activity}
          title="Current Streak"
          value={stats.currentStreak}
          subtitle="Days"
          color="bg-orange-500"
        />
      </div>

      {/* Charts and Progress */}
      <div className="grid lg:grid-cols-2 gap-8 mb-8">
        {/* Weekly Progress Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-gray-900">Weekly Progress</h3>
            <Calendar className="w-5 h-5 text-gray-400" />
          </div>
          
          <div className="space-y-4">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => (
              <div key={day} className="flex items-center space-x-4">
                <span className="text-sm text-gray-600 w-8">{day}</span>
                <div className="flex-1 bg-gray-200 rounded-full h-3">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(stats.weeklyProgress[index] / 30) * 100}%` }}
                    transition={{ duration: 1, delay: index * 0.1 }}
                    className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full"
                  />
                </div>
                <span className="text-sm text-gray-600 w-8">{stats.weeklyProgress[index]}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Performance Metrics */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-gray-900">Performance Metrics</h3>
            <Target className="w-5 h-5 text-gray-400" />
          </div>
          
          <div className="space-y-6">
            <ProgressBar value={stats.totalFlashcards} max={100} label="Flashcards Created" />
            <ProgressBar value={stats.totalTests} max={20} label="Tests Completed" />
            <ProgressBar value={stats.averageScore} max={100} label="Average Score" />
            <ProgressBar value={stats.currentStreak} max={30} label="Learning Streak" />
          </div>
        </motion.div>
      </div>

      {/* Recent Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-lg border border-gray-100"
      >
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold text-gray-900">Recent Activity</h3>
            <Award className="w-5 h-5 text-gray-400" />
          </div>
        </div>
        
        <div className="p-6">
          <div className="space-y-4">
            {stats.recentActivity.map((activity, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center space-x-4 p-4 bg-gray-50 rounded-xl"
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  activity.type === 'flashcard' ? 'bg-blue-100' : 'bg-purple-100'
                }`}>
                  {activity.type === 'flashcard' ? (
                    <BookOpen className="w-5 h-5 text-blue-600" />
                  ) : (
                    <FileText className="w-5 h-5 text-purple-600" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-gray-900 font-medium">{activity.action}</p>
                  <p className="text-sm text-gray-500">{activity.time}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-8 grid md:grid-cols-2 gap-6"
      >
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-2xl text-left hover:shadow-lg transition-all"
        >
          <div className="flex items-center space-x-4">
            <BookOpen className="w-8 h-8" />
            <div>
              <h3 className="text-xl font-semibold">Create New Flashcards</h3>
              <p className="text-blue-100">Upload documents and generate Q&A pairs</p>
            </div>
          </div>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-6 rounded-2xl text-left hover:shadow-lg transition-all"
        >
          <div className="flex items-center space-x-4">
            <FileText className="w-8 h-8" />
            <div>
              <h3 className="text-xl font-semibold">Take Mock Test</h3>
              <p className="text-purple-100">Practice with difficulty-based quizzes</p>
            </div>
          </div>
        </motion.button>
      </motion.div>
    </div>
  )
}
