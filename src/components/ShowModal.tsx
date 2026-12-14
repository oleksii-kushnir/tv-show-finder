import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import {
  fetchShowDetails,
  type CastMember,
  type Show,
  type ShowDetails,
} from '../api/tvmaze'

type Props = { show: Show; onClose: () => void }

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; show: ShowDetails; cast: CastMember[] }

const CAST_LIMIT = 12

const STATUS_LABELS: Record<string, string> = {
  Running: 'Виходить',
  Ended: 'Завершений',
  'To Be Determined': 'Невідомо',
  'In Development': 'У розробці',
}

const DAY_LABELS: Record<string, string> = {
  Monday: 'пн',
  Tuesday: 'вт',
  Wednesday: 'ср',
  Thursday: 'чт',
  Friday: 'пт',
  Saturday: 'сб',
  Sunday: 'нд',
}

export function ShowModal({ show, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  // True when the current mouse press started on the backdrop.
  const pressedOnBackdrop = useRef(false)
  const [state, setState] = useState<State>({ status: 'loading' })

  useEffect(() => {
    const dialog = dialogRef.current
    // StrictMode runs effects twice; showModal() on an open dialog can throw.
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    fetchShowDetails(show.id, controller.signal)
      .then(({ show: details, cast }) =>
        setState({ status: 'success', show: details, cast }),
      )
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        const message = error instanceof Error ? error.message : String(error)
        setState({ status: 'error', message })
      })
    return () => controller.abort()
  }, [show.id])

  // Close through the dialog, so its `close` event calls onClose and the
  // browser returns focus to the card that opened it.
  function close() {
    dialogRef.current?.close()
  }

  // The backdrop belongs to the <dialog>, so compare the pointer with the
  // dialog box instead of the event target: a drag from the content to the
  // backdrop, or a click on the dialog's scrollbar, must not close it.
  function isOnBackdrop(event: MouseEvent<HTMLDialogElement>) {
    const dialog = dialogRef.current
    if (!dialog || event.target !== dialog) return false
    const box = dialog.getBoundingClientRect()
    return (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    )
  }

  function handleMouseDown(event: MouseEvent<HTMLDialogElement>) {
    pressedOnBackdrop.current = isOnBackdrop(event)
  }

  function handleClick(event: MouseEvent<HTMLDialogElement>) {
    if (pressedOnBackdrop.current && isOnBackdrop(event)) close()
    pressedOnBackdrop.current = false
  }

  const titleId = `show-modal-title-${show.id}`

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      onMouseDown={handleMouseDown}
      onClick={handleClick}
      className="m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-3xl overflow-y-auto rounded-lg bg-white p-0 text-gray-900 shadow-xl backdrop:bg-black/60 dark:bg-gray-800 dark:text-gray-100"
    >
      <div className="relative flex flex-col gap-6 p-6 sm:flex-row">
        <button
          type="button"
          onClick={close}
          aria-label="Закрити"
          className="absolute top-3 right-3 flex size-9 cursor-pointer items-center justify-center rounded-full text-2xl leading-none text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
        >
          ×
        </button>

        <div className="w-full shrink-0 sm:w-56">
          {show.image ? (
            <img
              src={show.image.original}
              alt={show.name}
              className="aspect-[2/3] w-full rounded-lg object-cover"
            />
          ) : (
            <div className="flex aspect-[2/3] w-full items-center justify-center rounded-lg bg-gray-200 text-sm text-gray-500 dark:bg-gray-700 dark:text-gray-400">
              Немає зображення
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h2 id={titleId} className="pr-10 text-2xl font-bold">
            {show.name}
          </h2>

          {state.status === 'loading' && (
            <div
              role="status"
              className="flex items-center gap-3 py-8 text-gray-600 dark:text-gray-300"
            >
              <span className="size-6 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600 dark:border-gray-600 dark:border-t-blue-500" />
              Завантаження…
            </div>
          )}

          {state.status === 'error' && (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-red-300 bg-red-50 p-4 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200"
            >
              <p className="font-semibold">Не вдалося завантажити дані серіалу.</p>
              <p className="text-sm">{state.message}</p>
            </div>
          )}

          {state.status === 'success' && (
            <ShowDetailsView show={state.show} cast={state.cast} />
          )}
        </div>
      </div>
    </dialog>
  )
}

function ShowDetailsView({ show, cast }: { show: ShowDetails; cast: CastMember[] }) {
  const paragraphs = summaryParagraphs(show.summary)
  const info = infoRows(show)
  const people = cast.slice(0, CAST_LIMIT)

  return (
    <>
      {info.length > 0 && (
        <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
          {info.map(({ label, value }) => (
            <div key={label} className="contents">
              <dt className="text-gray-500 dark:text-gray-400">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}

      {paragraphs.length > 0 && (
        <section className="mt-6">
          <h3 className="mb-2 text-lg font-semibold">Опис</h3>
          <div className="space-y-2 text-gray-700 dark:text-gray-300">
            {paragraphs.map((text, index) => (
              <p key={index}>{text}</p>
            ))}
          </div>
        </section>
      )}

      {people.length > 0 && (
        <section className="mt-6">
          <h3 className="mb-3 text-lg font-semibold">Каст</h3>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {people.map(({ person, character }) => (
              <li
                key={`${person.id}-${character.id}`}
                className="flex flex-col items-center text-center"
              >
                {person.image ? (
                  <img
                    src={person.image.medium}
                    alt={person.name}
                    loading="lazy"
                    className="size-16 rounded-full object-cover"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="flex size-16 items-center justify-center rounded-full bg-gray-200 font-semibold text-gray-500 dark:bg-gray-700 dark:text-gray-400"
                  >
                    {initials(person.name)}
                  </div>
                )}
                <p className="mt-2 text-sm font-semibold">{person.name}</p>
                {character.name && (
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {character.name}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}

// TVmaze summaries are HTML; keep only the text of each paragraph.
function summaryParagraphs(summary: string | null): string[] {
  if (!summary) return []
  const doc = new DOMParser().parseFromString(summary, 'text/html')
  const blocks = doc.body.querySelectorAll('p')
  const texts = blocks.length
    ? Array.from(blocks, (p) => p.textContent ?? '')
    : [doc.body.textContent ?? '']
  return texts.map((text) => text.trim()).filter(Boolean)
}

// Only rows with a value: the modal must not show empty fields.
function infoRows(show: ShowDetails): { label: string; value: ReactNode }[] {
  const channel = show.network ?? show.webChannel
  const runtime = show.runtime ?? show.averageRuntime
  const rating = show.rating?.average
  const rows: { label: string; value: ReactNode }[] = [
    { label: 'Жанри', value: show.genres.join(', ') },
    { label: 'Статус', value: show.status ? (STATUS_LABELS[show.status] ?? show.status) : '' },
    { label: 'Роки показу', value: yearsLabel(show) },
    { label: 'Канал', value: channel?.name ?? '' },
    { label: 'Країна', value: channel?.country?.name ?? '' },
    { label: 'Мова', value: show.language ?? '' },
    { label: 'Тривалість серії', value: runtime ? `${runtime} хв` : '' },
    { label: 'Рейтинг', value: rating != null ? `${rating} / 10` : '' },
    { label: 'Розклад', value: scheduleLabel(show.schedule) },
    {
      label: 'Офіційний сайт',
      value: show.officialSite ? (
        <a
          href={show.officialSite}
          target="_blank"
          rel="noreferrer"
          className="break-all text-blue-600 underline hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
        >
          {siteLabel(show.officialSite)}
        </a>
      ) : (
        ''
      ),
    },
  ]
  return rows.filter((row) => row.value !== '')
}

function yearsLabel(show: ShowDetails): string {
  const start = show.premiered?.slice(0, 4)
  if (!start) return ''
  const end = show.ended?.slice(0, 4)
  if (end) return end === start ? start : `${start}–${end}`
  return show.status === 'Running' ? `${start}–н. ч.` : start
}

function scheduleLabel(schedule: ShowDetails['schedule']): string {
  if (!schedule) return ''
  const days = schedule.days.map((day) => DAY_LABELS[day] ?? day).join(', ')
  return [days, schedule.time].filter(Boolean).join(', ')
}

function siteLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}
