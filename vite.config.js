import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import portfolioServer from './server/dev.js'

export default defineConfig({
  plugins: [
    tailwindcss(),
    portfolioServer(),
  ],
  build: { rollupOptions: { input: { index: 'index.html', admin: 'admin.html' } } },
})
