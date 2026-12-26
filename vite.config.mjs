import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  plugins: [react()],
  server: {
    fs: {
      deny: [
        '**/data/**',
        '**/api/**',
        '**/engine/**',
        '**/test/**',
        '**/tests-output/**',
        '**/server.mjs',
        '**/.env*',
        '**/.git/**',
      ],
    },
  },
  build: { target: 'es2022' },
})
