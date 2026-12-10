import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const repository = process.env.GITHUB_REPOSITORY?.split('/')[1]
const base =
  process.env.GITHUB_ACTIONS === 'true' && repository && !repository.toLowerCase().endsWith('.github.io')
    ? `/${repository}/`
    : '/'

// https://vite.dev/config/
export default defineConfig({
  base,
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react()],
})
