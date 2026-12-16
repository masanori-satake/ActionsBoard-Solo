import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const globals = require('globals');

export default [
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.webextensions,
        ...globals.worker,
        ...globals.serviceworker,
        ...globals.es2021,
        getWorkflowStatus: 'readonly',
        shouldNotify: 'readonly',
        parseNotificationUrl: 'readonly',
        escapeHtml: 'readonly',
      },
    },
    rules: {
      'no-unused-vars': 'warn',
      'no-undef': 'error',
      'no-console': 'off',
    },
  },
  {
    files: ['tests/**/*.js'],
    languageOptions: {
      globals: {
        ...globals.jest,
        ...globals.node,
      },
    },
  },
  {
    files: ['projects/app/utils.js'],
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
  },
];
