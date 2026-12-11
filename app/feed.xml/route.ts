import { games } from '@/lib/games'
import { canonicalOrigin } from '@/lib/site-domains'

export const dynamic = 'force-static'
export const revalidate = 3600

function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export function GET() {
  const base = canonicalOrigin()
  const now = new Date().toUTCString()
  const items = games
    .slice()
    .sort((a, b) => a.title.localeCompare(b.title))
    .map((g) => {
      const url = `${base}/g/${g.id}`
      const desc = `${g.description} Genre: ${g.genre}. Play free on GG-Lounge.`
      return `    <item>
      <title>${esc(g.title)}</title>
      <link>${esc(url)}</link>
      <guid isPermaLink="true">${esc(url)}</guid>
      <description>${esc(desc)}</description>
      <category>${esc(g.genre)}</category>
    </item>`
    })
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>GG-Lounge — Free Browser Games</title>
    <link>${esc(base)}/</link>
    <description>New and featured free browser games on GG-Lounge. Play 250+ self-hosted games instantly with no downloads and no sign-up.</description>
    <language>en-us</language>
    <lastBuildDate>${now}</lastBuildDate>
    <atom:link href="${esc(base)}/feed.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`
  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
      'X-Robots-Tag': 'all',
    },
  })
}
