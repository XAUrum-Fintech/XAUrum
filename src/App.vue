<template>
  <RouterView />
  <Footer />
  <ConsentBanner />
</template>

<script setup>
import ConsentBanner from './components/ConsentBanner.vue'
import Footer from './components/Footer.vue'
</script>
