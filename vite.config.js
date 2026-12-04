import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { execFileSync } from 'node:child_process'

if (process.env.npm_lifecycle_event === 'start') {
  try {
    execFileSync('git', ['pull'], { stdio: 'ignore' })
  } catch {
    throw new Error('No se pudo actualizar el proyecto con Git.')
  }
}

// Vite transforma componentes Vue y procesa las clases de Tailwind durante desarrollo/build.
export default defineConfig({
  plugins: [vue(), tailwindcss()],
})
