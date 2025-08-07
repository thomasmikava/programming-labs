import { defineConfig } from 'vitest/config';
import tsconfigPaths from 'vite-tsconfig-paths';
import swc from 'unplugin-swc';

export const nodeViteConfig = defineConfig({
  plugins: [
    tsconfigPaths(),
    // Use the SWC plugin for transpilation
    swc.vite({
      // Explicitly tell SWC to parse decorator syntax
      jsc: {
        parser: {
          syntax: 'typescript',
          decorators: true,
        },
        // Explicitly tell SWC to emit decorator metadata
        transform: {
          decoratorMetadata: true,
        },
      },
    }),
  ],
  test: {
    globals: true,
  },
});
