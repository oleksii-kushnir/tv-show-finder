import { useEffect, useState } from 'react'
import { fetchShows, type Show } from './api/tvmaze'
import { ShowCard } from './components/ShowCard'

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; shows: Show[] }

function App() {
  const [state, setState] = useState<State>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    fetchShows(controller.signal)
      .then((shows) => setState({ status: 'success', shows }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        const message = error instanceof Error ? error.message : String(error)
        setState({ status: 'error', message })
      })
    return () => controller.abort()
  }, [])

  return (
    <div className="min-h-screen bg-gray-100">
      <main className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="mb-6 text-3xl font-bold text-gray-900">
          Каталог серіалів
        </h1>

        {state.status === 'loading' && (
          <div
            role="status"
            className="flex items-center justify-center gap-3 py-16 text-gray-600"
          >
            <span className="size-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600" />
            Завантаження…
          </div>
        )}

        {state.status === 'error' && (
          <div
            role="alert"
            className="rounded-lg border border-red-300 bg-red-50 p-4 text-red-800"
          >
            <p className="font-semibold">Не вдалося завантажити серіали.</p>
            <p className="text-sm">{state.message}</p>
          </div>
        )}

        {state.status === 'success' && (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {state.shows.map((show) => (
              <ShowCard key={show.id} show={show} />
            ))}
          </ul>
        )}
      </main>

      <footer className="pb-8 text-center text-sm text-gray-500">
        Дані:{' '}
        <a
          href="https://www.tvmaze.com"
          className="underline hover:text-gray-700"
        >
          TVmaze
        </a>
      </footer>
    </div>
  )
}

export default App
