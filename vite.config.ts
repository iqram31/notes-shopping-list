import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  // Harus sama dengan nama repo, karena GitHub Pages menyajikan di /<nama-repo>/
  base: '/notes-shopping-list/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      workbox: { globPatterns: ['**/*.{js,css,html,png,woff2}'] },
      manifest: {
        name: 'Catatan Belanja',
        short_name: 'Belanja',
        description: 'Catat belanja dan bandingkan harga antar toko.',
        lang: 'id',
        display: 'standalone',
        background_color: '#f1f5f4',
        theme_color: '#08704a',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
