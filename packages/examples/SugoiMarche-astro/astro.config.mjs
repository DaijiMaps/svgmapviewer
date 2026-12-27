import cloudflare from '@astrojs/cloudflare'
import react from '@astrojs/react'
// @ts-check
import { AstroPWAIntegration } from '@vite-pwa/astro'
import { defineConfig } from 'astro/config'

// https://astro.build/config
export default defineConfig({
  integrations: [
    react(),
    AstroPWAIntegration({
      manifest: false,
      registerType: 'autoUpdate',
      generateSW: {
        globDirectory: 'dist',
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
        globStrict: false,
        clientsClaim: true,
        skipWaiting: true,
      },
      devOptions: {
        enabled: false,
        type: 'module',
      },
    }),
  ],
  adapter: cloudflare(),
})
