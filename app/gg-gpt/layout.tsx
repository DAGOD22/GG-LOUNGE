import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'GG-GPT — AI Game Assistant',
  description: "GG-GPT is GG-Lounge's AI assistant. Get game recommendations, tips, and help across 250+ free browser games.",
  alternates: { canonical: '/gg-gpt' },
  openGraph: {
    title: 'GG-GPT — AI Game Assistant | GG-Lounge',
    description: 'Ask GG-GPT for game recommendations, tips, and help across the GG-Lounge library.',
    url: '/gg-gpt',
    type: 'website',
  },
  robots: { index: true, follow: true },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
