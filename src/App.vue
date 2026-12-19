<template>
  <SkipLink />
  <Navigation :products-active="isProductPage" :contact-to="route.meta.contactBand ? '#contact' : '/#contact'" />
  <div id="content" tabindex="-1" class="focus:outline-none">
    <RouterView />
  </div>
  <Footer />
  <ConsentBanner />
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import ConsentBanner from './components/ConsentBanner.vue'
import Footer from './components/Footer.vue'
import Navigation from './components/Navigation.vue'
import SkipLink from './components/SkipLink.vue'

// One navigation bar for every page, so it can stay pinned to the top on phones.
const route = useRoute()
const isProductPage = computed(() => Boolean(route.meta.product))
</script>
