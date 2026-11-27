<script setup lang="ts">
withDefaults(defineProps<{ name: 'store' | 'money' | 'scan' }>(), {})
</script>

<template>
  <svg viewBox="0 0 48 48" fill="none" class="block size-11" role="presentation" aria-hidden="true">
    <template v-if="name === 'store'">
      <rect x="8" y="17" width="32" height="24" rx="4" fill="#f4fbfa" />
      <rect x="8" y="17" width="32" height="24" rx="4" stroke="#bfe4df" stroke-width="1.4" />
      <path d="M8 17h32l-3-7H11z" fill="#0f8f86" />
      <path d="M16 10l-2 7h7l1-7z" fill="#ffffff" opacity="0.85" />
      <path d="M30 10l-1 7h7l-2-7z" fill="#ffffff" opacity="0.85" />
      <path d="M8 17c0 2.8 2 5 4.8 5s4.7-2.2 4.7-5c0 2.8 2 5 4.8 5s4.7-2.2 4.7-5c0 2.8 2 5 4.8 5s4.7-2.2 4.7-5" stroke="#0b6f68" stroke-width="1.2" />
      <rect x="18" y="28" width="12" height="13" rx="2" fill="#ea580c" opacity="0.9" />
      <rect x="22" y="33" width="4" height="2" rx="1" fill="#ffffff" />
      <rect x="33" y="27" width="5" height="5" rx="1.5" fill="#ffd166" />
    </template>

    <template v-else-if="name === 'money'">
      <rect x="6" y="22" width="34" height="18" rx="3.5" fill="#e4f5ef" />
      <rect x="9" y="17" width="34" height="18" rx="3.5" fill="#bfe8d6" />
      <rect x="9" y="17" width="34" height="18" rx="3.5" stroke="#8fd3ba" stroke-width="1.2" />
      <circle cx="26" cy="26" r="5.4" fill="#ffffff" opacity="0.9" />
      <text
        x="26"
        y="28.6"
        text-anchor="middle"
        font-family="system-ui, sans-serif"
        font-size="6"
        font-weight="800"
        fill="#0f8f86"
      >
        Rp
      </text>
      <circle cx="38" cy="34" r="7" fill="#f6b73c" />
      <circle cx="38" cy="34" r="4.2" stroke="#d99a24" stroke-width="1.4" />
      <path d="M12 23h5M12 29h3" stroke="#7fc4a8" stroke-width="1.6" stroke-linecap="round" />
    </template>

    <template v-else>
      <rect x="10" y="8" width="22" height="32" rx="4.5" fill="#0f8f86" />
      <rect x="13" y="13" width="16" height="18" rx="2" fill="#ffffff" />
      <rect x="15.5" y="15.5" width="5" height="5" rx="1" fill="#0f172a" />
      <rect x="22" y="15.5" width="2.5" height="2.5" rx="0.6" fill="#0f172a" />
      <rect x="15.5" y="22" width="2.5" height="2.5" rx="0.6" fill="#0f172a" />
      <rect x="19.5" y="22" width="2.5" height="2.5" rx="0.6" fill="#0f172a" />
      <rect x="23.5" y="22" width="2.5" height="2.5" rx="0.6" fill="#0f172a" />
      <rect x="19.5" y="25.5" width="2.5" height="2.5" rx="0.6" fill="#0f172a" />
      <circle cx="31" cy="31" r="8.5" fill="#fff7ed" stroke="#ea580c" stroke-width="2.2" />
      <path d="M34.6 34.6l4 4" stroke="#ea580c" stroke-width="2.6" stroke-linecap="round" />
      <circle cx="31" cy="31" r="4.2" fill="#ffd166" opacity="0.8" />
    </template>
  </svg>
</template>
