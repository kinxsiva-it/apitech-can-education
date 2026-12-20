import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: [
      'tests/ev-explorer-v2-ui.test.tsx',
      'tests/motor-library-ui.test.tsx',
      'tests/battery-library-ui.test.tsx',
      'tests/bms-ui.test.tsx',
      'tests/controller-ui.test.tsx',
    ],
    restoreMocks: true,
  },
})
