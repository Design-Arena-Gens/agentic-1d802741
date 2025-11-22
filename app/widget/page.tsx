/* eslint-disable react/no-unescaped-entities */
'use client';

import { useEffect, useMemo, useState } from 'react';

export default function WidgetPage() {
  const params = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
  const brand = params.get('brand') || 'Your Brand';

  const [profile, setProfile] = useState({
    businessName: brand,
    industry: 'General',
    tone: 'friendly',
    faqs: '',
    systemPrompt: 'You are a helpful business assistant.',
    contactEmail: 'support@example.com',
  });

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem('agentic_profile');
      if (raw) {
        const p = JSON.parse(raw);
        setProfile((cur) => ({ ...cur, ...p }));
      }
    } catch {}
  }, []);

  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([
    { role: 'assistant', content: `Hi! I'm the ${profile.businessName} AI assistant. How can I help?` }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const system = useMemo(() => {
    return `${profile.systemPrompt}
Business name: ${profile.businessName}
Industry: ${profile.industry}
Tone: ${profile.tone}
Contact email: ${profile.contactEmail}
FAQs:\n${profile.faqs}`;
  }, [profile]);

  async function onSend(e?: React.FormEvent) {
    e?.preventDefault();
    if (!input.trim()) return;
    const next = [...messages, { role: 'user' as const, content: input }];
    setMessages(next);
    setInput('');
    setLoading(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: next,
          system,
          provider: 'openai',
        }),
      });
      const data = await res.json();
      setMessages([...next, { role: 'assistant', content: data.reply }]);
    } catch (err: any) {
      setMessages([...next, { role: 'assistant', content: `Error: ${err.message}` }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[560px] bg-white">
      <div className="h-12 border-b flex items-center px-3 justify-between">
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 rounded bg-brand text-white flex items-center justify-center text-xs font-bold">A</div>
          <div className="text-sm font-medium">{profile.businessName} Assistant</div>
        </div>
        <div className="text-xs text-gray-500">Agentic</div>
      </div>
      <div className="h-[500px] flex flex-col">
        <div className="flex-1 overflow-auto p-3 space-y-2">
          {messages.map((m, i) => (
            <div key={i} className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${m.role === 'assistant' ? 'bg-gray-100' : 'bg-brand text-white ml-auto'}`}>
              {m.content}
            </div>
          ))}
          {loading && <div className="text-xs text-gray-500">Thinking?</div>}
        </div>
        <form onSubmit={onSend} className="border-t p-2 flex gap-2">
          <input className="flex-1 rounded-md border px-3 py-2 text-sm" placeholder="Ask a question?" value={input} onChange={(e) => setInput(e.target.value)} />
          <button type="submit" className="rounded-md bg-brand px-3 py-2 text-white text-sm">Send</button>
        </form>
      </div>
    </div>
  );
}

