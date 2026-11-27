<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { formatNumber } from '~/lib/format'
import { cn } from '~/lib/utils'

const props = withDefaults(
  defineProps<{
    amount: number
    withCurrency?: boolean
    sign?: 'none' | 'plus' | 'minus'
    size?: 'sm' | 'md' | 'lg' | 'xl' | 'display'
    tone?: 'default' | 'paid' | 'muted' | 'danger'
    class?: HTMLAttributes['class']
  }>(),
  { withCurrency: true, sign: 'none', size: 'md', tone: 'default' }
)

const sizes: Record<string, string> = {
  sm: 'text-[13px]',
  md: 'text-[17px]',
  lg: 'text-[26px]',
  xl: 'text-[34px]',
  display: 'text-[46px] leading-none',
}

const tones: Record<string, string> = {
  default: '',
  paid: 'text-paid',
  muted: 'text-muted-foreground',
  danger: 'text-danger',
}
</script>

<template>
  <span
    :class="
      cn(
        'font-tabular inline-flex items-baseline font-semibold tracking-tight',
        sizes[props.size],
        tones[props.tone],
        props.class
      )
    "
  >
    <span
      v-if="props.sign !== 'none'"
      class="mr-0.5 text-[0.8em] font-semibold"
      aria-hidden="true"
    >
      {{ props.sign === 'plus' ? '+' : '−' }}
    </span>
    <span v-if="props.withCurrency" class="mr-1 text-[0.55em] font-medium tracking-normal opacity-55">Rp</span>
    {{ formatNumber(props.amount) }}
  </span>
</template>
