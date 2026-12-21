import solidPlugin from '@solidjs/vite-plugin'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [solidPlugin({ ssr: true })],
  test: {
    environment: 'node',
    include: ['test/src/**/*.ssr.spec.ts', 'test/src/**/*.ssr.spec.tsx'],
    globals: true,
  },
})
