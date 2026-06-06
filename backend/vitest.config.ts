import { defineConfig } from 'vitest/config'
import { resolve }      from 'path'

export default defineConfig({
  test: { globals: true },
  resolve: {
    alias: {
      '@domain': resolve(__dirname, './domain'),
      '@app':    resolve(__dirname, './application'),
      '@infra':  resolve(__dirname, './infra'),
      '@shared': resolve(__dirname, './shared'),
    },
  },
})
