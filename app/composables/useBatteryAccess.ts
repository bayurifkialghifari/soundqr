import { toast } from 'vue-sonner'
import {
  openAutostartSettings,
  openBatterySettings,
  rebindListener,
  requestBatteryExemption,
} from '~/lib/native'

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

  async function autostart() {
    const opened = await openAutostartSettings()
    if (!opened) toast.error('Setelan autostart tidak bisa dibuka.')
  }

  async function recheck() {
    await refreshStatus()
    if (status.value.listenerEnabled && !status.value.serviceConnected) {
      await rebindListener()
      await refreshStatus()
    }
    if (status.value.batteryOptimized) toast.success('Status baterai sudah aman')
    else toast.message('Masih ada batasan. Ikuti langkah di atas.')
  }

  return { open, show, hide, exempt, batterySaver, autostart, recheck }
}
