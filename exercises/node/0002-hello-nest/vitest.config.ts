import { defineConfig, mergeConfig } from 'vitest/config';
import { nodeViteConfig } from '../../../configs/vitest.config.node';

// Merge the shared config with the exercise-specific settings
export default mergeConfig(
  nodeViteConfig,
  defineConfig({
    test: {
      // This is specific to this exercise
      setupFiles: '../../../configs/globalSetupTests.node.ts',
    },
  })
);
