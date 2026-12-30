import { CHURCH_ADDRESS } from './app/utils/officialContact'

export default defineNuxtConfig({
  modules: ['@nuxt/eslint', '@nuxt/ui', '@pinia/nuxt', '@vite-pwa/nuxt'],
  devtools: { enabled: true },
  app: {
    head: {
      titleTemplate: '%s · CEDA',
      // O teclado virtual encolhe a página, então gavetas e barras fixas sobem junto.
      viewport: 'width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content',
      meta: [
        { name: 'description', content: 'Comunidade, agenda e cuidado em um só lugar.' }
      ]
    }
  },
  css: ['~/assets/css/main.css'],
  runtimeConfig: {
    // Server-only. Never prefix this value with NUXT_PUBLIC_.
    supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
    // Server-only provider selector. Delivery is intentionally disabled until
    // a server-side adapter and its provider credentials are configured.
    pushProvider: process.env.PUSH_PROVIDER || 'unconfigured',
    public: {
      storeQuickEntryEnabled: process.env.NUXT_PUBLIC_STORE_QUICK_ENTRY_ENABLED || 'false',
      supabaseUrl: process.env.NUXT_PUBLIC_SUPABASE_URL || '',
      supabasePublishableKey: process.env.NUXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || '',
      galleryUrl: process.env.NUXT_PUBLIC_GALLERY_URL || '',
      galleryProvider: process.env.NUXT_PUBLIC_GALLERY_PROVIDER || 'web',
      churchWebsiteUrl: process.env.NUXT_PUBLIC_CHURCH_WEBSITE_URL || 'https://ceda-app-beige.vercel.app',
      instagramUrl: process.env.NUXT_PUBLIC_INSTAGRAM_URL || 'https://www.instagram.com/igrejaceda/',
      youtubeUrl: process.env.NUXT_PUBLIC_YOUTUBE_URL || 'https://www.youtube.com/@IgrejaCEDA',
      churchAddress: process.env.NUXT_PUBLIC_CHURCH_ADDRESS || CHURCH_ADDRESS,
      churchPhone: process.env.NUXT_PUBLIC_CHURCH_PHONE || '',
      churchWhatsapp: process.env.NUXT_PUBLIC_CHURCH_WHATSAPP || '',
      churchEmail: process.env.NUXT_PUBLIC_CHURCH_EMAIL || '',
      churchMapUrl: process.env.NUXT_PUBLIC_CHURCH_MAP_URL || ''
    }
  },
  compatibilityDate: '2026-06-30',
  eslint: {
    config: {
      stylistic: { commaDangle: 'never', braceStyle: '1tbs' }
    }
  },
  pwa: {
    // Do not replace a running version in the background. The app presents an
    // explicit update action so members can finish what they are doing first.
    registerType: 'prompt',
    manifest: {
      name: 'CEDA',
      short_name: 'CEDA',
      lang: 'pt-BR',
      description: 'Comunidade, agenda e cuidado da igreja.',
      theme_color: '#f7f6f3',
      background_color: '#f7f6f3',
      display: 'standalone',
      start_url: '/inicio',
      icons: [
        { src: '/icons/ceda-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: '/icons/ceda-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: '/icons/ceda-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
      ]
    },
    workbox: {
      navigateFallback: '/',
      globPatterns: ['**/*.{js,css,html,ico,jpg,jpeg,png,webp,svg,woff2}'],
      globIgnores: ['**/ceda-logo.png']
    },
    devOptions: { enabled: false }
  }
})
