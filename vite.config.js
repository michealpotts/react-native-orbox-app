import react from '@vitejs/plugin-react'
import path from 'path'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  logLevel: 'error',
  plugins: [react()],
  server: {
    port: 3000,
    host: true,   // listen on 0.0.0.0 so you can use localhost or 127.0.0.1
    open: true,   // open browser automatically when you run npm run dev
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
