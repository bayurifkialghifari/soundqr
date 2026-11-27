<template>
  <div class="flex flex-1 flex-col">
    <div class="relative flex items-center justify-center px-5 pt-2 pb-8">
      <slot name="hero" />
    </div>

    <div
      class="flex flex-1 flex-col rounded-t-[2rem] bg-surface px-5 pt-6 pb-[calc(2rem+env(safe-area-inset-bottom))] shadow-[0_-16px_34px_-28px_rgba(7,40,80,0.55)]"
    >
      <div class="flex-1">
        <slot />
      </div>
      <div class="pt-5">
        <slot name="footer" />
      </div>
    </div>
  </div>
</template>
