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
  sheetOpen,
  activeCharge,
  remainingLabel,
  themeIcon,
  quickAmounts,
  cycle,
  init,
  dispose,
  pushDigit,
  backspace,
  setAmount,
  clearAmount,
  setPresetFee,
  createCharge,
  openCharge,
  cancelActive,
  openNotificationAccess,
  refreshStatus,
} = useCashier()

onMounted(init)
onBeforeUnmount(dispose)
</script>

<template>
  <div>
    <AppHeader title="Kasir" eyebrow="SoundQR" subtitle="Nominal masuk, langsung diumumkan.">
      <template #actions>
        <button
          type="button"
          class="grid size-9 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-raised"
          aria-label="Ganti tema"
          @click="cycle"
        >
          <component :is="themeIcon" class="size-[18px]" />
        </button>
      </template>
    </AppHeader>

    <div class="px-5">
      <BentoGrid>
        <CashierSummary :total="today.total" :count="today.count" />

        <CashierNotice
          :platform="status.platform"
          :listener-enabled="status.listenerEnabled"
          :engine="settings.tts.engine"
          @open="openNotificationAccess"
          @refresh="refreshStatus"
        />

        <CashierAmountPad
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

        <CashierPendingCharges
          :primary="primary"
          :charges="pendingCharges"
          @open="openCharge"
        />

        <CashierRecent :transactions="recent" />
      </BentoGrid>

      <div class="mt-4 flex items-start gap-2 px-1 pb-2 text-[11px] leading-4 text-muted-foreground">
        <CircleQuestionMark class="mt-px size-3.5 shrink-0" />
        <p>
          QRIS dinamis dibuat lokal dan bukan bukti pembayaran. Pengumuman suara berasal dari
          notifikasi aplikasi pembayaran.
        </p>
      </div>
    </div>

    <QrisPaymentSheet
      v-model="sheetOpen"
      :charge="activeCharge"
      :remaining-label="remainingLabel"
      @cancel="cancelActive"
    />

    <FeeSheet
      v-model="feeOpen"
      :fee-type="feeType"
      :fee-value="feeValue"
      @select="setPresetFee"
    />
  </div>
</template>
