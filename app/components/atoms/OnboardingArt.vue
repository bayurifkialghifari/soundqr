<script setup lang="ts">
withDefaults(defineProps<{ name: 'sound' | 'notifications' | 'qris' }>(), {})
</script>

<template>
  <svg viewBox="0 0 240 220" fill="none" class="block" role="presentation" aria-hidden="true">
    <circle cx="120" cy="106" r="88" fill="#0b5aa0" opacity="0.5" />
    <circle cx="120" cy="106" r="69" fill="#1169b1" opacity="0.32" />

    <!-- Shared greenery -->
    <g fill="#4aae6d">
      <path d="M78 90c-15-2-25-12-28-27 15 0 25 9 30 21z" />
      <path d="M162 90c15-2 25-12 28-27-15 0-25 9-30 21z" />
    </g>
    <g fill="#7fce91">
      <path d="M70 108c-13 1-22-4-27-15 12-2 21 1 27 9z" />
      <path d="M170 108c13 1 22-4 27-15-12-2-21 1-27 9z" />
    </g>

    <!-- Shared coins -->
    <g>
      <circle cx="51" cy="62" r="11.5" fill="#f6b73c" />
      <circle cx="51" cy="62" r="7" stroke="#d99a24" stroke-width="2" />
      <text
        x="51"
        y="65.5"
        text-anchor="middle"
        font-family="system-ui, sans-serif"
        font-size="7"
        font-weight="800"
        fill="#a96f12"
      >
        Rp
      </text>
      <circle cx="189" cy="64" r="9.5" fill="#f6b73c" />
      <circle cx="189" cy="64" r="5.5" stroke="#d99a24" stroke-width="1.8" />
      <circle cx="202" cy="118" r="6" fill="#f6b73c" />
      <circle cx="39" cy="130" r="5" fill="#f6b73c" />
    </g>

    <!-- Sparkles -->
    <g fill="#ffd166">
      <path d="M70 26l1.8 4.4L76 32l-4.2 1.6L70 38l-1.8-4.4L64 32l4.2-1.6z" />
      <path d="M192 34l1.4 3.4 3.6 1.4-3.6 1.4-1.4 3.4-1.4-3.4-3.6-1.4 3.6-1.4z" />
      <path d="M200 158l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z" />
    </g>
    <circle cx="58" cy="174" r="3.2" fill="#7fce91" />

    <!-- QRIS card -->
    <g v-if="name === 'qris'">
      <rect x="68" y="42" width="104" height="132" rx="14" fill="#ffffff" />
      <text
        x="120"
        y="68"
        text-anchor="middle"
        font-family="system-ui, sans-serif"
        font-size="18"
        font-weight="800"
        letter-spacing="0.3"
        fill="#0f172a"
      >
        QRIS
      </text>
      <text
        x="163"
        y="63"
        text-anchor="end"
        font-family="system-ui, sans-serif"
        font-size="6.4"
        font-weight="800"
        fill="#dc2626"
      >
        GPN
      </text>
      <text
        x="120"
        y="79"
        text-anchor="middle"
        font-family="system-ui, sans-serif"
        font-size="4.6"
        font-weight="600"
        fill="#64748b"
      >
        QR Code Standar Pembayaran Nasional
      </text>

      <g fill="#0f172a">
        <rect x="80" y="87" width="17" height="17" rx="3" />
        <rect x="83.5" y="90.5" width="10" height="10" rx="2" fill="#ffffff" />
        <rect x="86" y="93" width="5" height="5" rx="1" />

        <rect x="143" y="87" width="17" height="17" rx="3" />
        <rect x="146.5" y="90.5" width="10" height="10" rx="2" fill="#ffffff" />
        <rect x="149" y="93" width="5" height="5" rx="1" />

        <rect x="80" y="142" width="17" height="17" rx="3" />
        <rect x="83.5" y="145.5" width="10" height="10" rx="2" fill="#ffffff" />
        <rect x="86" y="148" width="5" height="5" rx="1" />

        <rect x="103" y="89" width="4" height="4" rx="0.9" />
        <rect x="117" y="89" width="4" height="4" rx="0.9" />
        <rect x="131" y="89" width="4" height="4" rx="0.9" />
        <rect x="110" y="96" width="4" height="4" rx="0.9" />
        <rect x="124" y="96" width="4" height="4" rx="0.9" />
        <rect x="138" y="96" width="4" height="4" rx="0.9" />
        <rect x="103" y="103" width="4" height="4" rx="0.9" />
        <rect x="110" y="103" width="4" height="4" rx="0.9" />
        <rect x="117" y="103" width="4" height="4" rx="0.9" />
        <rect x="124" y="103" width="4" height="4" rx="0.9" />
        <rect x="131" y="103" width="4" height="4" rx="0.9" />
        <rect x="145" y="103" width="4" height="4" rx="0.9" />
        <rect x="103" y="110" width="4" height="4" rx="0.9" />
        <rect x="117" y="110" width="4" height="4" rx="0.9" />
        <rect x="131" y="110" width="4" height="4" rx="0.9" />
        <rect x="145" y="110" width="4" height="4" rx="0.9" />
        <rect x="110" y="117" width="4" height="4" rx="0.9" />
        <rect x="124" y="117" width="4" height="4" rx="0.9" />
        <rect x="138" y="117" width="4" height="4" rx="0.9" />
        <rect x="103" y="124" width="4" height="4" rx="0.9" />
        <rect x="110" y="124" width="4" height="4" rx="0.9" />
        <rect x="117" y="124" width="4" height="4" rx="0.9" />
        <rect x="124" y="124" width="4" height="4" rx="0.9" />
        <rect x="131" y="124" width="4" height="4" rx="0.9" />
        <rect x="138" y="124" width="4" height="4" rx="0.9" />
        <rect x="145" y="124" width="4" height="4" rx="0.9" />
        <rect x="110" y="131" width="4" height="4" rx="0.9" />
        <rect x="124" y="131" width="4" height="4" rx="0.9" />
        <rect x="145" y="131" width="4" height="4" rx="0.9" />
        <rect x="103" y="138" width="4" height="4" rx="0.9" />
        <rect x="117" y="138" width="4" height="4" rx="0.9" />
        <rect x="131" y="138" width="4" height="4" rx="0.9" />
        <rect x="110" y="145" width="4" height="4" rx="0.9" />
        <rect x="124" y="145" width="4" height="4" rx="0.9" />
        <rect x="138" y="145" width="4" height="4" rx="0.9" />
        <rect x="103" y="152" width="4" height="4" rx="0.9" />
        <rect x="117" y="152" width="4" height="4" rx="0.9" />
        <rect x="131" y="152" width="4" height="4" rx="0.9" />
        <rect x="145" y="152" width="4" height="4" rx="0.9" />
      </g>
    </g>

    <!-- Phone with sound -->
    <g v-else-if="name === 'sound'">
      <rect x="88" y="32" width="64" height="130" rx="15" fill="#ffffff" />
      <rect x="94" y="44" width="52" height="106" rx="9" fill="#eef7f6" />
      <rect x="98" y="52" width="44" height="26" rx="7" fill="#ffffff" />
      <circle cx="105" cy="60" r="3.2" fill="#16a34a" />
      <rect x="111" y="57" width="25" height="3" rx="1.5" fill="#cbd5e1" />
      <rect x="111" y="64" width="17" height="3" rx="1.5" fill="#e2e8f0" />
      <text
        x="120"
        y="103"
        text-anchor="middle"
        font-family="system-ui, sans-serif"
        font-size="7"
        font-weight="600"
        fill="#64748b"
      >
        Rp
      </text>
      <text
        x="120"
        y="117"
        text-anchor="middle"
        font-family="system-ui, sans-serif"
        font-size="14"
        font-weight="800"
        fill="#0f172a"
      >
        50.000
      </text>
      <rect x="102" y="128" width="36" height="4" rx="2" fill="#16a34a" opacity="0.18" />
      <rect x="102" y="136" width="24" height="4" rx="2" fill="#cbd5e1" opacity="0.6" />

      <g stroke="#ffffff" stroke-width="3.4" stroke-linecap="round">
        <path d="M159 77a21 21 0 0 1 0 30" />
        <path d="M169 67a34 34 0 0 1 0 50" />
      </g>
      <g stroke="#ffd166" stroke-width="3" stroke-linecap="round" opacity="0.9">
        <path d="M178 56l4-5M182 92l6 2M176 74l6-2" />
      </g>

      <circle cx="181" cy="146" r="12" fill="#ea580c" />
      <path
        d="M177 140h8v7l-5 5h-3z"
        fill="#ffffff"
        stroke="#ffffff"
        stroke-width="1.4"
        stroke-linejoin="round"
      />
    </g>

    <!-- Notifications -->
    <g v-else>
      <rect x="86" y="30" width="68" height="140" rx="16" fill="#ffffff" />
      <rect x="92" y="42" width="56" height="116" rx="10" fill="#eef7f6" />
      <path
        d="M120 62a14 14 0 0 1 14 14v10l5 7h-38l5-7V76a14 14 0 0 1 14-14z"
        fill="#0b4a8f"
      />
      <path d="M115 96a5 5 0 0 0 10 0" fill="#0b4a8f" />
      <circle cx="138" cy="63" r="6" fill="#ea580c" />
      <circle cx="138" cy="63" r="2.4" fill="#ffffff" />
      <rect x="102" y="108" width="36" height="5" rx="2.5" fill="#cbd5e1" />
      <rect x="102" y="118" width="26" height="5" rx="2.5" fill="#dbe7e5" />
      <rect x="102" y="132" width="36" height="14" rx="5" fill="#ffffff" />
      <circle cx="109" cy="139" r="2.6" fill="#16a34a" />
      <rect x="115" y="137" width="18" height="3.5" rx="1.7" fill="#cbd5e1" />

      <g>
        <path
          d="M46 120l17 7v15c0 11-8 19-17 23-9-4-17-12-17-23v-15z"
          fill="#16a34a"
        />
        <path
          d="M38 143l6 6 12-13"
          stroke="#ffffff"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>

      <g>
        <rect x="20" y="62" width="48" height="32" rx="10" fill="#ffffff" />
        <path d="M34 94l-2 8 9-8z" fill="#ffffff" />
        <rect x="30" y="72" width="28" height="4" rx="2" fill="#cbd5e1" />
        <rect x="30" y="81" width="18" height="4" rx="2" fill="#dbe7e5" />
      </g>

      <circle cx="196" cy="142" r="12" fill="#ea580c" />
      <path d="M191 136h10l-6 7h5l-8 9 2-6h-5z" fill="#ffffff" />
    </g>
  </svg>
</template>
