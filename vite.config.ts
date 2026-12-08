import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

const env = (
  globalThis as unknown as { process?: { env?: Record<string, string | undefined> } }
).process?.env;
const base = env?.VITE_BASE_PATH || './';

export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'Aventura Numérica Lima · Lima Math Adventure',
        short_name: 'Aventura Lima',
        description:
          'Aplicación web gamificada de aritmética alineada al MINEDU (2.° a 5.° de Primaria) en español e inglés.',
        theme_color: '#0284c7',
        background_color: '#fffbeb',
        display: 'standalone',
        start_url: './',
        scope: './',
        icons: [
          {
            src: 'icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
      },
    }),
  ],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
