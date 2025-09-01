import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { generateTheme } from '@/lib/gemini'

export async function POST(request: NextRequest) {
  try {
    const { flashcards, topic, userId } = await request.json()

    if (!flashcards || !topic || !userId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Generate theme using Gemini
    const themeResponse = await generateTheme(topic)
    const theme = themeResponse.theme

    // Save theme to Supabase
    const { data: themeData, error: themeError } = await supabase
      .from('themes')
      .insert({
        name: theme.name,
        colors: theme.colors,
        icon: theme.icon,
        style: theme.style,
      })
      .select()
      .single()

    if (themeError) {
      throw new Error(`Failed to save theme: ${themeError.message}`)
    }

    // Save flashcards to Supabase
    const flashcardInserts = flashcards.map((card: any) => ({
      user_id: userId,
      question: card.question,
      answer: card.answer,
      theme_id: themeData.id,
    }))

    const { data: flashcardData, error: flashcardError } = await supabase
      .from('flashcards')
      .insert(flashcardInserts)
      .select()

    if (flashcardError) {
      throw new Error(`Failed to save flashcards: ${flashcardError.message}`)
    }

    return NextResponse.json({
      success: true,
      flashcards: flashcardData,
      theme: themeData,
    })
  } catch (error) {
    console.error('Error saving flashcards:', error)
    return NextResponse.json(
      { error: 'Failed to save flashcards' },
      { status: 500 }
    )
  }
}
