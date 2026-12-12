// Local-first single-page app: all data lives on the device (IndexedDB).
// Built as static files with `nuxt generate`, so it can be hosted anywhere
// or wrapped as a native iOS/Android app with Capacitor (see docs/APP_STORE.md).
// Deploy targets (see README "Deploying"):
//   default            → served at the domain root, normal URLs (also used inside the native apps)
//   NUXT_APP_BASE_URL  → e.g. "/esa-copilot/" for GitHub Pages project sites
//   HASH_ROUTER=1      → "#/receipts" style URLs, for static hosts without a single-page fallback
const base = process.env.NUXT_APP_BASE_URL || '/'

export default defineNuxtConfig({
  router: { options: { hashMode: process.env.HASH_ROUTER === '1' } },
  ssr: false,
  compatibilityDate: '2026-12-01',
  devtools: { enabled: false },
  modules: ['@nuxtjs/tailwindcss', '@nuxtjs/i18n'],
  tailwindcss: { cssPath: '~/assets/css/main.css' },
  app: {
    baseURL: base,
    // Not "_nuxt": some static hosts (GitHub Pages/Jekyll and some preview hosts) reserve or hide names starting with "_".
    buildAssetsDir: '/static/',
    head: {
      htmlAttrs: { lang: 'en' },
      title: 'ESA Copilot',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'description', content: 'Track education savings account receipts, budgets, deadlines and reimbursements. English and Spanish.' },
        { name: 'theme-color', content: '#0f766e' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
      ],
      link: [
        { rel: 'manifest', href: `${base}manifest.webmanifest` },
        { rel: 'icon', type: 'image/png', href: `${base}icons/icon-192.png` },
        { rel: 'apple-touch-icon', href: `${base}icons/icon-180.png` },
      ],
    },
  },
  i18n: {
    locales: [
      { code: 'en', language: 'en-US', name: 'English', file: 'en.json' },
      { code: 'es', language: 'es-US', name: 'Español', file: 'es.json' },
    ],
    defaultLocale: 'en',
    strategy: 'no_prefix',
    bundle: { optimizeTranslationDirective: false },
    detectBrowserLanguage: { useCookie: true, cookieKey: 'esa_locale', fallbackLocale: 'en' },
  },
  typescript: { strict: true },
})
