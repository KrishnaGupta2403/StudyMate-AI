import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  },
  realtime: {
    params: {
      eventsPerSecond: 10
    }
  }
})

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          created_at: string
        }
        Insert: {
          id?: string
          email: string
          created_at?: string
        }
        Update: {
          id?: string
          email?: string
          created_at?: string
        }
      }
      flashcards: {
        Row: {
          id: string
          user_id: string
          question: string
          answer: string
          theme_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          question: string
          answer: string
          theme_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          question?: string
          answer?: string
          theme_id?: string | null
          created_at?: string
        }
      }
      themes: {
        Row: {
          id: string
          name: string
          colors: any
          icon: string
          style: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          colors: any
          icon: string
          style: string
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          colors?: any
          icon?: string
          style?: string
          created_at?: string
        }
      }
      tests: {
        Row: {
          id: string
          user_id: string
          subject: string
          difficulty: string
          score: number
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          subject: string
          difficulty: string
          score: number
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          subject?: string
          difficulty?: string
          score?: number
          created_at?: string
        }
      }
    }
  }
}
