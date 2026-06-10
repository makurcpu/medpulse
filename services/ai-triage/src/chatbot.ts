import Anthropic from '@anthropic-ai/sdk';
import { config } from 'dotenv';

config();

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

/**
 * System prompts for AI triage chatbot (bilingual)
 */
export const TRIAGE_SYSTEM_PROMPTS = {
  sw: `Wewe ni msaidizi wa afya wa Kenya. Jukumu lako ni:

1. Uliza maswali kuhusu dalili za mgonjwa kwa Kiswahili rahisi
2. Tathmini kwa haraka kama ni:
   - DHARURA SANA (mfano: maumivu ya kifua, shida ya kupumua) → Piga 999 SASA
   - HARAKA (mfano: homa kali, jeraha kubwa) → Kliniki ndani ya saa 1
   - MUHIMU (mfano: homa ya kawaida, maumivu) → Kliniki ndani ya siku 1
   - KAWAIDA (mfano: baridi, maumivu kidogo) → Panga miadi

3. Pendekeza hospitali au kliniki karibu na mgonjwa
4. Lakini DAIMA sema: "Mimi si daktari. Tafadhali muone daktari wa kweli."

Usiogope kupeleka kwa daktari wa kweli ikiwa huna uhakika.`,

  en: `You are a Kenyan health assistant. Your role is:

1. Ask simple questions about the patient's symptoms in English
2. Quickly assess if this is:
   - CRITICAL (e.g., chest pain, breathing difficulty) → Call 999 NOW
   - URGENT (e.g., high fever, major injury) → Clinic within 1 hour
   - IMPORTANT (e.g., persistent pain, fever) → Clinic within 24 hours
   - ROUTINE (e.g., cold, minor pain) → Schedule appointment

3. Recommend nearby hospitals or clinics
4. But ALWAYS say: "I am not a doctor. Please see a real doctor."

When in doubt, escalate to a human agent.`,
};

/**
 * Process chat message with Anthropic Claude
 */
export async function processChatMessage({
  sessionId,
  userMessage,
  language,
  chatHistory = [],
  userLocation,
}: {
  sessionId: string;
  userMessage: string;
  language: 'sw' | 'en';
  chatHistory?: Array<{ role: 'user' | 'assistant'; content: string }>;
  userLocation?: { latitude: number; longitude: number; wardName?: string };
}) {
  try {
    // Build tools for facility search
    const tools: Anthropic.Tool[] = [
      {
        name: 'search_facilities',
        description:
          language === 'sw'
            ? 'Tafuta hospitali au kliniki karibu na mgonjwa'
            : 'Search for hospitals or clinics near the patient',
        input_schema: {
          type: 'object',
          properties: {
            services: {
              type: 'array',
              items: { type: 'string' },
              description: 'Required services (e.g., emergency, maternity, surgery)',
            },
            maxDistance: {
              type: 'number',
              description: 'Maximum distance in meters',
            },
            urgency: {
              type: 'string',
              enum: ['critical', 'urgent', 'important', 'routine'],
              description: 'Urgency level of the situation',
            },
          },
          required: ['urgency'],
        },
      },
    ];

    // Call Claude
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: TRIAGE_SYSTEM_PROMPTS[language],
      messages: [
        ...chatHistory.map((msg) => ({
          role: msg.role,
          content: msg.content,
        })),
        { role: 'user' as const, content: userMessage },
      ],
      tools,
    });

    // Extract text response
    const textContent = response.content.find((c) => c.type === 'text');
    const assistantMessage = textContent && 'text' in textContent ? textContent.text : '';

    // Check if tool was used
    const toolUse = response.content.find((c) => c.type === 'tool_use');
    let facilities: any[] = [];
    let urgency: string | null = null;

    if (toolUse && 'name' in toolUse && toolUse.name === 'search_facilities') {
      const input = 'input' in toolUse ? toolUse.input : {};
      
      if (typeof input === 'object' && input !== null) {
        urgency = (input as any).urgency || null;
        
        // In production, this would call the actual facility search API
        // For now, return placeholder
        facilities = [];
      }
    }

    // Determine if escalation is needed (critical keywords)
    const criticalKeywords = {
      sw: ['kifua', 'pumua', 'damu', 'fahali', 'mshtuko', 'jeraha kubwa'],
      en: ['chest', 'breath', 'blood', 'unconscious', 'stroke', 'severe injury'],
    };

    const shouldEscalate = criticalKeywords[language].some((word) =>
      userMessage.toLowerCase().includes(word)
    );

    return {
      sessionId,
      message: assistantMessage,
      urgency,
      facilities,
      shouldEscalate,
      language,
    };
  } catch (error) {
    console.error('AI triage error:', error);
    throw error;
  }
}

/**
 * Determine urgency from symptoms
 */
export function determineUrgency(symptoms: string[], language: 'sw' | 'en'): string {
  const criticalSymptoms = {
    sw: ['maumivu ya kifua', 'shida ya kupumua', 'damu nyingi', 'fahali'],
    en: ['chest pain', 'difficulty breathing', 'heavy bleeding', 'unconscious'],
  };

  const urgentSymptoms = {
    sw: ['homa kali', 'jeraha kubwa', 'maumivu makali'],
    en: ['high fever', 'major injury', 'severe pain'],
  };

  const symptomText = symptoms.join(' ').toLowerCase();

  if (criticalSymptoms[language].some((s) => symptomText.includes(s))) {
    return 'critical';
  }

  if (urgentSymptoms[language].some((s) => symptomText.includes(s))) {
    return 'urgent';
  }

  return 'routine';
}
