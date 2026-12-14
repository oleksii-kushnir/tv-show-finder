import type { Show } from '../api/tvmaze'

type Props = { show: Show; onSelect: (show: Show) => void }

export function ShowCard({ show, onSelect }: Props) {
  const year = show.premiered?.slice(0, 4) ?? 'Рік невідомий'

  return (
    <li className="overflow-hidden rounded-lg bg-white shadow dark:bg-gray-800">
      <button
        type="button"
        onClick={() => onSelect(show)}
        className="block w-full cursor-pointer text-left transition hover:opacity-90 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-600"
      >
        {show.image ? (
          <img
            src={show.image.medium}
            alt={show.name}
            loading="lazy"
            className="aspect-[2/3] w-full object-cover"
          />
        ) : (
          <div className="flex aspect-[2/3] w-full items-center justify-center bg-gray-200 text-sm text-gray-500 dark:bg-gray-700 dark:text-gray-400">
            Немає зображення
          </div>
        )}
        <div className="p-3">
          <h2 className="font-semibold text-gray-900 dark:text-gray-100">{show.name}</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">{year}</p>
        </div>
      </button>
    </li>
  )
}
