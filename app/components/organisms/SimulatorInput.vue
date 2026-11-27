<script setup lang="ts">
defineProps<{ templates: ReadonlyArray<string> }>()

const packageName = defineModel<string>('packageName', { required: true })
const templateId = defineModel<string>('templateId', { required: true })
const title = defineModel<string>('title', { required: true })
const text = defineModel<string>('text', { required: true })
const bigText = defineModel<string>('bigText', { required: true })
</script>

<template>
  <SettingsGroup label="Input">
    <div class="space-y-3 p-3.5">
      <div class="grid grid-cols-2 gap-2">
        <div>
          <label class="micro-label mb-1 block" for="pkg">Paket</label>
          <Input id="pkg" v-model="packageName" class="font-mono text-[12px]" />
        </div>
        <div>
          <label class="micro-label mb-1 block" for="tpl">Template</label>
          <select
            id="tpl"
            v-model="templateId"
            class="h-11 w-full rounded-md border border-input bg-surface px-2 text-[12px]"
          >
            <option v-for="item in templates" :key="item" :value="item">{{ item }}</option>
          </select>
        </div>
      </div>

      <div>
        <label class="micro-label mb-1 block" for="title">Judul</label>
        <Input id="title" v-model="title" />
      </div>

      <div>
        <label class="micro-label mb-1 block" for="body">Teks</label>
        <Textarea id="body" v-model="text" rows="3" />
      </div>

      <div>
        <label class="micro-label mb-1 block" for="big">Big text (opsional)</label>
        <Textarea id="big" v-model="bigText" rows="2" placeholder="Teks panjang notifikasi" />
      </div>
    </div>
  </SettingsGroup>
</template>
