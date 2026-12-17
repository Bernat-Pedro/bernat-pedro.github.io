import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Savour lives at bernatpedro.com/savour/ — the built site goes into ../savour,
// which GitHub Pages serves as-is (no build step on the server).
export default defineConfig({
  base: '/savour/',
  plugins: [react()],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  build: {
    outDir: '../savour',
    emptyOutDir: true,
    rolldownOptions: {
      output: {
        // Long-lived vendor chunks cache well between deploys.
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/ },
            { name: 'supabase', test: /node_modules[\\/]@supabase[\\/]/ },
            { name: 'vendor', test: /node_modules[\\/]/ },
          ],
        },
      },
    },
  },
})
