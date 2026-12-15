import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { blogMarkdown } from './scripts/blogMarkdown'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), blogMarkdown()],
  base: '/',
  build: {
    sourcemap: true,
    cssCodeSplit: true,
    chunkSizeWarningLimit: 1000,
    modulePreload: {
      // This renderer runs in the build browser only. Keep it out of the
      // modulepreload links that get saved with each route.
      resolveDependencies: (_, deps) => deps.filter(dep => !dep.includes('/static.browser-')),
    },
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react/jsx-runtime', 'react-router-dom'],
        },
      },
    },
  },
})
