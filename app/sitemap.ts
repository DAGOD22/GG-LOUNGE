import type { MetadataRoute } from 'next'
import { games } from '@/lib/games'
import { allGenres, genreSlug } from '@/lib/genres'
import { absoluteUrl } from '@/lib/site-domains'

/**
 * Only URLs that are actually this site's own pages belong in here.
 *
 * A sitemap entry is a promise to a crawler: "this is a document". Eleven games
 * are `proxy` entries whose `path` is an external site (https://state.io/ and
 * friends) — those were being concatenated onto the canonical origin and shipped
 * as `/g…https://state.io/`, which is a malformed `<loc>` and a 404. The rule
 * below is the general form of that bug: a sitemap URL must start with `/` and
 * must not carry a scheme or a query.
 */
function isLocalPath(pathname: string): boolean {
  if (!pathname || !pathname.startsWith('/') || pathname.startsWith('//')) return false
  // Reject anything that still carries a scheme after the slash, e.g. "/https://x".
  return !pathname.slice(1).includes('://')
}

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()
  const staticPages: MetadataRoute.Sitemap = [
    { url: absoluteUrl('/'), lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: absoluteUrl('/games'), lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: absoluteUrl('/gg-gpt'), lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: absoluteUrl('/request-game'), lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    // The tools page is a genuine landing page for search — people look for
    // "qr code generator" and "unit converter" by name, not by brand.
    { url: absoluteUrl('/tools'), lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: absoluteUrl('/privacy'), lastModified: now, changeFrequency: 'monthly', priority: 0.3 },
    { url: absoluteUrl('/terms'), lastModified: now, changeFrequency: 'monthly', priority: 0.3 },
    // Machine-readable discovery endpoints for LLMs/AI agents.
    { url: absoluteUrl('/llms.txt'), lastModified: now, changeFrequency: 'weekly', priority: 0.6 },
    { url: absoluteUrl('/llms-full.txt'), lastModified: now, changeFrequency: 'weekly', priority: 0.5 },
  ]
  const gameSeoUrls: MetadataRoute.Sitemap = games.map(g => ({
    url: absoluteUrl(`/g/${g.id}`),
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: g.featured ? 0.9 : 0.6,
  }))
  const genreUrls: MetadataRoute.Sitemap = allGenres().map((genre) => ({
    url: absoluteUrl(`/genre/${genreSlug(genre)}`),
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }))
  const gameAssetUrls: MetadataRoute.Sitemap = games
    .filter(g => isLocalPath(g.path))
    .map(g => ({
      url: absoluteUrl(g.path),
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.3,
    }))
  return [...staticPages, ...genreUrls, ...gameSeoUrls, ...gameAssetUrls]
}
