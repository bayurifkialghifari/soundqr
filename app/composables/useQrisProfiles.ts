import { toast } from 'vue-sonner'
import { parseQris } from '~/lib/qris/parse'
import { pickQrisImage } from '~/lib/qris/scan'
import type { QrisProfile } from '~/lib/types'

export function useQrisProfiles() {
  const { profiles, refresh, addFromPayload, remove, makePrimary, quickDemo } = useQris()

  const addOpen = ref(false)
  const detailOpen = ref(false)
  const selected = ref<QrisProfile | null>(null)
  const confirmDelete = ref(false)
  const saving = ref(false)
  const uploading = ref(false)
  const scanError = ref<string | null>(null)
  const draftLabel = ref('')
  const draftPayload = ref('')

  const parsed = computed(() =>
    draftPayload.value.trim().length > 20 ? parseQris(draftPayload.value) : null
  )
  const detailParsed = computed(() =>
    selected.value ? parseQris(selected.value.payloadStatic) : null
  )

  async function init() {
    await refresh()
  }

  function openAdd() {
    draftLabel.value = ''
    draftPayload.value = ''
    scanError.value = null
    addOpen.value = true
  }

  async function upload() {
    uploading.value = true
    scanError.value = null
    try {
      const result = await pickQrisImage()
      if (result.error) {
        scanError.value = result.error
        return
      }
      if (result.payload) {
        draftPayload.value = result.payload
        toast.success('QRIS terbaca')
      }
    } finally {
      uploading.value = false
    }
  }

  async function demo() {
    try {
      await quickDemo()
      await refresh()
      addOpen.value = false
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Gagal menambah demo.')
    }
  }

  async function save() {
    if (!parsed.value?.valid) {
      toast.error(parsed.value?.errors[0] ?? 'QRIS belum valid.')
      return
    }

    saving.value = true
    try {
      await addFromPayload(draftPayload.value, {
        label: draftLabel.value || undefined,
        source: 'upload',
      })
      await refresh()
      addOpen.value = false
      toast.success('QRIS disimpan')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'QRIS gagal disimpan.')
    } finally {
      saving.value = false
    }
  }

  function openDetail(profile: QrisProfile) {
    selected.value = profile
    confirmDelete.value = false
    detailOpen.value = true
  }

  async function setPrimary(profile: QrisProfile) {
    await makePrimary(profile.id)
    await refresh()
    toast.success(`${profile.label} jadi QRIS utama`)
  }

  async function deleteProfile() {
    if (!selected.value) return
    if (!confirmDelete.value) {
      confirmDelete.value = true
      return
    }
    await remove(selected.value.id)
    detailOpen.value = false
    selected.value = null
    await refresh()
    toast.success('QRIS dihapus')
  }

  async function copyPayload() {
    if (!selected.value) return
    try {
      await navigator.clipboard.writeText(selected.value.payloadStatic)
      toast.success('Payload disalin')
    } catch {
      toast.error('Gagal menyalin.')
    }
  }

  return {
    profiles,
    addOpen,
    detailOpen,
    selected,
    confirmDelete,
    saving,
    uploading,
    scanError,
    draftLabel,
    draftPayload,
    parsed,
    detailParsed,
    init,
    openAdd,
    upload,
    demo,
    save,
    openDetail,
    setPrimary,
    deleteProfile,
    copyPayload,
  }
}
