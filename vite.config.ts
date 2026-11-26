import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages 하위 경로 배포 시: BASE=/b2-sprint/ npm run build
export default defineConfig({
  base: process.env.BASE ?? './',
  plugins: [react()],
})
