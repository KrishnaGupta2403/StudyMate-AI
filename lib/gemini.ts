import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

export interface ThemeResponse {
  theme: {
    name: string
    colors: {
      bg: string
      text: string
      primary: string
      secondary: string
    }
    icon: string
    style: string
  }
}

export async function generateTheme(topic: string): Promise<ThemeResponse> {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' })
    
    const prompt = `Generate a JSON theme for flashcards about ${topic}. 
    Return only valid JSON with this exact structure:
    {
      "theme": {
        "name": "Theme Name",
        "colors": {
          "bg": "#hexcolor",
          "text": "#hexcolor", 
          "primary": "#hexcolor",
          "secondary": "#hexcolor"
        },
        "icon": "emoji",
        "style": "modern|vintage|minimal|colorful"
      }
    }`

    const result = await model.generateContent(prompt)
    const response = await result.response
    const text = response.text()
    
    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      throw new Error('No valid JSON found in response')
    }
    
    const themeData = JSON.parse(jsonMatch[0]) as ThemeResponse
    return themeData
  } catch (error) {
    console.error('Error generating theme:', error)
    // Return default theme if generation fails
    return {
      theme: {
        name: "Default Blue",
        colors: {
          bg: "#0F172A",
          text: "#F1F5F9",
          primary: "#3B82F6",
          secondary: "#1E40AF"
        },
        icon: "📚",
        style: "modern"
      }
    }
  }
}
