import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Request a Game',
  description: 'Request a new game to be added to GG-Lounge. Suggest a title or upload a playable HTML game for review.',
  alternates: { canonical: '/request-game' },
  openGraph: {
    title: 'Request a Game | GG-Lounge',
    description: 'Suggest a game you want on GG-Lounge or upload a playable HTML game for review.',
    url: '/request-game',
    type: 'website',
  },
  robots: { index: true, follow: true },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
