export type Show = {
  id: number
  name: string
  premiered: string | null
  image: { medium: string; original: string } | null
}

const SHOWS_URL = 'https://api.tvmaze.com/shows?page=0'
const SHOWS_LIMIT = 20

export async function fetchShows(signal: AbortSignal): Promise<Show[]> {
  const res = await fetch(SHOWS_URL, { signal })
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`)
  }
  const shows = (await res.json()) as Show[]
  return shows.slice(0, SHOWS_LIMIT)
}
