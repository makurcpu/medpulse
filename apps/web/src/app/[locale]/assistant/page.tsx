'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { Button, Card, Input, LoadingSpinner } from '@medpulse/ui';
import { RequireAuth } from '@/lib/auth/RequireAuth';

interface ChatMsg {
  role: 'user' | 'assistant';
  content: string;
}

function AssistantInner({ locale }: { locale: string }) {
  const t = useTranslations();
  const lang = locale as 'sw' | 'en';

  const [messages, setMessages] = React.useState<ChatMsg[]>([]);
  const [input, setInput] = React.useState('');
  const [sending, setSending] = React.useState(false);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, sending]);

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;
    const next = [...messages, { role: 'user' as const, content: trimmed }];
    setMessages(next);
    setInput('');
    setSending(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next, language: lang }),
      });
      const json = await res.json();
      const reply = json?.data?.reply || t('errors.something_went_wrong');
      setMessages((prev) => [...prev, { role: 'assistant', content: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: t('errors.network_error') },
      ]);
    } finally {
      setSending(false);
    }
  };

  const symptomKeys = [
    'fever',
    'headache',
    'cough',
    'chest_pain',
    'difficulty_breathing',
    'abdominal_pain',
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <section className="bg-gradient-to-r from-green-600 to-cyan-600 text-white py-10">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold mb-2">🤖 {t('chat.title')}</h1>
          <p className="opacity-90">{t('assistant.subtitle')}</p>
        </div>
      </section>

      <div className="container mx-auto px-4 py-8 grid lg:grid-cols-3 gap-8">
        {/* Info column */}
        <aside className="lg:col-span-1 space-y-6">
          <Card padding="lg">
            <h2 className="font-bold text-gray-800 mb-2">{t('assistant.how_it_works')}</h2>
            <ul className="text-sm text-gray-600 space-y-2 list-disc list-inside">
              <li>{t('assistant.point_describe')}</li>
              <li>{t('assistant.point_guidance')}</li>
              <li>{t('assistant.point_urgency')}</li>
              <li>{t('assistant.point_facilities')}</li>
            </ul>
          </Card>

          <Card padding="lg" className="border-amber-200 bg-amber-50">
            <h2 className="font-bold text-amber-800 mb-2">⚠️ {t('assistant.safety_title')}</h2>
            <p className="text-sm text-amber-800">{t('chat.disclaimer')}</p>
            <p className="text-sm text-amber-900 font-semibold mt-2">{t('assistant.emergency_note')}</p>
          </Card>

          <Card padding="lg">
            <h2 className="font-bold text-gray-800 mb-3">{t('symptoms.title')}</h2>
            <div className="flex flex-wrap gap-2">
              {symptomKeys.map((s) => (
                <button
                  key={s}
                  onClick={() => send(`${t('assistant.i_have')} ${t(`symptoms.${s}`).toLowerCase()}`)}
                  disabled={sending}
                  className="px-3 py-1.5 rounded-full text-sm border border-gray-300 bg-white text-gray-700 hover:border-green-500 disabled:opacity-50"
                >
                  {t(`symptoms.${s}`)}
                </button>
              ))}
            </div>
          </Card>
        </aside>

        {/* Chat column */}
        <main className="lg:col-span-2">
          <Card padding="none" className="flex flex-col h-[70vh]">
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-center text-gray-400">
                  <div className="text-5xl mb-3">💬</div>
                  <p className="max-w-sm">{t('assistant.empty_state')}</p>
                </div>
              )}
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2 whitespace-pre-wrap ${
                      m.role === 'user'
                        ? 'bg-red-600 text-white rounded-br-sm'
                        : 'bg-gray-100 text-gray-800 rounded-bl-sm'
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              ))}
              {sending && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 rounded-2xl px-4 py-3">
                    <LoadingSpinner size="sm" />
                  </div>
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="border-t border-gray-200 p-3 flex gap-2"
            >
              <div className="flex-1">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={t('chat.placeholder')}
                  disabled={sending}
                />
              </div>
              <Button type="submit" variant="primary" loading={sending} disabled={!input.trim()}>
                {t('chat.send')}
              </Button>
            </form>
          </Card>
        </main>
      </div>
    </div>
  );
}

export default function AssistantPage({ params: { locale } }: { params: { locale: string } }) {
  return (
    <RequireAuth locale={locale}>
      <AssistantInner locale={locale} />
    </RequireAuth>
  );
}
