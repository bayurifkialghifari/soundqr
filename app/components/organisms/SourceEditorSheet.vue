<script setup lang="ts">
import { Check, ChevronRight } from '@lucide/vue'
import type { NotificationSource } from '~/lib/types'

type Draft = {
  templateId: string
  triggers: string
  excludes: string
  senders: string
  amountPattern: string
}

type DraftField = keyof Draft

defineProps<{
  editing: NotificationSource | null
  templates: Array<{ id: string; label: string }>
  draft: Draft
}>()

const open = defineModel<boolean>({ default: false })

const emit = defineEmits<{
  preset: [templateId: string]
  field: [key: DraftField, value: string]
  save: []
}>()

function text(value: string | number | null | undefined): string {
  return value == null ? '' : String(value)
}
</script>

<template>
  <SheetModal
    v-model="open"
    :title="editing ? 'Template ' + editing.label : 'Template'"
    description="Kata kunci dipisah koma. Pola pengirim satu per baris."
  >
    <div v-if="editing" class="space-y-4">
      <div>
        <label class="micro-label mb-1.5 block">Preset</label>
        <select
          :value="draft.templateId"
          class="h-10 w-full rounded-md border border-hairline bg-surface px-2.5 text-[13px]"
          @change="emit('preset', ($event.target as HTMLSelectElement).value)"
        >
          <option v-for="template in templates" :key="template.id" :value="template.id">
            {{ template.label }}
          </option>
        </select>
      </div>

      <div>
        <label class="micro-label mb-1.5 block">Kata kunci masuk</label>
        <Textarea
          :model-value="draft.triggers"
          rows="2"
          placeholder="diterima, masuk, berhasil"
          @update:model-value="emit('field', 'triggers', text($event))"
        />
      </div>

      <div>
        <label class="micro-label mb-1.5 block">Pengecualian</label>
        <Textarea
          :model-value="draft.excludes"
          rows="3"
          placeholder="keluar, promo, otp"
          @update:model-value="emit('field', 'excludes', text($event))"
        />
      </div>

      <div>
        <label class="micro-label mb-1.5 block">Pola pengirim (regex)</label>
        <Textarea
          :model-value="draft.senders"
          rows="2"
          class="font-mono text-[12px]"
          placeholder="dari\s+([A-Za-z][A-Za-z .'-]{1,40})"
          @update:model-value="emit('field', 'senders', text($event))"
        />
      </div>

      <div>
        <label class="micro-label mb-1.5 block">Pola nominal khusus (opsional)</label>
        <Input
          :model-value="draft.amountPattern"
          class="font-mono text-[12px]"
          placeholder="Total\s+Rp\s*([\d.]+)"
          @update:model-value="emit('field', 'amountPattern', text($event))"
        />
        <p class="mt-1 text-[10.5px] text-muted-foreground">
          Grup pertama dipakai sebagai nominal. Kosongkan untuk deteksi otomatis.
        </p>
      </div>

      <div class="flex gap-2">
        <Button variant="outline" size="sm" class="flex-1" @click="open = false">Batal</Button>
        <Button size="sm" class="flex-1" @click="emit('save')">
          <Check class="size-4" />
          Simpan
        </Button>
      </div>

      <NuxtLink
        :to="{ path: '/dev', query: { package: editing.package, template: draft.templateId } }"
        class="flex items-center justify-center gap-1 text-[11.5px] text-muted-foreground hover:text-foreground"
      >
        Uji template di simulator
        <ChevronRight class="size-3.5" />
      </NuxtLink>
    </div>
  </SheetModal>
</template>
