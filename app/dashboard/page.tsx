/* eslint-disable react/no-unescaped-entities */
'use client';

import { useEffect, useMemo, useState } from 'react';
import { clsx } from 'clsx';

type BusinessProfile = {
  businessName: string;
  industry: string;
  tone: 'friendly' | 'professional' | 'playful';
  faqs: string;
  systemPrompt: string;
  contactEmail: string;
};

const defaultProfile: BusinessProfile = {
  businessName: 'Acme Co.',
  industry: 'E-commerce',
  tone: 'friendly',
  faqs: `Q: What are your shipping times?
A: We ship in 2-3 business days.

Q: What's your return policy?
A: 30-day hassle-free returns.`,
  systemPrompt: 'You are an AI support agent that helps customers succinctly and kindly.',
  contactEmail: 'support@example.com',
};

function loadProfile(): BusinessProfile {
  if (typeof window === 'undefined') return defaultProfile;
  try {
    const raw = window.localStorage.getItem('agentic_profile');
    return raw ? { ...defaultProfile, ...JSON.parse(raw) } : defaultProfile;
  } catch {
    return defaultProfile;
  }
}

function saveProfile(p: BusinessProfile) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem('agentic_profile', JSON.stringify(p));
}

export default function DashboardPage() {
  const [tab, setTab] = useState<'playground' | 'profile'>('playground');
  const [profile, setProfile] = useState<BusinessProfile>(defaultProfile);
  const [apiKey, setApiKey] = useState<string>('');
  const [provider, setProvider] = useState<'openai' | 'openrouter'>('openai');

  useEffect(() => {
    setProfile(loadProfile());
    setApiKey(window.localStorage.getItem('agentic_api_key') || '');
    setProvider((window.localStorage.getItem('agentic_provider') as any) || 'openai');
  }, []);

  useEffect(() => {
    saveProfile(profile);
  }, [profile]);

  useEffect(() => {
    window.localStorage.setItem('agentic_api_key', apiKey);
  }, [apiKey]);

  useEffect(() => {
    window.localStorage.setItem('agentic_provider', provider);
  }, [provider]);

  return (
    <div className="container py-10">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <div className="mt-6 flex gap-2">
        <button className={clsx('rounded-md px-3 py-2 text-sm border', tab === 'playground' && 'bg-gray-900 text-white')} onClick={() => setTab('playground')}>Playground</button>
        <button className={clsx('rounded-md px-3 py-2 text-sm border', tab === 'profile' && 'bg-gray-900 text-white')} onClick={() => setTab('profile')}>Business Profile</button>
      </div>

      <div className="mt-8">
        {tab === 'playground' ? (
          <Playground profile={profile} apiKey={apiKey} provider={provider} />
        ) : (
          <ProfileEditor value={profile} onChange={setProfile} apiKey={apiKey} setApiKey={setApiKey} provider={provider} setProvider={setProvider} />
        )}
      </div>
    </div>
  );
}

function Playground({ profile, apiKey, provider }: { profile: BusinessProfile; apiKey: string; provider: 'openai' | 'openrouter' }) {
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([
    { role: 'assistant', content: `Hi! I'm your ${profile.businessName} AI assistant. How can I help today?` }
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
          provider,
          apiKey: apiKey || undefined,
        }),
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || 'Request failed');
      }
      const data = await res.json();
      setMessages([...next, { role: 'assistant', content: data.reply }]);
    } catch (err: any) {
      setMessages([...next, { role: 'assistant', content: `Sorry, I ran into an error: ${err.message}` }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div className="rounded-lg border h-[520px] flex flex-col">
        <div className="flex-1 overflow-auto p-4 space-y-3">
          {messages.map((m, i) => (
            <div key={i} className={clsx('max-w-[85%] rounded-lg px-3 py-2 text-sm', m.role === 'assistant' ? 'bg-gray-100' : 'bg-brand text-white ml-auto')}>
              {m.content}
            </div>
          ))}
          {loading && <div className="text-xs text-gray-500">Thinking?</div>}
        </div>
        <form onSubmit={onSend} className="border-t p-3 flex gap-2">
          <input className="flex-1 rounded-md border px-3 py-2 text-sm" placeholder="Type a message?" value={input} onChange={(e) => setInput(e.target.value)} />
          <button type="submit" className="rounded-md bg-brand px-4 py-2 text-white text-sm hover:bg-brand-dark">Send</button>
        </form>
      </div>
      <div className="rounded-lg border p-4 space-y-4">
        <h3 className="font-semibold">Embed on your site</h3>
        <p className="text-sm text-gray-600">Drop this snippet to add your agent anywhere:</p>
        <pre className="rounded-md bg-gray-50 p-3 text-xs overflow-auto">{`<iframe src="https://agentic-1d802741.vercel.app/widget?brand=${encodeURIComponent(profile.businessName)}" style="width: 100%; height: 560px; border: 1px solid #e5e7eb; border-radius: 8px;"></iframe>`}</pre>
        <div className="text-sm text-gray-600">
          Tip: Add your OpenAI or OpenRouter API key in the Business Profile tab for best results.
        </div>
      </div>
    </div>
  );
}

function ProfileEditor({
  value, onChange, apiKey, setApiKey, provider, setProvider,
}: {
  value: BusinessProfile;
  onChange: (v: BusinessProfile) => void;
  apiKey: string;
  setApiKey: (v: string) => void;
  provider: 'openai' | 'openrouter';
  setProvider: (v: 'openai' | 'openrouter') => void;
}) {
  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div className="space-y-4">
        <Field label="Business name">
          <input className="w-full rounded-md border px-3 py-2 text-sm" value={value.businessName} onChange={(e) => onChange({ ...value, businessName: e.target.value })} />
        </Field>
        <Field label="Industry">
          <input className="w-full rounded-md border px-3 py-2 text-sm" value={value.industry} onChange={(e) => onChange({ ...value, industry: e.target.value })} />
        </Field>
        <Field label="Tone">
          <select className="w-full rounded-md border px-3 py-2 text-sm" value={value.tone} onChange={(e) => onChange({ ...value, tone: e.target.value as any })}>
            <option value="friendly">Friendly</option>
            <option value="professional">Professional</option>
            <option value="playful">Playful</option>
          </select>
        </Field>
        <Field label="Contact email">
          <input className="w-full rounded-md border px-3 py-2 text-sm" value={value.contactEmail} onChange={(e) => onChange({ ...value, contactEmail: e.target.value })} />
        </Field>
      </div>
      <div className="space-y-4">
        <Field label="System prompt">
          <textarea className="w-full rounded-md border px-3 py-2 text-sm h-24" value={value.systemPrompt} onChange={(e) => onChange({ ...value, systemPrompt: e.target.value })} />
        </Field>
        <Field label="FAQs (Q/A lines)">
          <textarea className="w-full rounded-md border px-3 py-2 text-sm h-40" value={value.faqs} onChange={(e) => onChange({ ...value, faqs: e.target.value })} />
        </Field>
        <Field label="LLM Provider">
          <select className="w-full rounded-md border px-3 py-2 text-sm" value={provider} onChange={(e) => setProvider(e.target.value as any)}>
            <option value="openai">OpenAI</option>
            <option value="openrouter">OpenRouter</option>
          </select>
        </Field>
        <Field label="API Key (stored locally)">
          <input className="w-full rounded-md border px-3 py-2 text-sm" placeholder="sk-..." value={apiKey} onChange={(e) => setApiKey(e.target.value)} />
          <p className="text-xs text-gray-500 mt-1">Not sent to our servers if using server-side keys. For client-provided key, it will be forwarded only to the chosen LLM API.</p>
        </Field>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="text-sm font-medium mb-1">{label}</div>
      {children}
    </label>
  );
}

