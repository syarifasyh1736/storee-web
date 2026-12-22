import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Backend default for local dev; override with VITE_PROXY_TARGET when the API lives elsewhere.
const proxyTarget = process.env.VITE_PROXY_TARGET || 'http://localhost:23001'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // Allow quick tunnels (cloudflared/ngrok) so the app can be opened from a phone on another network.
    allowedHosts: ['.trycloudflare.com', '.ngrok-free.app', '.ngrok-free.dev', '.loca.lt', 'localhost'],
    proxy: {
      '/api': { target: proxyTarget, changeOrigin: true },
      '/image': { target: proxyTarget, changeOrigin: true },
      '/swagger': { target: proxyTarget, changeOrigin: true },
    },
  },
})
