import { useEffect, useState, type FormEvent } from 'react'
import { fetchShows, searchShows, type Show } from './api/tvmaze'
import { ShowCard } from './components/ShowCard'
import { ShowModal } from './components/ShowModal'
import { ThemeToggle } from './components/ThemeToggle'

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; shows: Show[] }

function App() {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [input, setInput] = useState('')
  const [query, setQuery] = useState('')
  // Bumped on every submit, so a repeated query (e.g. after an error) refetches.
  const [attempt, setAttempt] = useState(0)
  const [selectedShow, setSelectedShow] = useState<Show | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    const request = query
      ? searchShows(query, controller.signal)
      : fetchShows(controller.signal)
    request
      .then((shows) => setState({ status: 'success', shows }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        const message = error instanceof Error ? error.message : String(error)
        setState({ status: 'error', message })
      })
    return () => controller.abort()
  }, [query, attempt])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setState({ status: 'loading' })
    setQuery(input.trim())
    setAttempt((n) => n + 1)
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            Каталог серіалів
          </h1>
          <ThemeToggle />
        </div>

        <form role="search" onSubmit={handleSubmit} className="mb-6 flex gap-2">
          <input
            type="search"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            aria-label="Назва серіалу"
            placeholder="Назва серіалу"
            className="w-full max-w-md rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-600 focus:outline-none dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:placeholder-gray-400"
          />
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
          >
            Шукати
          </button>
        </form>

        {state.status === 'loading' && (
          <div
            role="status"
            className="flex items-center justify-center gap-3 py-16 text-gray-600 dark:text-gray-300"
          >
            <span className="size-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600 dark:border-gray-600 dark:border-t-blue-500" />
            Завантаження…
          </div>
        )}

        {state.status === 'error' && (
          <div
            role="alert"
            className="rounded-lg border border-red-300 bg-red-50 p-4 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200"
          >
            <p className="font-semibold">
              {query
                ? 'Не вдалося виконати пошук.'
                : 'Не вдалося завантажити серіали.'}
            </p>
            <p className="text-sm">{state.message}</p>
          </div>
        )}

        {state.status === 'success' && state.shows.length === 0 && query && (
          <p role="status" className="py-16 text-center text-gray-600 dark:text-gray-300">
            За запитом «{query}» нічого не знайдено.
          </p>
        )}

        {state.status === 'success' && state.shows.length > 0 && (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {state.shows.map((show) => (
              <ShowCard key={show.id} show={show} onSelect={setSelectedShow} />
            ))}
          </ul>
        )}
      </main>

      <footer className="pb-8 text-center text-sm text-gray-500 dark:text-gray-400">
        Дані:{' '}
        <a
          href="https://www.tvmaze.com"
          className="underline hover:text-gray-700 dark:hover:text-gray-200"
        >
          TVmaze
        </a>
      </footer>

      {selectedShow && (
        <ShowModal
          key={selectedShow.id}
          show={selectedShow}
          onClose={() => setSelectedShow(null)}
        />
      )}
    </div>
  )
}

export default App
