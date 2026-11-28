import { toast } from 'vue-sonner'
import { parseQris } from '~/lib/qris/parse'
import { pickQrisImage } from '~/lib/qris/scan'
import type { QrisProfile } from '~/lib/types'

export function useQrisProfiles() {
  const { profiles, refresh, addFromPayload, remove, makePrimary, quickDemo, updateDetails } =
    useQris()

  const addOpen = ref(false)
  const detailOpen = ref(false)
  const selected = ref<QrisProfile | null>(null)
  const confirmDelete = ref(false)
  const saving = ref(false)
  const uploading = ref(false)
  const scanError = ref<string | null>(null)
  const draftLabel = ref('')
  const draftPayload = ref('')
  const draftName = ref('')
  const draftCity = ref('')
  const editing = ref(false)
  const savingDetail = ref(false)
  const detailLabel = ref('')
  const detailName = ref('')
  const detailCity = ref('')

  const parsed = computed(() =>
    draftPayload.value.trim().length > 20 ? parseQris(draftPayload.value) : null
  )

  // Nama dan kota dari QRIS bisa sudah dipotong penerbit (25/15 karakter).
  watch(parsed, (value) => {
    if (!value) return
    draftName.value = value.merchantName
    draftCity.value = value.merchantCity
  })
  const detailParsed = computed(() =>
    selected.value ? parseQris(selected.value.payloadStatic) : null
  )

  async function init() {
    await refresh()
  }

  function openAdd() {
    draftLabel.value = ''
    draftPayload.value = ''
    draftName.value = ''
    draftCity.value = ''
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
        merchantName: draftName.value || undefined,
        merchantCity: draftCity.value || undefined,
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
    editing.value = false
    detailOpen.value = true
  }

  function startEdit() {
    if (!selected.value) return
    detailLabel.value = selected.value.label
    detailName.value = selected.value.merchantName
    detailCity.value = selected.value.merchantCity
    editing.value = true
  }

  function cancelEdit() {
    editing.value = false
  }

  async function saveDetails() {
    if (!selected.value) return
    const label = detailLabel.value.trim()
    if (!label) {
      toast.error('Nama tampilan wajib diisi.')
      return
    }

    const merchantName = detailName.value.trim()
    const merchantCity = detailCity.value.trim()
    savingDetail.value = true
    try {
      await updateDetails(selected.value.id, { label, merchantName, merchantCity })
      selected.value = { ...selected.value, label, merchantName, merchantCity }
      editing.value = false
      toast.success('Data QRIS diperbarui')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Gagal menyimpan perubahan.')
    } finally {
      savingDetail.value = false
    }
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
    draftName,
    draftCity,
    parsed,
    detailParsed,
    editing,
    savingDetail,
    detailLabel,
    detailName,
    detailCity,
    init,
    openAdd,
    upload,
    demo,
    save,
    openDetail,
    startEdit,
    cancelEdit,
    saveDetails,
    setPrimary,
    deleteProfile,
    copyPayload,
  }
}
