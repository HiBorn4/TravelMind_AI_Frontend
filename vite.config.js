import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    host: true,
  },
  build: {
    // Increase chunk size warning limit to 1MB
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          // Vendor chunk for node_modules
          if (id.includes('node_modules')) {
            if (id.includes('react') || id.includes('react-dom') || id.includes('react-router')) {
              return 'react-vendor'
            }
            if (id.includes('framer-motion')) {
              return 'motion-vendor'
            }
            if (id.includes('lucide-react')) {
              return 'icons-vendor'
            }
            return 'vendor'
          }
          
          // Admin pages chunk
          if (id.includes('src/admin/Pages')) {
            return 'admin-pages'
          }
          
          // City Admin pages chunk
          if (id.includes('src/CityAdmin/Pages')) {
            return 'city-admin-pages'
          }
          
          // Modals chunk
          if (id.includes('Modals')) {
            return 'modals'
          }
        }
      }
    }
  }
})
