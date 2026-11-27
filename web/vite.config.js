
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/AURA-DSS/',
  plugins: [react()],
  build: {
    outDir: '../web_build',
    emptyOutDir: true
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    allowedHosts: true,
    proxy: {
      '/api': 'http://127.0.0.1:8010',
      '/hinh': 'http://127.0.0.1:8010'
    }
  }
})

