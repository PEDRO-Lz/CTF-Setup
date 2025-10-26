import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'

const PORT = process.env.VITE_PORT || 443

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: PORT,
    https: {
      key: fs.readFileSync('./keys/key.pem'),
      cert: fs.readFileSync('./keys/cert.pem'),
    },
    proxy: {
      '/api': {
        changeOrigin: true,
        rewrite: path => path.replace(/^\/api/, ''),
      },
    },
  },
})