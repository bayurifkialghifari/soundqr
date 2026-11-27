<script setup lang="ts">
import { CircleQuestionMark } from '@lucide/vue'

const {
  settings,
  status,
  today,
  primary,
  pendingCharges,
  recent,
  amount,
  feeType,
  feeValue,
  feeLabel,
  feeOpen,
  creating,
  themeIcon,
  quickAmounts,
  cycle,
  init,
  pushDigit,
  backspace,
  setAmount,
  clearAmount,
  setPresetFee,
  createCharge,
  openCharge,
  openNotificationAccess,
  refreshStatus,
} = useCashier()

const merchantName = computed(() => primary.value?.label || 'Kasir')

function showStatic() {
  if (primary.value) void navigateTo(`/qr/${primary.value.id}`)
  else void navigateTo('/setelan/qris')
}

function focusAmount() {
  document.getElementById('nominal')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

onMounted(init)
</script>

<template>
  <div>
    <CashierHero
      :total="today.total"
      :count="today.count"
      :merchant-name="merchantName"
      :has-profile="Boolean(primary)"
      :theme-icon="themeIcon"
      @theme="cycle"
      @show="showStatic"
      @amount="focusAmount"
    />

    <div class="mt-4 space-y-3 px-5">
      <CashierAmountPad
        id="nominal"
        :amount="amount"
        :fee-label="feeLabel"
        :disabled="creating"
        :quick-amounts="quickAmounts"
        @digit="pushDigit"
        @backspace="backspace"
        @preset="setAmount"
        @clear="clearAmount"
        @fee="feeOpen = true"
        @create="createCharge"
      />

      <CashierNotice
        :platform="status.platform"
        :listener-enabled="status.listenerEnabled"
        :engine="settings.tts.engine"
        @open="openNotificationAccess"
        @refresh="refreshStatus"
      />

      <div class="grid grid-cols-2 gap-2.5">
        <CashierPendingCharges
          :primary="primary"
          :charges="pendingCharges"
          @open="openCharge"
        />
      </div>

      <CashierRecent :transactions="recent" />

      <div class="flex items-start gap-2 px-1 pb-2 text-[11px] leading-4 text-muted-foreground">
        <CircleQuestionMark class="mt-px size-3.5 shrink-0" />
        <p>
          QRIS dinamis dibuat lokal dan bukan bukti pembayaran. Pengumuman suara berasal dari
          notifikasi aplikasi pembayaran.
        </p>
      </div>
    </div>

    <FeeSheet
      v-model="feeOpen"
      :fee-type="feeType"
      :fee-value="feeValue"
      @select="setPresetFee"
    />
  </div>
</template>
