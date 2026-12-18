import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const target = process.env.API_INTERNA || 'http://localhost:3000'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/': { target, changeOrigin: true },
      '/cardapio/': { target, changeOrigin: true },
      '/demo/': { target, changeOrigin: true },
      '/uploads/': {
        target,
        changeOrigin: true,
        configure(proxy) {
          proxy.on('proxyRes', response => {
            response.headers['content-security-policy'] = "sandbox; default-src 'none'"
            response.headers['x-content-type-options'] = 'nosniff'
          })
        },
      },
    },
  },
})
