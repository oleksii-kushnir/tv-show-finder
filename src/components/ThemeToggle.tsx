import { useState } from 'react'

// Keep in sync with the theme script in index.html.
const THEME_KEY = 'theme'

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(() =>
    document.documentElement.classList.contains('dark'),
  )

  function toggle() {
    const nextIsDark = !isDark
    document.documentElement.classList.toggle('dark', nextIsDark)
    try {
      localStorage.setItem(THEME_KEY, nextIsDark ? 'dark' : 'light')
    } catch {
      // Storage can be unavailable (e.g. blocked); the theme still switches.
    }
    setIsDark(nextIsDark)
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="shrink-0 rounded-lg border border-gray-300 bg-white px-4 py-2 font-semibold text-gray-900 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700"
    >
      {isDark ? 'Світла тема' : 'Темна тема'}
    </button>
  )
}
