import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const GOOGLE_CLIENT_ID = Deno.env.get('GOOGLE_CLIENT_ID')
const AWS_ACCESS_KEY_ID = Deno.env.get('AWS_ACCESS_KEY_ID')
const AWS_SECRET_ACCESS_KEY = Deno.env.get('AWS_SECRET_ACCESS_KEY')
const AWS_REGION = Deno.env.get('AWS_REGION') || 'us-east-1'
const BEDROCK_MODEL_ID = Deno.env.get('BEATRICE_BEDROCK_MODEL_ID') || 'anthropic.claude-3-5-sonnet-20241022-v2:0'
const OPENROUTER_API_KEY = Deno.env.get('OPENROUTER_API_KEY')

interface Message {
  role: string
  content: string
}

interface ChatRequest {
  messages: Message[]
  max_tokens?: number
}

async function verifyGoogleToken(idToken: string): Promise<{ email: string; sub: string } | null> {
  try {
    // Verify Google ID token
    const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${idToken}`)
    const data = await response.json()
    
    if (data.aud !== GOOGLE_CLIENT_ID) {
      console.error('Invalid token audience')
      return null
    }
    
    if (data.exp && Date.now() >= data.exp * 1000) {
      console.error('Token expired')
      return null
    }
    
    return {
      email: data.email,
      sub: data.sub
    }
  } catch (error) {
    console.error('Token verification error:', error)
    return null
  }
}

async function callBedrockClaude(messages: Message[], maxTokens: number = 1024) {
  // AWS Bedrock API call (simplified)
  const endpoint = `https://bedrock-runtime.${AWS_REGION}.amazonaws.com/model/${BEDROCK_MODEL_ID}/invoke`
  
  const payload = {
    anthropic_version: 'bedrock-2023-05-31',
    max_tokens: maxTokens,
    messages: messages.filter(m => m.role !== 'system'),
    system: messages.find(m => m.role === 'system')?.content
  }
  
  // Note: Proper AWS signature required - use AWS SDK or implement signing
  // This is a simplified version
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${AWS_ACCESS_KEY_ID}` // Simplified
    },
    body: JSON.stringify(payload)
  })
  
  const data = await response.json()
  return data.content?.[0]?.text || 'No response'
}

async function callOpenRouter(messages: Message[], maxTokens: number = 1024) {
  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
      'HTTP-Referer': 'https://beatrice.inquiry.institute',
      'X-Title': 'BEATRICE Instructor Orchestrator'
    },
    body: JSON.stringify({
      model: 'anthropic/claude-3.5-sonnet',
      messages,
      max_tokens: maxTokens
    })
  })
  
  const data = await response.json()
  return data.choices?.[0]?.message?.content || 'No response'
}

serve(async (req) => {
  // CORS headers
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Google-ID-Token'
      }
    })
  }

  try {
    // Get Google ID token from header
    const idToken = req.headers.get('X-Google-ID-Token') || req.headers.get('Authorization')?.replace('Bearer ', '')
    
    if (!idToken) {
      return new Response(
        JSON.stringify({ error: 'No authentication token provided' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Verify token
    const user = await verifyGoogleToken(idToken)
    if (!user) {
      return new Response(
        JSON.stringify({ error: 'Invalid or expired token', code: 'TOKEN_INVALID' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Parse request body
    const { messages, max_tokens = 1024 }: ChatRequest = await req.json()

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Invalid messages format' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    console.log(`BEATRICE chat request from ${user.email}`)

    // Call AI service (prefer Bedrock, fallback to OpenRouter)
    let content: string
    let usage: any = {}

    try {
      if (AWS_ACCESS_KEY_ID && AWS_SECRET_ACCESS_KEY) {
        content = await callBedrockClaude(messages, max_tokens)
        // TODO: Extract usage from Bedrock response
      } else if (OPENROUTER_API_KEY) {
        content = await callOpenRouter(messages, max_tokens)
      } else {
        throw new Error('No AI service configured')
      }
    } catch (aiError) {
      console.error('AI service error:', aiError)
      return new Response(
        JSON.stringify({ error: 'AI service unavailable', details: aiError.message }),
        { status: 503, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Return response
    return new Response(
      JSON.stringify({
        content,
        usage,
        model: AWS_ACCESS_KEY_ID ? 'bedrock' : 'openrouter',
        user_email: user.email
      }),
      {
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        }
      }
    )

  } catch (error) {
    console.error('BEATRICE chat error:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error', details: error.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
})
