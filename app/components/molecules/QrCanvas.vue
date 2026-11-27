<script setup lang="ts">
import QRCode from 'qrcode'

const props = withDefaults(
  defineProps<{
    payload: string
    caption?: string
    tone?: 'light' | 'dark'
  }>(),
  { tone: 'light' }
)

const canvas = ref<HTMLCanvasElement | null>(null)
const error = ref<string | null>(null)
const ready = ref(false)

async function render() {
  if (!canvas.value || !props.payload) return
  try {
    error.value = null
    ready.value = false
    await QRCode.toCanvas(canvas.value, props.payload, {
      width: 1024,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: props.tone === 'light' ? '#17181A' : '#F4F1EA',
        light: props.tone === 'light' ? '#FFFFFF' : '#121316',
      },
    })
    // `qrcode` writes the pixel buffer size as inline styles, which would make
    // the canvas overflow its container. Keep the 1024px buffer for export but
    // let CSS scale the visible element.
    canvas.value.style.width = '100%'
    canvas.value.style.height = '100%'
    ready.value = true
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : 'Gagal membuat QR.'
  }
}

function toDataUrl(): string {
  if (!canvas.value) return ''
  return canvas.value.toDataURL('image/png')
}

defineExpose({ toDataUrl, render })

watch(() => props.payload, () => void render(), { flush: 'post' })
watch(() => props.tone, () => void render(), { flush: 'post' })
onMounted(() => void render())
</script>

<template>
  <div class="w-full">
    <div
      class="relative mx-auto aspect-square w-full overflow-hidden rounded-lg"
      :class="props.tone === 'light' ? 'bg-white' : 'bg-[#121316]'"
    >
      <canvas ref="canvas" class="block h-full w-full" role="img" aria-label="Kode QRIS pembayaran" />
      <div v-if="!ready" class="absolute inset-0 grid place-items-center bg-inherit">
        <span class="text-[12px] text-muted-foreground">Menyiapkan QR…</span>
      </div>
    </div>
    <p v-if="error" class="mt-2 text-center text-[12px] text-danger">{{ error }}</p>
    <p v-else-if="props.caption" class="mt-2.5 text-center text-[11.5px] leading-4 text-muted-foreground">
      {{ props.caption }}
    </p>
  </div>
</template>
