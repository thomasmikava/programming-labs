// @ts-check

import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import prettierConfig from 'eslint-config-prettier';
import reactPlugin from 'eslint-plugin-react';
import hooksPlugin from 'eslint-plugin-react-hooks';
import * as emotionPlugin from '@emotion/eslint-plugin';
import globals from 'globals';

export default tseslint.config(
  // Global ignores
  {
    ignores: ['node_modules', 'dist', '**/build'],
  },

  // Base configuration for all files
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  prettierConfig, // Disables rules that conflict with Prettier

  // Configuration for root-level config/script files
  {
    files: ['eslint.config.js', 'scripts/**/*.js'],
    languageOptions: {
      globals: {
        ...globals.node, // Node.js files
      },
    },
  },

  // Configuration for React exercises
  {
    files: ['exercises/react/**/*.ts', 'exercises/react/**/*.tsx'],
    plugins: {
      react: reactPlugin,
      'react-hooks': hooksPlugin,
      '@emotion': emotionPlugin,
    },
    languageOptions: {
      globals: {
        ...globals.browser, // Add browser globals like `window`, `document`
      },
    },
    rules: {
      ...reactPlugin.configs.recommended.rules,
      ...hooksPlugin.configs.recommended.rules,
      //   ...emotionPlugin.rules,
      'react/react-in-jsx-scope': 'off', // Not needed with new JSX transform
      'react/prop-types': 'off',
    },
    settings: {
      react: {
        version: 'detect',
      },
    },
  },

  // Configuration for Node.js exercises
  {
    files: ['exercises/node/**/*.ts'],
    languageOptions: {
      globals: {
        ...globals.node, // Add Node.js globals like `process`, `require`
      },
    },
    rules: {
      // Add any Node-specific rules here if needed
    },
  }
);
