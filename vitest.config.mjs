import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    // setCookie always sets the Secure flag, which jsdom only accepts over https.
    environmentOptions: { jsdom: { url: 'https://example.test/' } },
    include: ['tests/**/*.spec.ts'],
    restoreMocks: true,
  },
});
