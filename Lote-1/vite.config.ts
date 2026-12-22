import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  base: './',
  plugins: [
    react(),
    {
      name: 'salas-locales',
      async configureServer(server) {
        const { api } = await import('./server/api.ts')
        server.middlewares.use('/api', api)
      },
    },
  ],
  build: {
    target: 'es2020',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/_shared/content/facts.json')) return 'preguntas'
          if (id.includes('/_shared/content/')) return 'palabras'
          if (id.includes('node_modules/react') || id.includes('node_modules/scheduler')) return 'react'
        },
      },
    },
  },
  server: { port: 3000, host: '0.0.0.0', strictPort: true },
})
