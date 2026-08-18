import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    tailwindcss(),
    svelte()
  ],

  publicDir: 'static',

  optimizeDeps: {
    entries: [
      'index.html'
    ],
    force: true,
  },

  server: {
    port: 5173,
  },
})