import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { allGenres, gamesForGenre, genreFromSlug, genreSlug } from '@/lib/genres'
import { canonicalOrigin } from '@/lib/site-domains'

type Props = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return allGenres().map((genre) => ({ slug: genreSlug(genre) }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const genre = genreFromSlug(slug)
  if (!genre) return { title: 'Genre not found' }
  const list = gamesForGenre(genre)
  const title = `${genre} Games — Play Free ${genre} Browser Games`
  const description = `Play ${list.length} free ${genre.toLowerCase()} browser games on GG-Lounge. No downloads, no sign-up, no ads — just instant ${genre.toLowerCase()} games in your browser.`
  const url = `/genre/${genreSlug(genre)}`
  return {
    title,
    description,
    keywords: [
      `${genre.toLowerCase()} games`,
      `free ${genre.toLowerCase()} games`,
      `${genre.toLowerCase()} browser games`,
      `unblocked ${genre.toLowerCase()} games`,
      `${genre.toLowerCase()} games online`,
      'GG-Lounge',
    ],
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: 'website',
      siteName: 'GG-Lounge',
      images: [{ url: '/og-image.png', width: 1200, height: 630, alt: `${genre} games on GG-Lounge` }],
    },
    twitter: { card: 'summary_large_image', title, description, images: ['/og-image.png'] },
    robots: { index: true, follow: true },
  }
}

export default async function GenrePage({ params }: Props) {
  const { slug } = await params
  const genre = genreFromSlug(slug)
  if (!genre) notFound()
  const list = gamesForGenre(genre)
  const base = canonicalOrigin()
  const url = `${base}/genre/${genreSlug(genre)}`

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'GG-Lounge', item: `${base}/` },
      { '@type': 'ListItem', position: 2, name: 'All Games', item: `${base}/games` },
      { '@type': 'ListItem', position: 3, name: `${genre} Games`, item: url },
    ],
  }

  const itemListLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${genre} Games on GG-Lounge`,
    numberOfItems: list.length,
    itemListElement: list.map((g, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: g.title,
      url: `${base}/g/${g.id}`,
    })),
  }

  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `What are the best free ${genre.toLowerCase()} games on GG-Lounge?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `GG-Lounge has ${list.length} free ${genre.toLowerCase()} browser games, including ${list.slice(0, 5).map(g => g.title).join(', ')}${list.length > 5 ? ', and more' : ''}.`,
        },
      },
      {
        '@type': 'Question',
        name: `Do I need to download ${genre.toLowerCase()} games on GG-Lounge?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `No. All ${genre.toLowerCase()} games on GG-Lounge run directly in your browser with no download and no sign-up.`,
        },
      },
      {
        '@type': 'Question',
        name: `Are ${genre.toLowerCase()} games on GG-Lounge free?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `Yes. GG-Lounge games are free to play and ad-free.`,
        },
      },
    ],
  }

  const otherGenres = allGenres().filter(g => g !== genre)

  return (
    <main style={{ maxWidth: 1100, margin: '40px auto', padding: '0 20px', fontFamily: 'system-ui' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />

      <nav aria-label="Breadcrumb" style={{ fontSize: 13, color: '#6b7280', marginBottom: 10 }}>
        <Link href="/" style={{ color: '#6b7280', textDecoration: 'none' }}>GG-Lounge</Link>
        <span aria-hidden="true"> / </span>
        <Link href="/games" style={{ color: '#6b7280', textDecoration: 'none' }}>All games</Link>
        <span aria-hidden="true"> / </span>
        <span style={{ color: '#111' }}>{genre}</span>
      </nav>

      <p style={{ fontSize: 12, letterSpacing: '.12em', color: '#6b7280' }}>GG-LOUNGE GENRE</p>
      <h1 style={{ fontSize: 40, letterSpacing: '-.03em', margin: '8px 0' }}>{genre} Games</h1>
      <p style={{ color: '#4b5563', lineHeight: 1.75, fontSize: 18, maxWidth: 760 }}>
        Play {list.length} free {genre.toLowerCase()} browser {list.length === 1 ? 'game' : 'games'} on GG-Lounge. No downloads, no sign-up, and no ads — just click and play.
      </p>
      <div style={{ marginTop: 20, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <Link href="/" style={{ padding: '10px 18px', borderRadius: 999, background: '#d7f34a', color: '#0b0d12', fontWeight: 900, textDecoration: 'none' }}>Open the lounge</Link>
        <Link href="/games" style={{ padding: '10px 18px', borderRadius: 999, border: '1px solid #e5e7eb', fontWeight: 700, textDecoration: 'none', color: '#111' }}>All games</Link>
      </div>

      <section aria-label={`${genre} games`} style={{ marginTop: 34, borderTop: '1px solid #e5e7eb', paddingTop: 18 }}>
        <h2 style={{ fontSize: 26, margin: '0 0 6px' }}>Free {genre.toLowerCase()} games</h2>
        <p style={{ color: '#6b7280', margin: '0 0 14px', fontSize: 14 }}>
          {list.length} {list.length === 1 ? 'game' : 'games'} in this category.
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

      <section aria-label="More genres" style={{ marginTop: 36, borderTop: '1px solid #e5e7eb', paddingTop: 18 }}>
        <h2 style={{ fontSize: 22, margin: '0 0 10px' }}>More game genres</h2>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {otherGenres.map((g) => (
            <li key={g}>
              <Link href={`/genre/${genreSlug(g)}`} style={{ display: 'inline-block', padding: '7px 13px', borderRadius: 999, border: '1px solid #e5e7eb', color: '#111', fontSize: 13, fontWeight: 700, textDecoration: 'none' }}>
                {g}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section style={{ marginTop: 36, borderTop: '1px solid #e5e7eb', paddingTop: 18, paddingBottom: 20 }}>
        <h2 style={{ fontSize: 22, margin: '0 0 8px' }}>About {genre.toLowerCase()} games on GG-Lounge</h2>
        <p style={{ color: '#4b5563', lineHeight: 1.75, margin: 0, maxWidth: 760 }}>
          GG-Lounge is a free browser games site with a self-hosted library of 250+ games. This page lists every {genre.toLowerCase()} game available on GG-Lounge. Each game runs in your browser with no download and no sign-up.
        </p>
      </section>
    </main>
  )
}
