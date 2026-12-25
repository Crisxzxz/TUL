import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    assetsInlineLimit: 0,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'runtime', test: /node_modules\/(react|react-dom|scheduler)\// },
            { name: 'catalog', test: /src\/(snapshot|notes)\.json$/ },
          ],
        },
      },
    },
  },
})
