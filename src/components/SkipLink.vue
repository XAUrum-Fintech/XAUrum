<template>
  <a
    href="#content"
    class="fixed top-3 left-3 z-[60] -translate-y-24 rounded-lg bg-white px-4 py-2.5 text-sm font-bold text-secondary-900 shadow-lg focus:translate-y-0"
    data-testid="skip-link"
    @click.prevent="skip"
  >Skip to content</a>
</template>

<script setup>
// Lets keyboard and screen-reader users jump past the navigation to the page itself.
// Moves focus by hand so the router does not treat "#content" as a section link.
function skip() {
  document.getElementById('content')?.focus()
}
</script>
