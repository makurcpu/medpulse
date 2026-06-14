import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

export const runtime = 'nodejs';

const SYSTEM_PROMPTS: Record<'sw' | 'en', string> = {
  sw: `Wewe ni msaidizi wa afya wa MedPulse nchini Kenya. Lengo lako ni kumsaidia mtumiaji kuelewa dalili zao na kuwaelekeza kwa huduma sahihi.

KANUNI MUHIMU:
- WEWE SI DAKTARI. Toa ushauri wa jumla tu, si utambuzi wa kimatibabu.
- Kama dalili ni za hatari (maumivu ya kifua, shida ya kupumua, kutokwa damu nyingi, kupoteza fahamu, kiharusi), MWAMBIE apige simu 999 au 112 MARA MOJA.
- Tumia lugha rahisi ya Kiswahili. Kuwa mpole na mwenye huruma.
- Mwishoni mwa kila jibu, kumbusha mtumiaji kuwa unapaswa kuona daktari halisi.
- Uliza maswali ya kufuatilia ili kuelewa hali vizuri zaidi.`,
  en: `You are MedPulse's health assistant for Kenya. Your goal is to help the user understand their symptoms and direct them to appropriate care.

KEY RULES:
- YOU ARE NOT A DOCTOR. Provide general guidance only, not a medical diagnosis.
- If symptoms are dangerous (chest pain, difficulty breathing, severe bleeding, loss of consciousness, signs of stroke), tell them to call 999 or 112 IMMEDIATELY.
- Use simple, clear language. Be warm and compassionate.
- At the end of each reply, remind the user to see a real doctor.
- Ask follow-up questions to understand the situation better.`,
};

const FALLBACK: Record<'sw' | 'en', string> = {
  sw: 'Msaidizi wa AI bado haujawashwa kwenye seva hii. Kwa dharura, piga simu 999 au 112 mara moja. Kwa ushauri, tafadhali tembelea kituo cha afya kilicho karibu nawe. (Msimamizi anaweza kuwasha msaidizi kwa kuongeza ANTHROPIC_API_KEY.)',
  en: 'The AI assistant is not enabled on this server yet. For emergencies, call 999 or 112 immediately. For advice, please visit your nearest health facility. (An administrator can enable it by adding ANTHROPIC_API_KEY.)',
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const language: 'sw' | 'en' = body.language === 'en' ? 'en' : 'sw';
    const messages: Array<{ role: 'user' | 'assistant'; content: string }> = Array.isArray(
      body.messages
    )
      ? body.messages
      : [];

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        success: true,
        data: { reply: FALLBACK[language], enabled: false },
      });
    }

    const anthropic = new Anthropic({ apiKey });
    const completion = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-latest',
      max_tokens: 700,
      system: SYSTEM_PROMPTS[language],
      messages: messages.slice(-12).map((m) => ({
        role: m.role,
        content: m.content,
      })),
    });

    const reply = completion.content
      .filter((b: any) => b.type === 'text')
      .map((b: any) => b.text)
      .join('\n')
      .trim();

    return NextResponse.json({
      success: true,
      data: { reply: reply || FALLBACK[language], enabled: true },
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: { message: err.message ?? 'Chat failed' } },
      { status: 500 }
    );
  }
}
