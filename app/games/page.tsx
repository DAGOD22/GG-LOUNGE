import type { Metadata } from 'next'
import Link from 'next/link'
import { games } from '@/lib/games'
import { genreSlug } from '@/lib/genres'
import { canonicalOrigin } from '@/lib/site-domains'

export const metadata: Metadata = {
  title: 'All Games — Play 250+ Free Browser Games',
  description: 'Browse the full GG-Lounge library of 250+ free, self-hosted browser games. Find action, puzzle, racing, sports, idle, and more — no downloads, no sign-up.',
  alternates: { canonical: '/games' },
  openGraph: {
    title: 'All Games on GG-Lounge',
    description: 'Browse 250+ free browser games on GG-Lounge. No downloads, no sign-up.',
    url: '/games',
    type: 'website',
  },
}

export default function GamesIndexPage() {
  const base = canonicalOrigin()
  const byGenre = new Map<string, typeof games>()
  for (const g of games) {
    const key = g.genre || 'Other'
    const arr = byGenre.get(key) || []
    arr.push(g)
    byGenre.set(key, arr)
  }
  const genres = Array.from(byGenre.keys()).sort((a, b) => a.localeCompare(b))

  const itemListLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'GG-Lounge Games',
    numberOfItems: games.length,
    itemListElement: games.slice(0, 100).map((g, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: g.title,
      url: `${base}/g/${g.id}`,
    })),
  }

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'GG-Lounge', item: `${base}/` },
      { '@type': 'ListItem', position: 2, name: 'All Games', item: `${base}/games` },
    ],
  }

  return (
    <main style={{ maxWidth: 1100, margin: '40px auto', padding: '0 20px', fontFamily: 'system-ui' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      <nav aria-label="Breadcrumb" style={{ fontSize: 13, color: '#6b7280', marginBottom: 10 }}>
        <Link href="/" style={{ color: '#6b7280', textDecoration: 'none' }}>GG-Lounge</Link>
        <span aria-hidden="true"> / </span>
        <span style={{ color: '#111' }}>All games</span>
      </nav>
      <p style={{ fontSize: 12, letterSpacing: '.12em', color: '#6b7280' }}>GG-LOUNGE LIBRARY</p>
      <h1 style={{ fontSize: 40, letterSpacing: '-.03em', margin: '8px 0' }}>All Games</h1>
      <p style={{ color: '#4b5563', lineHeight: 1.75, fontSize: 18, maxWidth: 760 }}>
        Browse {games.length}+ free browser games on GG-Lounge. Every game runs in your browser with no download and no sign-up. Pick a genre or jump straight into a game.
      </p>
      <div style={{ marginTop: 20, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <Link href="/" style={{ padding: '10px 18px', borderRadius: 999, background: '#d7f34a', color: '#0b0d12', fontWeight: 900, textDecoration: 'none' }}>Open the lounge</Link>
        <Link href="/request-game" style={{ padding: '10px 18px', borderRadius: 999, border: '1px solid #e5e7eb', fontWeight: 700, textDecoration: 'none', color: '#111' }}>Request a game</Link>
      </div>

      <nav aria-label="Genres" style={{ marginTop: 28, borderTop: '1px solid #e5e7eb', paddingTop: 16 }}>
        <h2 style={{ fontSize: 18, margin: '0 0 10px' }}>Browse by genre</h2>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {genres.map((genre) => (
            <li key={genre}>
              <Link href={`/genre/${genreSlug(genre)}`} style={{ display: 'inline-block', padding: '7px 13px', borderRadius: 999, border: '1px solid #e5e7eb', color: '#111', fontSize: 13, fontWeight: 700, textDecoration: 'none' }}>
                {genre} ({byGenre.get(genre)?.length || 0})
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {genres.map((genre) => {
        const list = byGenre.get(genre) || []
        const slug = genre.toLowerCase().replace(/[^a-z0-9]+/g, '-')
        return (
          <section key={genre} id={`genre-${slug}`} aria-label={`${genre} games`} style={{ marginTop: 34, borderTop: '1px solid #e5e7eb', paddingTop: 18 }}>
            <h2 style={{ fontSize: 26, margin: '0 0 6px' }}>
              <Link href={`/genre/${genreSlug(genre)}`} style={{ color: 'inherit', textDecoration: 'none' }}>{genre} games</Link>
            </h2>
            <p style={{ color: '#6b7280', margin: '0 0 14px', fontSize: 14 }}>
              {list.length} free {genre.toLowerCase()} {list.length === 1 ? 'game' : 'games'} on GG-Lounge.{' '}
              <Link href={`/genre/${genreSlug(genre)}`} style={{ color: '#111', fontWeight: 700 }}>View all {genre.toLowerCase()} games →</Link>
            </p>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
              {list.map((g) => (
                <li key={g.id}>
                  <Link href={`/g/${g.id}`} style={{ display: 'block', padding: '12px 14px', borderRadius: 14, border: '1px solid #e5e7eb', color: '#111', textDecoration: 'none', background: '#fff' }}>
                    <span style={{ display: 'block', fontWeight: 800, fontSize: 15, lineHeight: 1.3 }}>{g.title}</span>
                    <span style={{ display: 'block', color: '#6b7280', fontSize: 12, marginTop: 4 }}>{g.genre}{g.tone ? ` • ${g.tone}` : ''}</span>
                    <span style={{ display: 'block', color: '#4b5563', fontSize: 13, marginTop: 6, lineHeight: 1.5 }}>{g.description}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )
      })}

      <section style={{ marginTop: 36, borderTop: '1px solid #e5e7eb', paddingTop: 18, paddingBottom: 20 }}>
        <h2 style={{ fontSize: 22, margin: '0 0 8px' }}>About GG-Lounge</h2>
        <p style={{ color: '#4b5563', lineHeight: 1.75, margin: 0, maxWidth: 760 }}>
          GG-Lounge is a free browser games site with a self-hosted library of 250+ games. No downloads, no sign-up, and no third-party game-site ads. Find classics, indie games, puzzles, racers, shooters, and more.
        </p>
      </section>
    </main>
  )
}
