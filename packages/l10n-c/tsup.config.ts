import { defineConfig } from 'tsup'
export default defineConfig({
  entry: ['src/index.ts', 'src/cli.ts', 'src/editor.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  sourcemap: true,
  target: 'node22',
})
