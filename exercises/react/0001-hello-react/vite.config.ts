import { defineConfig, mergeConfig } from 'vite';
import { reactViteConfig } from '../../../configs/vite.config.react';

// Merge the shared config with the exercise-specific settings
export default mergeConfig(
  reactViteConfig,
  defineConfig({
    test: {
      // This is specific to this exercise
      setupFiles: '../../../configs/globalSetupTests.react.ts',
    },
  })
);
