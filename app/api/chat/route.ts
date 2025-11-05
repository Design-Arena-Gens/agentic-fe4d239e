import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

type Message = {
  role: 'user' | 'assistant' | 'system'
  content: string
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'dummy-key',
})

const anthropicApiKey = process.env.ANTHROPIC_API_KEY || 'dummy-key'

async function callClaude(messages: Message[], model: string, temperature: number, maxTokens: number) {
  const systemMessage = messages.find(m => m.role === 'system')
  const conversationMessages = messages.filter(m => m.role !== 'system')

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': anthropicApiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: model === 'claude-3-5-sonnet' ? 'claude-3-5-sonnet-20241022' : 'claude-3-opus-20240229',
      max_tokens: maxTokens,
      temperature,
      system: systemMessage?.content || 'You are a helpful, intelligent, and creative AI assistant.',
      messages: conversationMessages.map(m => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: m.content,
      })),
    }),
  })

  if (!response.ok) {
    throw new Error(`Claude API error: ${response.statusText}`)
  }

  const data = await response.json()
  return data.content[0].text
}

async function callOpenAI(messages: Message[], model: string, temperature: number, maxTokens: number) {
  const systemMessage: Message = {
    role: 'system',
    content: 'You are a helpful, intelligent, and creative AI assistant with expertise in various domains including coding, analysis, writing, and problem-solving.',
  }

  const completion = await openai.chat.completions.create({
    model: model === 'gpt-4o' ? 'gpt-4o' : 'gpt-4-turbo-preview',
    messages: [systemMessage, ...messages],
    temperature,
    max_tokens: maxTokens,
  })

  return completion.choices[0].message.content || 'No response generated'
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { messages, model, temperature = 0.7, maxTokens = 4000 } = body

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: 'Invalid messages format' }, { status: 400 })
    }

    let responseMessage: string

    if (model.startsWith('claude')) {
      responseMessage = await callClaude(messages, model, temperature, maxTokens)
    } else {
      responseMessage = await callOpenAI(messages, model, temperature, maxTokens)
    }

    return NextResponse.json({ message: responseMessage })
  } catch (error: any) {
    console.error('API Error:', error)
    return NextResponse.json(
      { error: error.message || 'An error occurred processing your request' },
      { status: 500 }
    )
  }
}
