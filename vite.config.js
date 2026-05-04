import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/3D-Print-Studio/',
  plugins: [react()],
})
