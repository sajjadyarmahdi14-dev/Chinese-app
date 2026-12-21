import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

declare const process: {
  env: Record<string, string | undefined>;
};

const isCapacitor = Boolean(process.env.CAPACITOR_BUILD);
const base = isCapacitor
  ? './'
  : process.env.GITHUB_ACTIONS
    ? '/Chinese-app/'
    : '/';

export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      disable: isCapacitor,
      registerType: 'autoUpdate',
      // Only precache lightweight app-shell icons; large stroke/dict assets use runtime CacheFirst.
      includeAssets: ['favicon.svg', 'apple-touch-icon.png', 'pwa-192x192.png', 'pwa-512x512.png', 'maskable-icon-512.png'],
      manifest: {
        name: 'jellyling',
        short_name: 'jellyling',
        description:
          '100% Free, Offline-First gamified multi-language learning studio for Chinese, English, Persian, German, and French.',
        theme_color: '#58cc02',
        background_color: '#131f24',
        display: 'standalone',
        orientation: 'portrait',
        start_url: base,
        scope: base,
        icons: [
          {
            src: `${base}pwa-192x192.png`,
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: `${base}pwa-192x192.png`,
            sizes: '192x192',
            type: 'image/png',
            purpose: 'maskable',
          },
          {
            src: `${base}pwa-512x512.png`,
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: `${base}maskable-icon-512.png`,
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        globIgnores: ['**/hanzi-data/**', '**/dict/**'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: /\/hanzi-data\/[^/]+\.json$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'hanzi-data-local-cache',
              expiration: {
                maxEntries: 1500,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern: /\/dict\/cedict-compact\.json$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'cedict-local-cache',
              expiration: {
                maxEntries: 4,
                maxAgeSeconds: 60 * 60 * 24 * 90,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern: /^https:\/\/cdn\.jsdelivr\.net\/npm\/hanzi-writer-data/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'hanzi-writer-cdn-cache',
              expiration: {
                maxEntries: 500,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
    }),
  ],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'hanzi-writer', test: /hanzi-writer/ },
            { name: 'dexie', test: /dexie/ },
            { name: 'icons', test: /lucide-react/ },
            { name: 'v11-lexicon', test: /\/data\/coreLexicon/ },
            { name: 'v11-content', test: /\/data\/(phrasebookData|storiesData|scenariosData|arcadeData)/ },
            { name: 'curriculum-hsk7-9', test: /\/data\/curriculum\/units\/unit(3[1-9]|4\d)\.json/ },
            { name: 'curriculum-hsk4-6', test: /\/data\/curriculum\/units\/unit(1[6-9]|2\d|30)\.json/ },
            { name: 'curriculum-hsk1-3', test: /\/data\/curriculum\// },
          ],
        },
      },
    },
  },
});
