// The site's pages: address, title and description. The router uses this in the browser, and the build (vite.config.js) uses it
// to write each page's own HTML file, the sitemap and the 404 page. It runs in Node too, so it must not read import.meta.env
// or use '@/' imports.
export const defaultSiteUrl = 'https://xaurum.in'
export const siteName = 'Xaurum Fintech'
export const legalName = 'Xaurum Fintech Private Limited'
export const shareImage = { path: '/og-image.png', width: 1200, height: 630, alt: "Xaurum Fintech. Software for India's gold and silver trade." }

const appStoreUrl = 'https://apps.apple.com/app/id6768894477'
const googlePlayUrl = 'https://play.google.com/store/apps/details?id=com.orob.mobile'

function nameList(names, conjunction) {
  return `${names.slice(0, -1).join(', ')} ${conjunction} ${names.at(-1)}`
}

export function sitePages({ showConsumerApp = true } = {}) {
  const productNames = [...(showConsumerApp ? ['orob'] : []), 'orob Desk', 'orob Sync']
  return [
    {
      path: '/',
      name: 'home',
      title: "Software for India's gold and silver trade | Xaurum Fintech",
      description: "Software for India's gold and silver trade, for bullions, jewellers, wholesalers, manufacturers and retailers. The orob family from Xaurum Fintech: live rates, branded trading platforms and books in sync with Tally.",
    },
    ...(showConsumerApp
      ? [
          {
            path: '/orob',
            name: 'orob',
            title: 'orob | Xaurum Fintech',
            description: 'One app to compare live gold and silver rates across bullions, with short market-mover updates that explain why prices moved.',
            app: { name: 'orob', stores: [appStoreUrl, googlePlayUrl] },
          },
        ]
      : []),
    {
      path: '/orob-desk',
      name: 'orob-desk',
      title: 'orob Desk | Xaurum Fintech',
      description: "A trading platform on the web and in a dedicated app, under your bullion's name. Stream your rates, take customer orders and manage your book.",
    },
    {
      path: '/orob-sync',
      name: 'orob-sync',
      title: 'orob Sync | Xaurum Fintech',
      description: 'orob Sync connects the Tally Prime books you already keep to the cloud and keeps them in sync, so your accounts team never keys an entry in twice.',
    },
    {
      path: '/company',
      name: 'company',
      title: 'Company | Xaurum Fintech',
      description: 'About Xaurum Fintech Private Limited and how to reach us.',
    },
    {
      path: '/support',
      name: 'support',
      title: 'Support | Xaurum Fintech',
      description: `Get help with ${nameList(productNames, 'or')}.`,
    },
  ]
}

export const notFoundPage = {
  title: 'Page not found | Xaurum Fintech',
  description: 'The page you are looking for could not be found.',
}

export function pageUrl(siteUrl, path) {
  return `${siteUrl.replace(/\/+$/, '')}${path}`
}
