<template>
  <section
    v-if="consent.bannerOpen"
    class="fixed inset-x-0 bottom-0 z-50 border-t border-[var(--border-1)] bg-white shadow-2xl"
    aria-labelledby="consent-heading"
    data-testid="consent-banner"
  >
    <div class="container-x flex flex-wrap items-center gap-x-8 gap-y-3 py-4">
      <div class="min-w-0 flex-1 basis-[28rem]">
        <h2 id="consent-heading" class="text-sm font-bold text-[var(--fg-1)]">Can we measure your visit?</h2>
        <p class="mt-1 text-[13px] leading-normal text-[var(--fg-3)]">With your consent we use Google Analytics cookies to count visits and see which pages and buttons are used. Nothing is collected unless you accept.</p>
      </div>
      <div class="flex gap-2.5">
        <button type="button" class="rounded-lg border border-[var(--border-1)] px-4 py-2.5 text-sm font-bold text-[var(--fg-1)] transition-colors hover:border-secondary-400" data-testid="consent-decline" @click="declineAnalytics">Decline</button>
        <button type="button" class="rounded-lg bg-secondary-900 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-secondary-800" data-testid="consent-accept" @click="acceptAnalytics">Accept</button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { acceptAnalytics, consent, declineAnalytics } from '@/lib/analytics'
</script>
