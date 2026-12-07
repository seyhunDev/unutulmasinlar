/* global process */
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages siteyi /unutulmasinlar/ altında yayınlar; Netlify ve yerelde kök (/) kullanılır
export default defineConfig({
  base: process.env.GITHUB_PAGES === 'true' ? '/unutulmasinlar/' : '/',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 1000 },
})
