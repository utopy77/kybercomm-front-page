import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ command }) => ({
  // GitHub Pages serves the site from this subfolder. Use '/' with a custom domain.
  base: command === 'build' ? '/kybercomm-front-page/' : '/',
  plugins: [react(), tailwindcss()],
}))
