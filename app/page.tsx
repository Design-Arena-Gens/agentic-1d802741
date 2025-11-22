import Link from 'next/link';

export default function HomePage() {
  return (
    <>
      <section className="container py-16">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div>
            <h1 className="text-4xl md:text-5xl font-semibold tracking-tight">
              Sell an AI Agent to businesses in minutes
            </h1>
            <p className="mt-4 text-gray-600">
              Agentic is a configurable AI customer support and sales agent. Add your business details and FAQs, and start handling inbound questions 24/7.
            </p>
            <div className="mt-6 flex gap-3">
              <Link href="/dashboard" className="rounded-md bg-brand px-5 py-3 text-white font-medium hover:bg-brand-dark transition">
                Start free trial
              </Link>
              <a href="#features" className="rounded-md border px-5 py-3 text-gray-700 font-medium hover:bg-gray-50 transition">
                See features
              </a>
            </div>
            <p className="mt-3 text-xs text-gray-500">No credit card required</p>
          </div>
          <div className="rounded-lg border shadow-sm p-4">
            <div className="h-80 bg-gradient-to-br from-blue-50 to-white rounded-md flex items-center justify-center">
              <div className="text-center">
                <div className="mx-auto mb-3 h-12 w-12 rounded-md bg-brand text-white flex items-center justify-center font-bold text-lg">A</div>
                <p className="text-gray-600">Your AI agent working for you</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="container py-16">
        <h2 className="text-2xl font-semibold">Features</h2>
        <div className="mt-6 grid md:grid-cols-3 gap-6">
          <Feature title="Business-aware responses" body="Tune tone, industry, and FAQs so answers match your brand." />
          <Feature title="Email capture and handoff" body="Collect emails and escalate to humans when needed." />
          <Feature title="Easy embed" body="Drop-in widget to add your agent to any website." />
        </div>
      </section>

      <section id="pricing" className="container py-16">
        <h2 className="text-2xl font-semibold">Pricing</h2>
        <div className="mt-6 grid md:grid-cols-3 gap-6">
          <PricingCard tier="Starter" price="$0" items={['100 messages/mo', 'Email capture', '1 brand profile']} cta="Get started" />
          <PricingCard tier="Pro" price="$49" items={['5,000 messages/mo', 'Custom system prompt', 'Priority routing']} cta="Start trial" highlight />
          <PricingCard tier="Scale" price="Contact" items={['Unlimited', 'SLA + SSO', 'Dedicated support']} cta="Contact sales" />
        </div>
      </section>
    </>
  );
}

function Feature({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-lg border p-5">
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-2 text-sm text-gray-600">{body}</p>
    </div>
  );
}

function PricingCard({
  tier, price, items, cta, highlight,
}: { tier: string; price: string; items: string[]; cta: string; highlight?: boolean }) {
  return (
    <div className={`rounded-lg border p-6 ${highlight ? 'border-brand shadow-md' : ''}`}>
      <h3 className="text-lg font-semibold">{tier}</h3>
      <p className="mt-1 text-3xl font-bold">{price}</p>
      <ul className="mt-4 space-y-2 text-sm text-gray-600">
        {items.map((i) => (<li key={i}>? {i}</li>))}
      </ul>
      <Link href="/dashboard" className={`mt-6 inline-block rounded-md px-4 py-2 text-sm font-medium ${highlight ? 'bg-brand text-white hover:bg-brand-dark' : 'border hover:bg-gray-50'}`}>
        {cta}
      </Link>
    </div>
  );
}

