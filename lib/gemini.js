import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)

export async function generateTheme(topic) {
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

    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      throw new Error('No valid JSON found in response')
    }

    const themeData = JSON.parse(jsonMatch[0])
    return themeData
  } catch (error) {
    console.error('Error generating theme:', error)
    return {
      theme: {
        name: 'Default Blue',
        colors: {
          bg: '#0F172A',
          text: '#F1F5F9',
          primary: '#3B82F6',
          secondary: '#1E40AF'
        },
        icon: '📚',
        style: 'modern'
      }
    }
  }
}


