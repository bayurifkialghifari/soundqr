export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return
  if (!to.path.startsWith('/setelan')) return

  const { ensureLoaded, hasPin, isUnlocked } = useSecurity()
  await ensureLoaded()

  if (hasPin.value && !isUnlocked.value) {
    return navigateTo({ path: '/kunci', query: { next: to.fullPath } })
  }
})
