import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    react({
      babel: {
        plugins: [
          ["babel-plugin-react-compiler", {}],
        ],
      },
    }),
  ],
  // Agregamos esto para asegurar que Vite encuentre el runtime
  optimizeDeps: {
    include: ['react-compiler-runtime']
  }
})