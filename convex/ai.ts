'use node'

import { v } from 'convex/values'
import OpenAI from 'openai'
import { internal } from './_generated/api'
import { action } from './_generated/server'

const MAX_INPUT_LENGTH = 8000
const MAX_ITEMS = 50

const SYSTEM_PROMPT = `You extract shopping list items from pasted text, such as an iMessage or chat conversation.

Rules:
- Extract only concrete items someone should buy, get, or bring.
- One entry per item. Split enumerations like "milk, eggs and butter" into separate items.
- Keep quantities and short qualifiers with the item, e.g. "2 avocados" or "oat milk".
- Capitalize the first letter of each item.
- Ignore greetings, questions, timestamps, sender names, reactions, and other conversation noise.
- Do not include duplicates.
- Keep each item in the language it was written in.
- If the text contains no items, return an empty array.

Respond with JSON matching the schema: {"items": string[]}`

function parseItemsFromResponse(raw: string): string[] {
  // Some models wrap JSON in markdown code fences despite response_format
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```$/, '')

  const parsed: unknown = JSON.parse(cleaned)

  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    !Array.isArray((parsed as { items?: unknown }).items)
  ) {
    throw new Error('Model response did not match the expected shape.')
  }

  return (parsed as { items: unknown[] }).items
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, MAX_ITEMS)
}

export const addItemsFromText = action({
  args: {
    text: v.string(),
    listId: v.id('lists'),
    clerkId: v.string(),
  },
  handler: async (ctx, { text, listId, clerkId }): Promise<{ addedCount: number }> => {
    const apiKey = process.env.OPENROUTER_API_KEY

    if (!apiKey) {
      throw new Error('OPENROUTER_API_KEY is not set in the Convex deployment.')
    }

    const input = text.trim().slice(0, MAX_INPUT_LENGTH)

    if (!input) {
      throw new Error('No text provided.')
    }

    const openrouter = new OpenAI({
      baseURL: 'https://openrouter.ai/api/v1',
      apiKey,
      defaultHeaders: {
        'HTTP-Referer': 'https://listan.sixten.app',
        'X-Title': 'listan',
      },
    })

    const completion = await openrouter.chat.completions.create({
      model: process.env.OPENROUTER_MODEL ?? 'openai/gpt-4o-mini',
      temperature: 0,
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'shopping_list_items',
          strict: true,
          schema: {
            type: 'object',
            properties: {
              items: {
                type: 'array',
                items: { type: 'string' },
              },
            },
            required: ['items'],
            additionalProperties: false,
          },
        },
      },
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: input },
      ],
    })

    const raw = completion.choices[0]?.message?.content

    if (!raw) {
      throw new Error('The model returned an empty response.')
    }

    const items = parseItemsFromResponse(raw)

    if (items.length === 0) {
      return { addedCount: 0 }
    }

    const addedCount: number = await ctx.runMutation(internal.items.createItems, {
      contents: items,
      listId,
      clerkId,
    })

    return { addedCount }
  },
})
