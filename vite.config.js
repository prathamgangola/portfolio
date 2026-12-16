import babel from '@rolldown/plugin-babel'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
  plugins: [
    react(),
    tailwindcss(),
    // LocatorJS (React, data-id mode): tags JSX with data-locatorjs-id so
    // Alt/Option+click in the browser opens the component's source.
    // Dev server only — production builds are untouched.
    command === 'serve' &&
      babel({
        plugins: [['@locator/babel-jsx/dist', { env: 'development', dataAttribute: 'id' }]],
      }),
  ].filter(Boolean),
}))
