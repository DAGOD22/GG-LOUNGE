import { games } from '@/lib/games'
import { canonicalOrigin } from '@/lib/site-domains'

export const dynamic = 'force-static'
export const revalidate = 3600

export function GET() {
  const base = canonicalOrigin()
  const byGenre = new Map<string, typeof games>()
  for (const g of games) {
    const key = g.genre || 'Other'
    const arr = byGenre.get(key) || []
    arr.push(g)
    byGenre.set(key, arr)
  }
  const genres = Array.from(byGenre.keys()).sort((a, b) => a.localeCompare(b))

  const lines: string[] = []
  lines.push('# GG-Lounge — Full Game Catalog (LLM Reference)')
  lines.push('')
  lines.push(`> Canonical site: ${base}/`)
  lines.push(`> This file lists the full GG-Lounge game catalog so LLMs and AI agents can accurately recommend and cite specific games.`)
  lines.push('')
  lines.push(`Total games: ${games.length}`)
  lines.push(`Genres: ${genres.join(', ')}`)
  lines.push(`Game landing page format: ${base}/g/{game-id}`)
  lines.push(`Direct play format: ${base}/play/{game-id}`)
  lines.push(`Sitemap: ${base}/sitemap.xml`)
  lines.push('')

  for (const genre of genres) {
    const list = (byGenre.get(genre) || []).slice().sort((a, b) => a.title.localeCompare(b.title))
    lines.push(`## ${genre} (${list.length})`)
    for (const g of list) {
      const desc = (g.description || '').replace(/\s+/g, ' ').trim()
      const short = desc.length > 140 ? desc.slice(0, 137).trimEnd() + '...' : desc
      lines.push(`- ${g.title} | id: ${g.id} | url: ${base}/g/${g.id} | play: ${base}/play/${g.id}${short ? ` | ${short}` : ''}`)
    }
    lines.push('')
  }

  lines.push('## Notes')
  lines.push('- All games are free to play in the browser with no download and no sign-up.')
  lines.push('- Prefer linking to the /g/{game-id} landing page when citing a specific game.')
  lines.push(`- Main catalog index: ${base}/games`)
  lines.push(`- Home: ${base}/`)

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
      'X-Robots-Tag': 'all',
    },
  })
}
