/// <reference types="vitest" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

const variablesPath = path
  .resolve(__dirname, 'src/styles/_variables.scss')
  .replace(/\\/g, '/')

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        // Inject variables into every SCSS module so components don't need
        // to import them individually. Skip the variables file itself to
        // avoid a circular reference.
        additionalData: (source: string, filename: string) => {
          if (filename.includes('_variables.scss')) return source
          return `@use "${variablesPath}" as *;\n${source}`
        },
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
})
