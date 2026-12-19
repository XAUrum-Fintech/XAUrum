import { createRouter, createWebHistory } from 'vue-router'
import { showConsumerApp } from '@/data/siteFlags'
import { applyPageHead } from '@/seo/clientHead'
import { notFoundPage, sitePages } from '@/seo/pages'

const pageComponents = {
  home: () => import('@/pages/HomePage.vue'),
  orob: () => import('@/pages/OrobPage.vue'),
  'orob-desk': () => import('@/pages/OrobDeskPage.vue'),
  'orob-sync': () => import('@/pages/OrobSyncPage.vue'),
  company: () => import('@/pages/CompanyPage.vue'),
  support: () => import('@/pages/SupportPage.vue'),
}

const productPages = ['orob', 'orob-desk', 'orob-sync']
// Pages with their own enquiry band (#contact); every other page sends "Book a demo" to the home page form.
const contactBandPages = ['orob-desk', 'orob-sync']

// Titles and descriptions live in src/seo/pages.js, which the build also reads to write each page's HTML head.
export const routes = [
  ...sitePages({ showConsumerApp }).map((page) => ({
    path: page.path,
    name: page.name,
    component: pageComponents[page.name],
    meta: {
      title: page.title,
      description: page.description,
      indexable: true,
      product: productPages.includes(page.name),
      contactBand: contactBandPages.includes(page.name),
    },
  })),
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/pages/NotFoundPage.vue'),
    meta: { ...notFoundPage },
  },
]

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

// On phones the navigation is pinned to the top (see Navigation.vue), so a section must stop below it.
export const pinnedNavHeight = 72

export function pinnedNavOffset() {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 899px)').matches ? pinnedNavHeight : 0
}

// Section links ("/#contact") scroll to their section; on a first load or a page change the section
// only exists once the lazily loaded page has rendered, so wait a moment before scrolling.
export function scrollBehavior(to, from, savedPosition) {
  if (savedPosition) {
    return savedPosition
  }
  if (!to.hash) {
    return { top: 0 }
  }
  const samePage = from.matched.length > 0 && to.path === from.path
  const offset = pinnedNavOffset()
  const target = { el: to.hash, ...(offset ? { top: offset } : {}), behavior: samePage && !prefersReducedMotion() ? 'smooth' : 'auto' }
  if (samePage) {
    return target
  }
  return new Promise((resolve) => {
    setTimeout(() => resolve(target), 300)
  })
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior,
})

router.beforeEach((to) => {
  applyPageHead(to.meta, to.path, { indexable: Boolean(to.meta.indexable) })
})

export default router
