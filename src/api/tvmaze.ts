export type Show = {
  id: number
  name: string
  premiered: string | null
  image: { medium: string; original: string } | null
}

type SearchResult = { score: number; show: Show }

const SHOWS_URL = 'https://api.tvmaze.com/shows?page=0'
const SEARCH_URL = 'https://api.tvmaze.com/search/shows'
const SHOWS_LIMIT = 20

async function fetchJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal })
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`)
  }
  return (await res.json()) as T
}

export async function fetchShows(signal: AbortSignal): Promise<Show[]> {
  const shows = await fetchJson<Show[]>(SHOWS_URL, signal)
  return shows.slice(0, SHOWS_LIMIT)
}

export async function searchShows(
  query: string,
  signal: AbortSignal,
): Promise<Show[]> {
  const url = `${SEARCH_URL}?q=${encodeURIComponent(query)}`
  const results = await fetchJson<SearchResult[]>(url, signal)
  const needle = normalizeName(query)
  return results
    .map((result) => result.show)
    .filter((show) => normalizeName(show.name).includes(needle))
}

// Lowercase, strip diacritics (é → e) and collapse whitespace,
// so "pokemon" matches "Pokémon" and "the  office" matches "The Office".
function normalizeName(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
}
