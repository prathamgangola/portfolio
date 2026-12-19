import babel from '@rolldown/plugin-babel'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'
import locator from '@locator/babel-jsx/dist/index.js'
import { defineConfig } from 'vite'

// Locator embeds file paths unescaped in generated code, so Windows backslashes
// fail with "Bad character escape sequence". Give it forward-slash paths.
const posix = (v) => (typeof v === 'string' ? v.replaceAll('\\', '/') : v)
const normalised = (state) =>
  new Proxy(state, {
    get: (t, k) => (k === 'filename' || k === 'cwd' ? posix(t[k]) : Reflect.get(t, k)),
  })
function locatorForWindows(babel, opts) {
  const plugin = (locator.default ?? locator)(babel, opts)
  const { enter, exit } = plugin.visitor.Program
  plugin.visitor.Program = {
    enter: (path, state) => enter(path, normalised(state)),
    exit: (path, state) => exit(path, normalised(state)),
  }
  return plugin
}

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
        plugins: [[locatorForWindows, { env: 'development', dataAttribute: 'id' }]],
      }),
  ].filter(Boolean),
}))
