export function useTheme() {
  const { settings, setTheme } = useApp()
  let media: MediaQueryList | null = null

  function apply() {
    if (typeof document === 'undefined') return
    const prefersDark = media?.matches ?? false
    const dark = settings.value.theme === 'dark' || (settings.value.theme === 'system' && prefersDark)
    document.documentElement.classList.toggle('dark', dark)
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', dark ? '#121316' : '#F4F1EA')
  }

  function watchSystemTheme() {
    if (typeof window === 'undefined' || media) return
    media = window.matchMedia('(prefers-color-scheme: dark)')
    media.addEventListener('change', apply)
    apply()
  }

  const cycle = async () => {
    const order = ['system', 'light', 'dark'] as const
    const index = order.indexOf(settings.value.theme)
    await setTheme(order[(index + 1) % order.length]!)
  }

  return { watchSystemTheme, apply, cycle }
}
