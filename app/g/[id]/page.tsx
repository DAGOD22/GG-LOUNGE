import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { games } from '@/lib/games'
import { genreSlug } from '@/lib/genres'
import { canonicalOrigin } from '@/lib/site-domains'
import { sessionLabel } from '@/lib/site-kit'
import { estimatedSessionMinutes, similarGames, whyThisGame } from '@/lib/site-extras'
import Link from 'next/link'

export function generateStaticParams(){
  return games.map(g=> ({ id: g.id }))
}

function genreControls(genre: string): string {
  const g = genre.toLowerCase()
  if (g.includes('racing')) return 'Use the arrow keys or WASD to steer, and Space for brake/handbrake where supported.'
  if (g.includes('platform')) return 'Use arrow keys or WASD to move and jump. Some games use Space or Up to jump and Shift to sprint.'
  if (g.includes('shooter')) return 'Use WASD to move and the mouse to aim/shoot (or arrow keys + Space in classic shooters).'
  if (g.includes('puzzle')) return 'Use the mouse (or touch) to interact. Some puzzles also support arrow keys or keyboard shortcuts.'
  if (g.includes('arcade')) return 'Use arrow keys or WASD for movement and Space/Enter for actions. Controls vary slightly by game.'
  if (g.includes('idle')) return 'Click or tap to get started, then use the in-game menus to upgrade and automate your progress.'
  if (g.includes('sports')) return 'Use arrow keys or WASD to move, with Space/Enter or mouse for actions like shoot, pass, or swing.'
  if (g.includes('sim')) return 'Use the mouse to build/manage and keyboard shortcuts for faster control where available.'
  if (g.includes('strategy')) return 'Use the mouse to select and command units/buildings. Keyboard shortcuts may speed things up.'
  if (g.includes('sandbox')) return 'Use the mouse and keyboard to place, move, and experiment. Controls depend on the specific sandbox.'
  if (g.includes('rpg')) return 'Use WASD/arrow keys to move, mouse to interact/attack, and number keys for abilities where available.'
  return 'Use your keyboard and mouse (or touch controls on mobile) to play. Check the in-game instructions for exact controls.'
}

/**
 * Route params are a Promise in Next 16. Reading `params.id` synchronously
 * yielded `undefined`, so `find` never matched and this page rendered "Not
 * found" for *every* game while still answering 200 — the landing pages that
 * exist for link unfurls were dead for the whole catalogue and the status code
 * hid it. Both handlers await now.
 */
export async function generateMetadata({params}:{params:Promise<{id:string}>}): Promise<Metadata> {
  const { id } = await params
  const g = games.find(x=> x.id===id)
  // A real 404 (see below) still gets rendered HTML, so say noindex explicitly.
  if(!g) return { title: 'Game not found', robots: { index: false, follow: false } }
  const base = canonicalOrigin()
  const url = base + '/g/' + g.id
  const title = `${g.title} — Play Free Online`
  const description = `${g.description} Play ${g.title} free in your browser on GG-Lounge — no download, no sign-up.`
  return {
    // No brand suffix: the layout template adds it, and adding it twice
    // produced "Slope — Play on GG Lounge | GG-Lounge" in search results.
    title,
    description,
    alternates: { canonical: url },
    keywords: [g.title, `${g.title} unblocked`, `${g.title} online`, g.genre, 'free browser game', 'GG-Lounge'],
    openGraph: {
      title: g.title,
      description,
      images: [base + (g.icon||'')],
      type: 'website',
      url,
      siteName: 'GG-Lounge',
    },
    twitter: { card: 'summary_large_image', title: g.title, description, images: [base + (g.icon||'')] },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large' } },
  }
}
export default async function Page({params}:{params:Promise<{id:string}>}){
  const { id } = await params
  const g = games.find(x=> x.id===id)
  // Unknown ids answer a real 404 instead of a 200 with a sad message.
  if(!g) notFound()
  const base = canonicalOrigin()
  const pageUrl = base + '/g/' + g.id
  const more = similarGames(games, g, 8)
  const minutes = estimatedSessionMinutes(g.genre)
  const jsonLd = {
    '@context':'https://schema.org',
    '@type':'VideoGame',
    name: g.title,
    description: g.description,
    genre: g.genre,
    image: base + (g.icon || ''),
    url: pageUrl,
    playMode: 'SinglePlayer',
    applicationCategory: 'Game',
    operatingSystem: 'Web Browser',
    offers: { '@type':'Offer', price:'0', priceCurrency:'USD', availability:'https://schema.org/InStock' },
    author: { '@type':'Organization', name: 'GG-Lounge Studios', url: base },
    publisher: { '@type':'Organization', name: 'GG-Lounge Studios', url: base },
    isPartOf: { '@type':'WebSite', name: 'GG-Lounge', url: base },
  }
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'GG-Lounge', item: base + '/' },
      { '@type': 'ListItem', position: 2, name: `${g.genre} Games`, item: `${base}/genre/${genreSlug(g.genre)}` },
      { '@type': 'ListItem', position: 3, name: g.title, item: pageUrl },
    ],
  }
  const reason = (() => {
    const r = whyThisGame(g, { playCount: 0 })
    return r === 'Not many people have opened this one yet.'
      ? `A solid ${g.genre.toLowerCase()} pick in the GG-Lounge library.`
      : r
  })()
  return (
    <main style={{maxWidth:760, margin:'40px auto', padding:'0 20px', fontFamily:'system-ui'}}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(jsonLd)}} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(breadcrumbLd)}} />
      <nav aria-label="Breadcrumb" style={{fontSize:13, color:'#6b7280', marginBottom:10}}>
        <Link href="/" style={{color:'#6b7280', textDecoration:'none'}}>GG-Lounge</Link>
        <span aria-hidden="true"> / </span>
        <Link href={`/genre/${genreSlug(g.genre)}`} style={{color:'#6b7280', textDecoration:'none'}}>{g.genre} games</Link>
        <span aria-hidden="true"> / </span>
        <span style={{color:'#111'}}>{g.title}</span>
      </nav>
      <p style={{fontSize:12, letterSpacing:'.12em', color:'#6b7280'}}>GG-LOUNGE • {g.genre.toUpperCase()} / {g.tone.toUpperCase()}</p>
      <h1 style={{fontSize:38, letterSpacing:'-.03em', margin:'8px 0'}}>{g.title}</h1>
      <p style={{color:'#374151', lineHeight:1.75, fontSize:18, marginTop:8}}>
        Play <strong>{g.title}</strong> free online on GG-Lounge. {g.description}
      </p>
      <p style={{color:'#4b5563', lineHeight:1.7, marginTop:10}}>
        {g.subtitle} {reason}
      </p>
      {/* Two honest facts a landing page should carry: how long a go lasts, and
          a one-line reason this title is here at all. Both come from the same
          helpers the lobby uses, so the two pages cannot disagree. */}
      <p style={{color:'#6b7280', fontSize:13, fontWeight:600, margin:'10px 0 0'}}>
        A typical go lasts {sessionLabel(minutes)}. Genre: {g.genre}. Runs in your browser — no download, no sign-up.
      </p>
      {g.icon && <img src={g.icon} alt={`${g.title} cover art`} style={{width:'100%', maxWidth:480, aspectRatio:'1', objectFit:'cover', borderRadius:16, border:'1px solid #e5e7eb', marginTop:18}} />}
      <div style={{marginTop:20, display:'flex', gap:12, flexWrap:'wrap'}}>
        <Link href={`/?play=${encodeURIComponent(g.id)}`} style={{padding:'12px 20px', borderRadius:999, background:'#d7f34a', color:'#0b0d12', fontWeight:900, textDecoration:'none'}}>Play {g.title}</Link>
        <Link href="/" style={{padding:'12px 20px', borderRadius:999, border:'1px solid #e5e7eb', fontWeight:700, textDecoration:'none', color:'#111'}}>Back to lounge</Link>
      </div>

      <section aria-label="About this game" style={{marginTop:28, borderTop:'1px solid #e5e7eb', paddingTop:18}}>
        <h2 style={{fontSize:22, margin:'0 0 8px'}}>About {g.title}</h2>
        <p style={{color:'#4b5563', lineHeight:1.75, margin:0}}>
          {g.title} is a free {g.genre.toLowerCase()} browser game you can play instantly on GG-Lounge. {g.description} It is part of GG-Lounge&apos;s self-hosted game library, so it loads without third-party game-site ads or installs.
        </p>
      </section>

      <section aria-label="How to play" style={{marginTop:22}}>
        <h2 style={{fontSize:22, margin:'0 0 8px'}}>How to play</h2>
        <p style={{color:'#4b5563', lineHeight:1.75, margin:0}}>{genreControls(g.genre)}</p>
      </section>

      <section aria-label="Game details" style={{marginTop:22}}>
        <h2 style={{fontSize:22, margin:'0 0 8px'}}>Game details</h2>
        <ul style={{color:'#4b5563', lineHeight:1.9, paddingLeft:20, margin:0}}>
          <li><strong>Genre:</strong> {g.genre}</li>
          <li><strong>Style:</strong> {g.tone}</li>
          <li><strong>Session length:</strong> {sessionLabel(minutes)}</li>
          <li><strong>Platform:</strong> Web browser (desktop and mobile)</li>
          <li><strong>Price:</strong> Free</li>
        </ul>
      </section>

      {/* Internal links out of a dead-end landing page. Crawlers use these to
          discover the rest of the catalogue; visitors use them to keep playing. */}
      <nav aria-label="More games" style={{marginTop:28, borderTop:'1px solid #e5e7eb', paddingTop:16}}>
        <h2 style={{fontSize:18, margin:'0 0 10px'}}>More {g.genre.toLowerCase()} games</h2>
        <ul style={{listStyle:'none', padding:0, margin:0, display:'flex', flexWrap:'wrap', gap:8}}>
          {more.map(other => (
            <li key={other.id}>
              <Link href={`/g/${other.id}`} style={{display:'inline-block', padding:'7px 13px', borderRadius:999, border:'1px solid #e5e7eb', color:'#111', fontSize:13, fontWeight:700, textDecoration:'none'}}>
                {other.title}
              </Link>
            </li>
          ))}
        </ul>
        <p style={{marginTop:14, fontSize:14, display:'flex', gap:16, flexWrap:'wrap'}}>
          <Link href={`/genre/${genreSlug(g.genre)}`} style={{color:'#111', fontWeight:700}}>Browse more {g.genre.toLowerCase()} games →</Link>
          <Link href="/games" style={{color:'#111', fontWeight:700}}>See all games →</Link>
        </p>
      </nav>
    </main>
  )
}
