import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Link from 'next/link';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Agentic - AI Business Agent',
  description: 'AI customer support and sales agent for businesses',
  metadataBase: new URL('https://agentic-1d802741.vercel.app'),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className={`${inter.className} h-full bg-white text-gray-900`}>
        <header className="border-b">
          <nav className="mx-auto max-w-6xl flex items-center justify-between px-4 py-4">
            <Link href="/" className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-brand text-white font-bold">A</span>
              <span className="font-semibold">Agentic</span>
            </Link>
            <div className="flex items-center gap-4">
              <Link href="/#features" className="text-sm text-gray-600 hover:text-gray-900">Features</Link>
              <Link href="/#pricing" className="text-sm text-gray-600 hover:text-gray-900">Pricing</Link>
              <Link href="/dashboard" className="rounded-md bg-brand px-3 py-2 text-sm font-medium text-white hover:bg-brand-dark transition">Dashboard</Link>
            </div>
          </nav>
        </header>
        <main>{children}</main>
        <footer className="mt-24 border-t">
          <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-gray-500 flex justify-between">
            <p>? {new Date().getFullYear()} Agentic AI</p>
            <div className="flex gap-4">
              <Link href="https://vercel.com" target="_blank" className="hover:text-gray-900">Powered by Vercel</Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}

