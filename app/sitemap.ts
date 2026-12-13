import type { MetadataRoute } from 'next'
import { games } from '@/lib/games'
import { allGenres, genreSlug } from '@/lib/genres'
import { absoluteUrl } from '@/lib/site-domains'

/**
 * Sitemap contains only indexable, canonical landing pages.
 *
 * Do NOT include raw game asset URLs (/games/.../index.html). Those are iframe
 * game payloads, not landing pages — the SEO landing page for each game is
 * /g/{id}. Including asset URLs bloats the sitemap and sends crawlers to pages
 * that should not be indexed as standalone results.
 */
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
  const genreUrls: MetadataRoute.Sitemap = allGenres().map((genre) => ({
    url: absoluteUrl(`/genre/${genreSlug(genre)}`),
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }))
  const gameSeoUrls: MetadataRoute.Sitemap = games.map(g => ({
    url: absoluteUrl(`/g/${g.id}`),
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: g.featured ? 0.9 : 0.6,
  }))
  return [...staticPages, ...genreUrls, ...gameSeoUrls]
}
