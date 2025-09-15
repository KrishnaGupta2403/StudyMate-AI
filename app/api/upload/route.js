import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const n8nWebhookUrl = process.env.N8N_WEBHOOK_URL
    if (!n8nWebhookUrl) {
      return NextResponse.json({ error: 'N8N_WEBHOOK_URL not configured' }, { status: 500 })
    }

    const response = await fetch(n8nWebhookUrl, { method: 'GET' })
    return NextResponse.json({ status: response.status, statusText: response.statusText, webhookUrl: n8nWebhookUrl, accessible: response.ok })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to test webhook', details: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 })
  }
}

export async function POST(request) {
  try {
    const formData = await request.formData()
    const file = formData.get('file')
    const userId = formData.get('userId')

    if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    if (!userId) return NextResponse.json({ error: 'User ID is required' }, { status: 400 })

    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    if (!uuidRegex.test(userId)) return NextResponse.json({ error: 'Invalid user ID format' }, { status: 400 })

    const n8nWebhookUrl = process.env.N8N_WEBHOOK_URL
    if (!n8nWebhookUrl) {
      console.error('N8N_WEBHOOK_URL environment variable is not set')
      return NextResponse.json({ error: 'Webhook URL not configured' }, { status: 500 })
    }

    const uploadFormData = new FormData()
    uploadFormData.append('file', file)
    uploadFormData.append('userId', userId)

    const response = await fetch(n8nWebhookUrl, { method: 'POST', body: uploadFormData })
    if (!response.ok) {
      const errorText = await response.text()
      console.error('n8n webhook error response:', errorText)
      throw new Error(`n8n webhook failed: ${response.status} ${response.statusText}`)
    }

    const responseText = await response.text()
    if (!responseText || responseText.trim() === '') {
      throw new Error('n8n webhook returned empty response')
    }

    let result
    try { result = JSON.parse(responseText) } catch (parseError) {
      console.error('Failed to parse JSON response:', parseError)
      throw new Error('Invalid JSON response from n8n webhook')
    }
    return NextResponse.json(result)
  } catch (error) {
    console.error('Error processing file:', error)
    return NextResponse.json({ error: 'Failed to process file', details: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 })
  }
}


