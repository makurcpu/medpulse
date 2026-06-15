'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { Button, Card, Input, LoadingSpinner } from '@medpulse/ui';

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
    <div className="min-h-screen bg-[#f6fbfc]">
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-emerald-700 via-brand-800 to-brand-950 py-14 text-white">
        <div className="absolute inset-0 -z-10 bg-hero-mesh" />
        <div className="absolute inset-0 -z-10 medical-cross-pattern opacity-30" />
        <div className="container mx-auto px-4">
          <span className="section-eyebrow border-white/25 bg-white/10 text-white">
            🤖 {lang === 'sw' ? 'Msaidizi wa AI' : 'AI Assistant'}
          </span>
          <h1 className="mt-4 font-heading text-3xl font-extrabold sm:text-4xl">{t('chat.title')}</h1>
          <p className="mt-2 max-w-2xl text-brand-50/85">{t('assistant.subtitle')}</p>
        </div>
      </section>

      <div className="container mx-auto grid gap-8 px-4 py-8 lg:grid-cols-3">
        {/* Info column */}
        <aside className="space-y-6 lg:col-span-1">
          <Card padding="lg" className="!rounded-2xl !border-brand-100 !shadow-soft">
            <h2 className="mb-3 font-heading font-bold text-ink">{t('assistant.how_it_works')}</h2>
            <ul className="space-y-3 text-sm text-ink/70">
              {[
                t('assistant.point_describe'),
                t('assistant.point_guidance'),
                t('assistant.point_urgency'),
                t('assistant.point_facilities'),
              ].map((point) => (
                <li key={point} className="flex items-start gap-2">
                  <span className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700">
                    ✓
                  </span>
                  {point}
                </li>
              ))}
            </ul>
          </Card>

          <Card padding="lg" className="!rounded-2xl !border-amber-200 !bg-amber-50">
            <h2 className="mb-2 font-heading font-bold text-amber-800">
              ⚠️ {t('assistant.safety_title')}
            </h2>
            <p className="text-sm text-amber-800">{t('chat.disclaimer')}</p>
            <p className="mt-2 text-sm font-semibold text-amber-900">{t('assistant.emergency_note')}</p>
          </Card>

          <Card padding="lg" className="!rounded-2xl !border-brand-100 !shadow-soft">
            <h2 className="mb-3 font-heading font-bold text-ink">{t('symptoms.title')}</h2>
            <div className="flex flex-wrap gap-2">
              {symptomKeys.map((s) => (
                <button
                  key={s}
                  onClick={() => send(`${t('assistant.i_have')} ${t(`symptoms.${s}`).toLowerCase()}`)}
                  disabled={sending}
                  className="rounded-full border border-brand-200 bg-white px-3 py-1.5 text-sm text-ink/70 transition hover:border-emerald-500 hover:text-emerald-700 disabled:opacity-50"
                >
                  {t(`symptoms.${s}`)}
                </button>
              ))}
            </div>
          </Card>
        </aside>

        {/* Chat column */}
        <main className="lg:col-span-2">
          <Card
            padding="none"
            className="flex h-[70vh] flex-col overflow-hidden !rounded-2xl !border-brand-100 !shadow-card"
          >
            <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-4">
              {messages.length === 0 && (
                <div className="flex h-full flex-col items-center justify-center text-center text-ink/40">
                  <div className="mb-4 flex h-20 w-20 animate-float items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-100 to-brand-100 text-4xl">
                    💬
                  </div>
                  <p className="max-w-sm text-ink/50">{t('assistant.empty_state')}</p>
                </div>
              )}
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {m.role === 'assistant' && (
                    <span className="mr-2 mt-1 flex h-8 w-8 flex-none items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-brand-600 text-sm text-white">
                      🤖
                    </span>
                  )}
                  <div
                    className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 shadow-soft ${
                      m.role === 'user'
                        ? 'rounded-br-sm bg-gradient-to-br from-brand-600 to-brand-700 text-white'
                        : 'rounded-bl-sm border border-brand-100 bg-white text-ink/80'
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              ))}
              {sending && (
                <div className="flex justify-start">
                  <div className="rounded-2xl border border-brand-100 bg-white px-4 py-3">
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
              className="flex gap-2 border-t border-brand-100 bg-white p-3"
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
  return <AssistantInner locale={locale} />;
}
