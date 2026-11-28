<script setup lang="ts">
const {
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

const merchantName = computed(() => primary.value?.label || 'Belum ada QRIS')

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

    <div class="mt-4 px-5 md:px-8">
      <div
        class="space-y-3 md:grid md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] md:items-start md:gap-5 md:space-y-0"
      >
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

        <div class="space-y-3">
          <CashierNotice
            :platform="status.platform"
            :listener-enabled="status.listenerEnabled"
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
        </div>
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
