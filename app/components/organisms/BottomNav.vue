<script setup lang="ts">
import { ReceiptText, ScanLine, Settings2 } from '@lucide/vue'

const route = useRoute()

const items = [
  { to: '/kasir', label: 'Kasir', icon: ScanLine },
  { to: '/riwayat', label: 'Riwayat', icon: ReceiptText },
  { to: '/setelan', label: 'Setelan', icon: Settings2 },
] as const

function active(to: string): boolean {
  if (to === '/riwayat') return route.path.startsWith('/riwayat')
  if (to === '/setelan') return route.path.startsWith('/setelan')
  return route.path === '/kasir' || route.path === '/'
}
</script>

<template>
  <nav
    class="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-[29rem] border-t border-hairline bg-surface/95 backdrop-blur-md md:bottom-4 md:w-[calc(100%-2rem)] md:max-w-[26rem] md:overflow-hidden md:rounded-2xl md:border md:shadow-float"
    aria-label="Navigasi utama"
  >
    <div class="grid grid-cols-3 pb-[env(safe-area-inset-bottom)]">
      <NuxtLink
        v-for="item in items"
        :key="item.to"
        :to="item.to"
        class="relative flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium tracking-wide transition-colors"
        :class="active(item.to) ? 'text-brand' : 'text-muted-foreground hover:text-foreground'"
        :aria-current="active(item.to) ? 'page' : undefined"
      >
        <component
          :is="item.icon"
          class="size-5"
          :stroke-width="active(item.to) ? 2.3 : 1.8"
        />
        {{ item.label }}
      </NuxtLink>
    </div>
  </nav>
</template>
