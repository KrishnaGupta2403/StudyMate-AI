'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { 
  User, 
  Mail, 
  Calendar, 
  Edit3, 
  Save, 
  X, 
  BookOpen, 
  FileText, 
  TrendingUp,
  Award,
  Clock,
  BarChart3
} from 'lucide-react'

interface UserProfile {
  id: string
  email: string
  created_at: string
  display_name?: string
  bio?: string
}

interface ProfileStats {
  totalFlashcards: number
  totalTests: number
  averageScore: number
  studyStreak: number
  totalStudyTime: number
}

export default function ProfilePage() {
  const { user } = useAuth()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [stats, setStats] = useState<ProfileStats>({
    totalFlashcards: 0,
    totalTests: 0,
    averageScore: 0,
    studyStreak: 0,
    totalStudyTime: 0
  })
  const [isEditing, setIsEditing] = useState(false)
  const [editForm, setEditForm] = useState({
    display_name: '',
    bio: ''
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (user) {
      fetchProfileData()
    }
  }, [user])

  const fetchProfileData = async () => {
    try {
      // Fetch user profile
      if (user) {
        setProfile({
          id: user.id,
          email: user.email || '',
          created_at: user.created_at,
          display_name: user.user_metadata?.display_name || '',
          bio: user.user_metadata?.bio || ''
        })

        setEditForm({
          display_name: user.user_metadata?.display_name || '',
          bio: user.user_metadata?.bio || ''
        })
      }

      // Fetch statistics
      const [flashcardsResult, testsResult] = await Promise.all([
        supabase
          .from('flashcards')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user?.id),
        supabase
          .from('tests')
          .select('*')
          .eq('user_id', user?.id)
      ])

      const totalFlashcards = flashcardsResult.count || 0
      const tests = testsResult.data || []
      const totalTests = tests.length
      const averageScore = tests.length > 0 
        ? Math.round(tests.reduce((acc, test) => acc + test.score, 0) / tests.length)
        : 0

      setStats({
        totalFlashcards,
        totalTests,
        averageScore,
        studyStreak: 7, // Mock data
        totalStudyTime: 45 // Mock data in hours
      })
    } catch (error) {
      console.error('Error fetching profile data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveProfile = async () => {
    setSaving(true)
    try {
      const { error } = await supabase.auth.updateUser({
        data: {
          display_name: editForm.display_name,
          bio: editForm.bio
        }
      })

      if (error) throw error

      // Update local profile
      setProfile(prev => prev ? {
        ...prev,
        display_name: editForm.display_name,
        bio: editForm.bio
      } : null)

      setIsEditing(false)
    } catch (error) {
      console.error('Error updating profile:', error)
    } finally {
      setSaving(false)
    }
  }

  const handleCancelEdit = () => {
    setEditForm({
      display_name: profile?.display_name || '',
      bio: profile?.bio || ''
    })
    setIsEditing(false)
  }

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
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Profile</h1>
        <p className="text-gray-600">Manage your account and view your learning statistics</p>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-1"
        >
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="text-center mb-6">
              <div className="w-24 h-24 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="w-12 h-12 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                {profile?.display_name || profile?.email?.split('@')[0] || 'Student'}
              </h2>
              <p className="text-gray-600">{profile?.email}</p>
            </div>

            {!isEditing ? (
              <div className="space-y-4">
                {profile?.bio && (
                  <div className="text-center">
                    <p className="text-gray-700 italic">"{profile.bio}"</p>
                  </div>
                )}
                
                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl">
                  <Calendar className="w-5 h-5 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Member Since</p>
                    <p className="font-medium text-gray-900">
                      {new Date(profile?.created_at || '').toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setIsEditing(true)}
                  className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors"
                >
                  <div className="flex items-center justify-center space-x-2">
                    <Edit3 className="w-4 h-4" />
                    <span>Edit Profile</span>
                  </div>
                </motion.button>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={editForm.display_name}
                    onChange={(e) => setEditForm(prev => ({ ...prev, display_name: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter your display name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Bio
                  </label>
                  <textarea
                    value={editForm.bio}
                    onChange={(e) => setEditForm(prev => ({ ...prev, bio: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    rows={3}
                    placeholder="Tell us about yourself..."
                  />
                </div>

                <div className="flex space-x-3">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleSaveProfile}
                    disabled={saving}
                    className="flex-1 bg-green-600 text-white py-3 rounded-xl font-semibold hover:bg-green-700 transition-colors disabled:opacity-50"
                  >
                    <div className="flex items-center justify-center space-x-2">
                      <Save className="w-4 h-4" />
                      <span>{saving ? 'Saving...' : 'Save'}</span>
                    </div>
                  </motion.button>
                  
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleCancelEdit}
                    className="flex-1 border border-gray-300 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center justify-center space-x-2">
                      <X className="w-4 h-4" />
                      <span>Cancel</span>
                    </div>
                  </motion.button>
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Statistics */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-2"
        >
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Learning Statistics</h3>
              <BarChart3 className="w-5 h-5 text-gray-400" />
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="text-center p-6 bg-blue-50 rounded-xl">
                <BookOpen className="w-8 h-8 text-blue-600 mx-auto mb-3" />
                <div className="text-2xl font-bold text-blue-600">{stats.totalFlashcards}</div>
                <div className="text-gray-600">Flashcards</div>
              </div>

              <div className="text-center p-6 bg-purple-50 rounded-xl">
                <FileText className="w-8 h-8 text-purple-600 mx-auto mb-3" />
                <div className="text-2xl font-bold text-purple-600">{stats.totalTests}</div>
                <div className="text-gray-600">Tests Taken</div>
              </div>

              <div className="text-center p-6 bg-green-50 rounded-xl">
                <TrendingUp className="w-8 h-8 text-green-600 mx-auto mb-3" />
                <div className="text-2xl font-bold text-green-600">{stats.averageScore}%</div>
                <div className="text-gray-600">Avg Score</div>
              </div>

              <div className="text-center p-6 bg-orange-50 rounded-xl">
                <Award className="w-8 h-8 text-orange-600 mx-auto mb-3" />
                <div className="text-2xl font-bold text-orange-600">{stats.studyStreak}</div>
                <div className="text-gray-600">Day Streak</div>
              </div>
            </div>

            {/* Progress Bars */}
            <div className="space-y-6">
              <div>
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>Flashcards Created</span>
                  <span>{stats.totalFlashcards}/100</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min((stats.totalFlashcards / 100) * 100, 100)}%` }}
                    transition={{ duration: 1, delay: 0.2 }}
                    className="bg-blue-500 h-2 rounded-full"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>Tests Completed</span>
                  <span>{stats.totalTests}/50</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min((stats.totalTests / 50) * 100, 100)}%` }}
                    transition={{ duration: 1, delay: 0.4 }}
                    className="bg-purple-500 h-2 rounded-full"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>Study Time</span>
                  <span>{stats.totalStudyTime}h/100h</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min((stats.totalStudyTime / 100) * 100, 100)}%` }}
                    transition={{ duration: 1, delay: 0.6 }}
                    className="bg-green-500 h-2 rounded-full"
                  />
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="mt-8">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h4>
              <div className="space-y-3">
                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl">
                  <BookOpen className="w-5 h-5 text-blue-600" />
                  <div className="flex-1">
                    <p className="text-gray-900 font-medium">Created 5 new flashcards</p>
                    <p className="text-sm text-gray-500">2 hours ago</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl">
                  <FileText className="w-5 h-5 text-purple-600" />
                  <div className="flex-1">
                    <p className="text-gray-900 font-medium">Completed Mock Test - Score: 85%</p>
                    <p className="text-sm text-gray-500">1 day ago</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl">
                  <Clock className="w-5 h-5 text-green-600" />
                  <div className="flex-1">
                    <p className="text-gray-900 font-medium">Studied for 2 hours</p>
                    <p className="text-sm text-gray-500">2 days ago</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
