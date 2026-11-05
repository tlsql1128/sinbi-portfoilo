import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { galleryConvertPlugin } from './scripts/vite-gallery-convert-plugin.ts'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), galleryConvertPlugin()],
  resolve: {
    // Prefer source .tsx/.ts over stale compiled sibling .js (which shadowed SiteShell → skipped MobileHome).
    extensions: ['.tsx', '.ts', '.jsx', '.mjs', '.js', '.json'],
  },
  server: {
    // Windows: avoid native watchers on large/locked videos (EBUSY).
    // Polling still picks up new gallery WebP for import.meta.glob HMR.
    watch: {
      usePolling: true,
      interval: 1000,
      ignored: ['**/*.{mp4,webm,mov}'],
    },
  },
})
