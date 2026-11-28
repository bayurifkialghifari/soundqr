import { toast } from 'vue-sonner'
import { openBatterySettings, rebindListener, requestBatteryExemption } from '~/lib/native'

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

  async function exempt() {
    const granted = await requestBatteryExemption()
    await refreshStatus()
    if (granted) toast.success('Pengecualian baterai aktif')
    else toast.message('Pilih "Izinkan" di layar pengaturan.')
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

  return { open, show, hide, exempt, batterySaver, recheck }
}
