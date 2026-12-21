import solidPlugin from '@solidjs/vite-plugin'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [solidPlugin({ ssr: true })],
  test: {
    environment: 'jsdom',
    setupFiles: './vitest.setup.ts',
    include: ['test/src/**/*.spec.ts', 'test/src/**/*.spec.tsx'],
    exclude: ['test/src/**/*.ssr.spec.ts', 'test/src/**/*.ssr.spec.tsx'],
    globals: true,
    clearMocks: true,
    server: { deps: { inline: ['solid-js', '@solidjs/web', '@marmo/solid'] } },
  },
  resolve: { conditions: ['browser', 'development'] },
})
