<script setup lang="ts">
import { Check } from '@lucide/vue'

defineProps<{
  presets: ReadonlyArray<{ template: string; label: string }>
}>()

const template = defineModel<string>('template', { required: true })
const withRupiah = defineModel<boolean>('withRupiah', { required: true })
const repeat = defineModel<number>('repeat', { required: true })

const emit = defineEmits<{ preset: [template: string] }>()
</script>

<template>
  <SettingsGroup label="Kalimat pengumuman">
    <div class="space-y-2 p-3.5">
      <button
        v-for="item in presets"
        :key="item.label"
        type="button"
        class="flex w-full items-start gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors"
        :class="template === item.template ? 'border-brand bg-brand-soft/40' : 'border-hairline hover:bg-raised/40'"
        @click="emit('preset', item.template)"
      >
        <span
          class="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border"
          :class="template === item.template ? 'border-brand bg-brand text-white' : 'border-hairline'"
        >
          <Check v-if="template === item.template" class="size-3" />
        </span>
        <span class="min-w-0 flex-1">
          <span class="block text-[12.5px] font-medium">{{ item.label }}</span>
          <span class="mt-0.5 block font-mono text-[10.5px] text-muted-foreground">{{ item.template }}</span>
        </span>
      </button>

      <div class="pt-1">
        <label class="micro-label mb-1.5 block" for="template">Template kustom</label>
        <Input id="template" v-model="template" class="font-mono text-[12.5px]" />
        <p class="mt-1.5 text-[10.5px] leading-4 text-muted-foreground">
          Token: <code class="font-mono">{amount}</code>,
          <code class="font-mono">{amount_only}</code>,
          <code class="font-mono">{source}</code>,
          <code class="font-mono">{sender}</code>.
        </p>
      </div>
    </div>

    <div class="flex items-center justify-between gap-3 border-t border-hairline px-4 py-3">
      <div>
        <p class="text-[12.5px] font-medium">Sebutkan “rupiah”</p>
        <p class="mt-0.5 text-[11px] text-muted-foreground">Lima puluh ribu rupiah.</p>
      </div>
      <ToggleSwitch v-model="withRupiah" label="Sebut rupiah" />
    </div>

    <div class="flex items-center justify-between gap-3 border-t border-hairline px-4 py-3">
      <div>
        <p class="text-[12.5px] font-medium">Ulangi pengumuman</p>
        <p class="mt-0.5 text-[11px] text-muted-foreground">Berguna di ruang ramai.</p>
      </div>
      <div class="flex gap-1 rounded-lg bg-raised/60 p-1">
        <button
          v-for="count in [1, 2]"
          :key="count"
          type="button"
          class="rounded-md px-2.5 py-1 text-[11.5px] font-medium transition-colors"
          :class="repeat === count ? 'bg-surface text-foreground shadow-sm' : 'text-muted-foreground'"
          @click="repeat = count"
        >
          {{ count }}×
        </button>
      </div>
    </div>
  </SettingsGroup>
</template>
