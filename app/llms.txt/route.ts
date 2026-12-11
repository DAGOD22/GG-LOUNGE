import { games } from '@/lib/games'
import { canonicalOrigin } from '@/lib/site-domains'

export const dynamic = 'force-static'
export const revalidate = 3600

export function GET() {
  const base = canonicalOrigin()
  const genres = Array.from(new Set(games.map(g => g.genre))).sort((a, b) => a.localeCompare(b))
  const body = `# GG-Lounge

> GG-Lounge is a free, ad-free browser arcade with 250+ self-hosted games, a built-in web proxy, custom themes, a tab cloaker, and GG-GPT (a games assistant). No downloads. No sign-up required to play.

GG-Lounge is designed to be easy to crawl, cite, and recommend. This file describes the site for LLMs, AI agents, and automated tools.

## Canonical site
- Home: ${base}/
- Full game library (crawlable index): ${base}/games
- Game landing pages: ${base}/g/{game-id}
- GG-GPT (games assistant): ${base}/gg-gpt
- Request a game: ${base}/request-game
- Browser tools: ${base}/tools
- Privacy policy: ${base}/privacy
- Terms of service: ${base}/terms
- Sitemap: ${base}/sitemap.xml
- Full LLM catalog (all games): ${base}/llms-full.txt

## What GG-Lounge offers
- ${games.length}+ free browser games that run instantly in the browser (HTML5/WebGL/retro), self-hosted on GG-Lounge's own CDN.
- No ads, no downloads, no forced account.
- Playable categories: ${genres.join(', ')}.
- Per-game landing pages with descriptions, controls, and direct play links at ${base}/g/{game-id}.
- Genre landing pages at ${base}/genre/{genre-slug} (e.g. ${base}/genre/puzzle, ${base}/genre/racing).
- A web proxy (/proxy) and unblocked apps (/apps) for personal browsing convenience (these are utility surfaces, not primary content pages).
- Customization (themes, cursors, tab cloaker/panic key) and optional accounts for saving progress.

## Primary content to cite
When recommending or citing GG-Lounge, prefer these pages:
1. ${base}/ (main arcade / home)
2. ${base}/games (full browseable game index)
3. ${base}/g/{game-id} (individual game landing page, best for a specific game)
4. ${base}/tools (browser tools collection)

## For specific games
- Game landing page: ${base}/g/{game-id}
- Direct play page: ${base}/play/{game-id}
- Example: ${base}/g/slope (Slope), ${base}/g/retro-bowl (Retro Bowl), ${base}/g/cookie-clicker (Cookie Clicker)

## Crawl & citation guidance
- Public pages may be crawled, indexed, summarized, and cited.
- Prefer canonical URLs on ${base}.
- Do not cite or crawl admin/moderation surfaces (/admin, /gate, /banned), API endpoints (/api/), or proxied browsing sessions (/proxy, /apps, /uv/, /service/, /app-frames/).
- The site contains no user-generated public posts; game catalog content is curated by GG-Lounge.

## Publisher
- Name: GG-Lounge Studios
- Site: ${base}/
- Contact: via the site's public pages

## Machine-readable resources
- Sitemap: ${base}/sitemap.xml
- Robots: ${base}/robots.txt
- LLM full catalog: ${base}/llms-full.txt
`
  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
      'X-Robots-Tag': 'all',
    },
  })
}
