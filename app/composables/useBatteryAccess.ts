import { toast } from 'vue-sonner'
import { openBatterySettings, rebindListener } from '~/lib/native'

const open = ref(false)

export function useBatteryAccess() {
  const { status, refreshStatus } = useApp()

  function show() {
    open.value = true
    void refreshStatus()
  }

  function hide() {
    open.value = false
  }

  async function batterySaver() {
    const opened = await openBatterySettings()
    if (!opened) toast.error('Setelan baterai tidak bisa dibuka.')
  }

  async function recheck() {
    await refreshStatus()
    if (status.value.listenerEnabled && !status.value.serviceConnected) {
      await rebindListener()
      await refreshStatus()
    }
    if (status.value.batteryExempt) toast.success('Optimasi baterai sudah dilewati')
    else toast.message('Pengecualian optimasi belum aktif.')
  }

  return { open, show, hide, batterySaver, recheck }
}
