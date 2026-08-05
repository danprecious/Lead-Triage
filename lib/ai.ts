// src/lib/ai.ts
import { GoogleGenAI, Type } from '@google/genai';
import OpenAI from 'openai';
import { CleanedLead, AIEvaluation } from '../types/lead';

const geminiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const openRouterClient = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY,
});

const AI_PROVIDER = process.env.AI_PROVIDER || 'gemini';

async function withRetry<T>(fn: () => Promise<T>, retries = 3, delayMs = 1000): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    if (retries === 0 || (error.status !== 429 && error.status !== 503)) {
      throw error;
    }
    console.warn(`Rate limited (429). Retrying in ${delayMs}ms...`);
    await new Promise(resolve => setTimeout(resolve, delayMs));
    return withRetry(fn, retries - 1, delayMs * 2);
  }
}

/**
 * Safe parser for Bulk JSON arrays
 */
function parseBulkLLMResponse(content: string, originalLeads: CleanedLead[]): Record<string, AIEvaluation> {
  const map: Record<string, AIEvaluation> = {};
  
  try {
    const sanitized = content.replace(/```json/gi, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(sanitized);
    
    // Map the array of results back to a dictionary using the Lead ID
    if (parsed.results && Array.isArray(parsed.results)) {
      parsed.results.forEach((res: any) => {
        if (res.id) {
          map[res.id] = {
            normalized_title_tier: res.normalized_title_tier,
            intent_score: res.intent_score,
            is_spam: res.is_spam,
            reasoning: res.reasoning
          };
        }
      });
    }
  } catch (error) {
    console.error("Bulk LLM JSON Parsing Error. Raw content:", content);
  }

  // Graceful Fallback: Ensure every single lead gets a valid evaluation object, 
  // even if the AI missed one or the JSON crashed.
  originalLeads.forEach(lead => {
    if (!map[lead.id]) {
      map[lead.id] = {
        normalized_title_tier: 3,
        intent_score: 1,
        is_spam: false,
        reasoning: "System Error: AI failed to evaluate this lead in the bulk batch. Defaulted to Disqualify."
      };
    }
  });

  return map;
}

/**
 * NEW: Evaluates an entire array of leads in a SINGLE API call.
 */
export async function evaluateLeadsBatch(leads: CleanedLead[]): Promise<Record<string, AIEvaluation>> {
  // We only send the fields the AI actually needs to save tokens
  const minimalData = leads.map(l => ({
    id: l.id,
    title: l.title || 'None',
    notes: l.notes,
    source: l.source || 'Unknown'
  }));

  const prompt = `
    Analyze this batch of ${leads.length} inbound B2B leads.
    For each lead, evaluate:
    1. normalized_title_tier: 1 (Decision Maker), 2 (Influencer/Manager), 3 (No Power/Student).
    2. intent_score: 1-10 based on urgency and explicit need in notes.
    3. is_spam: true if notes contain explicit spam, abuse, or irrelevant promotions.
    4. reasoning: 1 concise sentence explaining the score.
    
    Here is the data:
    ${JSON.stringify(minimalData, null, 2)}
    
    Return a JSON object with a single "results" array. Each item in the array MUST contain the "id" of the lead and the 4 evaluation fields.
  `;

  return withRetry(async () => {
    const content = AI_PROVIDER === 'gemini' 
      ? await callGeminiBulk(prompt) 
      : await callOpenRouterBulk(prompt);
      
    return parseBulkLLMResponse(content, leads);
  });
}

// ---------------------------------------------------------------------------
// Provider Implementations (Updated for Bulk Schema)
// ---------------------------------------------------------------------------

async function callGeminiBulk(prompt: string): Promise<string> {
  const response = await geminiClient.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          results: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                normalized_title_tier: { type: Type.INTEGER, description: '1, 2, or 3' },
                intent_score: { type: Type.INTEGER, description: 'Score 1 to 10' },
                is_spam: { type: Type.BOOLEAN },
                reasoning: { type: Type.STRING },
              },
              required: ['id', 'normalized_title_tier', 'intent_score', 'is_spam', 'reasoning']
            }
          }
        },
        required: ['results']
      },
    },
  });

  const text = response.text;
  if (!text) throw new Error("Empty response from Gemini");
  return text;
}

async function callOpenRouterBulk(prompt: string): Promise<string> {
  const response = await openRouterClient.chat.completions.create({
    model: 'meta-llama/llama-3.1-8b-instruct', 
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' }, 
  });

  const content = response.choices[0]?.message?.content;
  if (!content) throw new Error("Empty response from OpenRouter");
  return content;
}