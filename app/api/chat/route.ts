export const runtime = 'edge';

type Message = { role: 'user' | 'assistant'; content: string };

function mockReply(messages: Message[], system: string) {
  const last = messages.filter(m => m.role === 'user').slice(-1)[0];
  const business = /Business name:\s*(.*)/i.exec(system)?.[1]?.trim() || 'your business';
  const tone = /Tone:\s*(.*)/i.exec(system)?.[1]?.trim() || 'friendly';
  const contact = /Contact email:\s*(.*)/i.exec(system)?.[1]?.trim() || 'support@example.com';
  const faqs = system.split('FAQs:')[1]?.trim() || '';
  const maybeFaq = faqs.split('\n').find(line => line.toLowerCase().includes((last?.content || '').toLowerCase().split(' ')[0] || ''));
  const preface = tone === 'professional' ? 'Certainly.' : tone === 'playful' ? 'You got it!' : 'Sure thing!';
  const base = last?.content
    ? `${preface} Here?s an answer tailored for ${business}: ${last.content}`
    : `${preface} How can I help with ${business}?`;
  const fallback = maybeFaq ? `\n\nFrom our FAQs: ${maybeFaq}` : '';
  const footer = `\n\nIf you need more help, reach us at ${contact}.`;
  return `${base}${fallback}${footer}`;
}

async function callOpenAI(apiKey: string, messages: Message[], system: string) {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: system },
        ...messages,
      ],
      temperature: 0.3,
    }),
  });
  if (!res.ok) {
    throw new Error(`OpenAI error: ${res.status} ${await res.text()}`);
  }
  const data = await res.json();
  const content = data.choices?.[0]?.message?.content || '';
  return content;
}

async function callOpenRouter(apiKey: string, messages: Message[], system: string) {
  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'openai/gpt-4o-mini',
      messages: [
        { role: 'system', content: system },
        ...messages,
      ],
      temperature: 0.3,
    }),
  });
  if (!res.ok) {
    throw new Error(`OpenRouter error: ${res.status} ${await res.text()}`);
  }
  const data = await res.json();
  const content = data.choices?.[0]?.message?.content || '';
  return content;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const messages: Message[] = body?.messages || [];
    const system: string = body?.system || 'You are a helpful business assistant.';
    const provider: 'openai' | 'openrouter' = body?.provider || 'openai';
    const clientKey: string | undefined = body?.apiKey;

    const envOpenAI = (process.env.OPENAI_API_KEY || '').trim();
    const envOpenRouter = (process.env.OPENROUTER_API_KEY || '').trim();

    let reply: string | null = null;

    // Priority: server-side key if available; else client-provided; else mock
    if (provider === 'openai' && (envOpenAI || clientKey)) {
      reply = await callOpenAI(envOpenAI || clientKey!, messages, system);
    } else if (provider === 'openrouter' && (envOpenRouter || clientKey)) {
      reply = await callOpenRouter(envOpenRouter || clientKey!, messages, system);
    } else {
      reply = mockReply(messages, system);
    }

    return new Response(JSON.stringify({ reply }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (err: any) {
    return new Response(err.message || 'Unexpected error', { status: 500 });
  }
}

