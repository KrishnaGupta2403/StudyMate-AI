import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { generateTheme } from '@/lib/gemini'

export async function POST(request) {
  try {
    const { flashcards, topic, userId } = await request.json()

    if (!flashcards || !topic || !userId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const themeResponse = await generateTheme(topic)
    const theme = themeResponse.theme

    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
    if (!serviceRoleKey || !supabaseUrl) {
      throw new Error('Missing Supabase service role configuration')
    }
    const serverClient = createClient(supabaseUrl, serviceRoleKey)

    const { data: themeData, error: themeError } = await serverClient
      .from('themes')
      .insert({ name: theme.name, colors: theme.colors, icon: theme.icon, style: theme.style })
      .select()
      .single()

    if (themeError) throw new Error(`Failed to save theme: ${themeError.message}`)

    const flashcardInserts = flashcards.map((card) => ({
      userId: userId,
      question: card.question,
      answer: card.answer,
      theme_id: themeData.id,
    }))

    const { data: flashcardData, error: flashcardError } = await serverClient
      .from('flashcards')
      .insert(flashcardInserts)
      .select()

    if (flashcardError) throw new Error(`Failed to save flashcards: ${flashcardError.message}`)

    return NextResponse.json({ success: true, flashcards: flashcardData, theme: themeData })
  } catch (error) {
    const message = typeof error?.message === 'string' ? error.message : 'Failed to save flashcards'
    console.error('Error saving flashcards:', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}


