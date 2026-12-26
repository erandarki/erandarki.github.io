/* ---------- Theme: auto by default, one button toggles light <-> dark ---------- */
const THEME_KEY = 'theme'
const darkQuery = matchMedia('(prefers-color-scheme: dark)')

const readTheme = () => {
  try { return localStorage.getItem(THEME_KEY) || 'auto' } catch { return 'auto' }
}

// What the user is actually seeing right now, even in auto mode
const currentTheme = () =>
  document.documentElement.getAttribute('data-bs-theme') ?? (darkQuery.matches ? 'dark' : 'light')

const updateToggle = () => {
  const icon = document.getElementById('themeIcon')
  const button = document.getElementById('themeToggle')
  if (!icon || !button) return
  const next = currentTheme() === 'dark' ? 'light' : 'dark'
  icon.className = `bi ${next === 'light' ? 'bi-sun-fill' : 'bi-moon-stars-fill'}` // icon shows what you'll switch to
  button.setAttribute('aria-label', `Switch to ${next} theme`)
}

const applyTheme = theme => {
  const root = document.documentElement
  if (theme === 'auto') root.removeAttribute('data-bs-theme')
  else root.setAttribute('data-bs-theme', theme)
  updateToggle()
}

applyTheme(readTheme())
darkQuery.addEventListener('change', updateToggle) // keep the icon right when the OS flips while in auto

document.addEventListener('DOMContentLoaded', () => {
  applyTheme(readTheme())

  const button = document.getElementById('themeToggle')
  if (!button) return // safe when the button is commented out

  button.addEventListener('click', () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark'
    try { localStorage.setItem(THEME_KEY, next) } catch { /* storage unavailable */ }
    applyTheme(next)
  })
})