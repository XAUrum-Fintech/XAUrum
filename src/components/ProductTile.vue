<template>
  <div
    class="relative grid flex-none place-items-center"
    :class="mark === 'desk' ? 'bg-orob-desk' : 'bg-orob'"
    :style="{ width: px(size), height: px(size), borderRadius: px(radius) }"
    aria-hidden="true"
    :data-mark="mark"
  >
    <svg
      :width="markSize"
      :height="markSize"
      :viewBox="mark === 'desk' ? '140 92 540 540' : '136 113 540 540'"
      fill="none"
      stroke="#fff"
      stroke-width="22.7"
      stroke-linejoin="round"
      stroke-linecap="round"
      class="block"
    >
      <path :d="BARS" />
      <path v-if="mark === 'desk'" :d="SPARKLE" fill="#fff" stroke-width="8" data-testid="desk-sparkle" />
    </svg>
    <div
      v-if="badge"
      class="absolute grid place-items-center rounded-full bg-orob-badge text-secondary-900"
      :class="badgeOnDark ? 'border-2 border-secondary-900' : 'border-2 border-white'"
      :style="{ width: px(badgeSize), height: px(badgeSize), right: px(-badgeOffset), bottom: px(-badgeOffset) }"
    >
      <LucideIcon :name="badge" :size="badgeIconSize" :stroke-width="2.5" />
    </div>
  </div>
</template>

<script setup>
import LucideIcon from '@/components/LucideIcon.vue'

// The orob two-bar mark (7a, with rounded corners) drawn white on its app tile, as in the Orob repo's
// docs/design/orob-consumer/assets/logo masters. orob uses the peacock tile; orob Desk has its own mark,
// the same bars with a sparkle above the large bar on a Pine teal tile. orob Sync has no mark of its own,
// so it keeps the orob tile with a corner badge.
const BARS = 'M178.6 396.6L253.4 419.4Q262 422 262.6 431L267.4 507Q268 516 259.6 512.7L160.4 473.3Q152 470 154.1 461.2L167.9 402.8Q170 394 178.6 396.6Z M354.8 260.1L419.2 245.9Q428 244 435 249.7L629 406.3Q636 412 638.8 420.5L657.2 475.5Q660 484 651.5 486.9L556.5 519.1Q548 522 541.3 516L334.7 332Q328 326 330.4 317.3L343.6 270.7Q346 262 354.8 260.1Z M171.6 396.8L356 351 M260 423.6L396 386 M265.8 512.9L468 451 M553 440L635 412.7 M553 440L548.5 519.8 M378 294L553 440'
const SPARKLE = 'M612 196Q618 256 678 262Q618 268 612 328Q606 268 546 262Q606 256 612 196Z'

defineProps({
  mark: { type: String, default: 'orob' },
  size: { type: Number, default: 48 },
  radius: { type: Number, default: 12 },
  markSize: { type: Number, default: 30 },
  badge: { type: String, default: '' },
  badgeSize: { type: Number, default: 28 },
  badgeIconSize: { type: Number, default: 14 },
  badgeOffset: { type: Number, default: 7 },
  badgeOnDark: { type: Boolean, default: false },
})

const px = (value) => `${value}px`
</script>
