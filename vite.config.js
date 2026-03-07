import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
  },
  server: {
    port: 5173,
    headers: {
      // Required for WebGPU / SharedArrayBuffer (WebLLM)
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp',
    },
    proxy: {
      // Proxy Ollama requests to avoid CORS issues in the browser
      '/api/ollama': {
        target: 'http://localhost:11434',
        rewrite: (path) => path.replace(/^\/api\/ollama/, ''),
        changeOrigin: true,
      },
    },
  },
  optimizeDeps: {
    exclude: ['@mlc-ai/web-llm'],
  },
  build: {
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks: {
          // Core React runtime — tiny, loads first
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          // Chart library — large but only needed on chart pages
          'vendor-charts': ['recharts'],
          // PDF / canvas export — lazy-load worthy, only on export actions
          'vendor-pdf': ['jspdf', 'html2canvas'],
          // @mlc-ai/web-llm is intentionally excluded — it lives inside the
          // lazy AIAnalytics chunk so the main bundle stays small
        },
      },
    },
  },
})
