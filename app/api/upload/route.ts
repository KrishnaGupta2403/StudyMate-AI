import { NextRequest, NextResponse } from 'next/server'

export async function GET() {
  try {
    const n8nWebhookUrl = process.env.N8N_WEBHOOK_URL
    if (!n8nWebhookUrl) {
      return NextResponse.json(
        { error: 'N8N_WEBHOOK_URL not configured' },
        { status: 500 }
      )
    }

    // Test the webhook with a simple GET request
    const response = await fetch(n8nWebhookUrl, {
      method: 'GET',
    })

    return NextResponse.json({
      status: response.status,
      statusText: response.statusText,
      webhookUrl: n8nWebhookUrl,
      accessible: response.ok
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to test webhook',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    // Check if environment variable is set
    const n8nWebhookUrl = process.env.N8N_WEBHOOK_URL
    if (!n8nWebhookUrl) {
      console.error('N8N_WEBHOOK_URL environment variable is not set')
      return NextResponse.json(
        { error: 'Webhook URL not configured' },
        { status: 500 }
      )
    }

    console.log('Uploading file to n8n webhook:', n8nWebhookUrl)
    console.log('File name:', file.name)
    console.log('File size:', file.size)
    console.log('File type:', file.type)

    // Send file to n8n webhook
    const uploadFormData = new FormData()
    uploadFormData.append('file', file)
    
    const response = await fetch(n8nWebhookUrl, {
      method: 'POST',
      body: uploadFormData,
    })

    console.log('n8n response status:', response.status)
    console.log('n8n response status text:', response.statusText)

    if (!response.ok) {
      const errorText = await response.text()
      console.error('n8n webhook error response:', errorText)
      throw new Error(`n8n webhook failed: ${response.status} ${response.statusText}`)
    }

    const result = await response.json()
    console.log('n8n webhook success response:', result)
    
    return NextResponse.json(result)
  } catch (error) {
    console.error('Error processing file:', error)
    return NextResponse.json(
      { 
        error: 'Failed to process file',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
