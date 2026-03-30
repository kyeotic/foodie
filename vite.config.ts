import { defineConfig } from 'vite'
import solidPlugin from 'vite-plugin-solid'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'node:path'

export default defineConfig({
  root: './src/client',
  publicDir: '../public',
  server: {
    port: 3000,
    proxy: {
      '/api': 'http://localhost:8787',
    },
  },
  build: {
    target: 'esnext',
    outDir: '../../dist/client',
    emptyOutDir: true,
    rollupOptions: {
      input: path.join(__dirname, 'src/client/index.html'),
    },
  },
  plugins: [
    solidPlugin(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Foodie',
        short_name: 'Foodie',
        description: 'Restaurant and place management app',
        theme_color: '#000000',
        background_color: '#ffffff',
        display: 'standalone',
        icons: [
          {
            src: 'foodie-48x48.png',
            sizes: '48x48',
            type: 'image/png',
          },
          {
            src: 'foodie-xhdpi.png',
            sizes: '96x96',
            type: 'image/png',
          },
          {
            src: 'apple-touch-icon.png',
            sizes: '180x180',
            type: 'image/png',
          },
          {
            src: 'foodie-xxxhdpi.png',
            sizes: '192x192',
            type: 'image/png',
          },
        ],
      },
    }),
  ],
})
