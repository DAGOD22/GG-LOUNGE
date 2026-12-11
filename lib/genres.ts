import { games } from '@/lib/games'

export function genreSlug(genre: string): string {
  return genre.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
}

export function allGenres(): string[] {
  return Array.from(new Set(games.map(g => g.genre || 'Other'))).sort((a, b) => a.localeCompare(b))
}

export function genreFromSlug(slug: string): string | null {
  const genres = allGenres()
  return genres.find(g => genreSlug(g) === slug) ?? null
}

export function gamesForGenre(genre: string) {
  return games.filter(g => g.genre === genre).slice().sort((a, b) => a.title.localeCompare(b.title))
}
