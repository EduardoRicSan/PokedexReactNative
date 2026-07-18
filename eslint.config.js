const { defineConfig, globalIgnores } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const eslintConfigPrettier = require('eslint-config-prettier/flat');

/**
 * Flat config (the format ESLint 9+ requires; the old `.eslintrc.js`
 * format is deprecated and removed entirely in ESLint 10).
 *
 * Built on `eslint-config-expo`, the official config Expo itself ships
 * and keeps version-locked to each SDK release -- this is the same
 * config `npx create-expo-app` scaffolds, so it already understands
 * React Native globals, platform-specific extensions (.ios.tsx,
 * .android.tsx, .web.tsx), and TypeScript, without hand-assembling
 * `@typescript-eslint` + `eslint-plugin-react` + `eslint-plugin-react-hooks`
 * ourselves and having to track their compatible versions manually.
 */
module.exports = defineConfig([
  expoConfig,
  globalIgnores(['dist/*', '.expo/*', 'node_modules/*', 'coverage/*']),
  {
    rules: {
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/no-explicit-any': 'warn',
    },
  },
  // Must be last: disables any formatting-related rule that would
  // conflict with Prettier's own opinion on the same code.
  eslintConfigPrettier,
]);
