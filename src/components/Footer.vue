<template>
  <footer class="bg-white">
    <div class="container-x pt-14 pb-10">
      <div class="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-10">
        <div class="col-span-2 min-w-0">
          <RouterLink to="/" class="flex w-fit">
            <BrandLogo :mark-size="27" :word-size="22" :sub-size="10" />
          </RouterLink>
          <p class="mt-3.5 text-[13px] leading-[1.6] text-[var(--fg-4)]">
            <span class="block" data-testid="footer-legal-name">{{ siteDetails.legalName }}</span>
            <span v-if="siteDetails.cin" class="block" data-testid="footer-cin">CIN {{ siteDetails.cin }}</span>
            <span v-if="siteDetails.registeredAddress" class="block" data-testid="footer-address">Registered address: {{ siteDetails.registeredAddress }}</span>
          </p>
        </div>

        <div class="flex flex-col gap-2.5 text-sm">
          <h2 class="text-xs font-bold tracking-[0.14em] text-[var(--fg-1)]">PRODUCTS</h2>
          <RouterLink v-for="product in footerProducts" :key="product.key" :to="product.path" class="text-[var(--fg-3)] transition-colors hover:text-primary-800">{{ product.name }}</RouterLink>
        </div>

        <div class="flex flex-col gap-2.5 text-sm">
          <h2 class="text-xs font-bold tracking-[0.14em] text-[var(--fg-1)]">COMPANY</h2>
          <SectionLink to="/#company" class="text-[var(--fg-3)] transition-colors hover:text-primary-800">About</SectionLink>
          <RouterLink to="/company" class="text-[var(--fg-3)] transition-colors hover:text-primary-800">Company details</RouterLink>
          <SectionLink to="/#security" class="text-[var(--fg-3)] transition-colors hover:text-primary-800">Security</SectionLink>
          <RouterLink to="/support" class="text-[var(--fg-3)] transition-colors hover:text-primary-800">Support</RouterLink>
        </div>

        <div v-if="showConsumerApp" class="flex flex-col gap-2.5 text-sm" data-testid="footer-legal">
          <h2 class="text-xs font-bold tracking-[0.14em] text-[var(--fg-1)]">LEGAL</h2>
          <a v-for="link in legalLinks" :key="link.href" :href="link.href" class="text-[var(--fg-3)] transition-colors hover:text-primary-800">{{ link.label }}</a>
        </div>

        <div class="flex flex-col gap-2.5 text-sm">
          <h2 class="text-xs font-bold tracking-[0.14em] text-[var(--fg-1)]">CONTACT US</h2>
          <a :href="`mailto:${contactEmail}`" class="text-[var(--fg-3)] transition-colors hover:text-primary-800">{{ contactEmail }}</a>
          <a :href="`mailto:${supportEmail}`" class="text-[var(--fg-3)] transition-colors hover:text-primary-800">{{ supportEmail }}</a>
        </div>
      </div>

      <div class="mt-10 border-t border-[var(--border-1)] pt-6 text-[13px] text-[var(--fg-4)]">
        &copy; {{ currentYear }} {{ siteDetails.legalName }}. All rights reserved. Prices in sample screens are illustrative, not live rates.
        <button v-if="measurementId" type="button" class="ml-1 underline transition-colors hover:text-primary-800" data-testid="consent-settings" @click="openConsentChoice">Cookie settings</button>
      </div>
    </div>
  </footer>
</template>

<script setup>
import BrandLogo from '@/components/BrandLogo.vue'
import SectionLink from '@/components/SectionLink.vue'
import { contactEmail, supportEmail } from '@/data/contactSettings'
import { measurementId, openConsentChoice } from '@/lib/analytics'
import { products } from '@/data/products'
import { siteDetails } from '@/data/siteDetails'
import { showConsumerApp } from '@/data/siteFlags'

const currentYear = new Date().getFullYear()
const footerProducts = products

// The orob app's own policies. Privacy and terms live on orob.app; the account deletion page is a static page of this
// site outside the app, so these are plain links, not router links.
const legalLinks = [
  { label: 'orob privacy policy', href: 'https://orob.app/privacy' },
  { label: 'orob terms', href: 'https://orob.app/terms' },
  { label: 'Delete your orob account', href: '/orob/delete-account/' },
]
</script>
