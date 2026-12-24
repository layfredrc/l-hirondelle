import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { localApi } from '../vite/local-api.ts'

/** Le back-office, déployé à part (second projet Vercel, Root Directory « gestion ») : rien du site public n'y est servi. */
export default defineConfig(({ mode }) => ({
  root: import.meta.dirname,
  plugins: [react(), tailwindcss(), localApi(loadEnv(mode, import.meta.dirname, ''))],
  define: { 'import.meta.env.VITE_BOOKING': JSON.stringify('api') },
  // les règles et les horaires sont partagés avec le site (../src/lib, ../src/data)
  server: { port: 5174, fs: { allow: ['..'] } },
}))
