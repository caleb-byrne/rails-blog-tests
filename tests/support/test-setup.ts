/**
 * Test setup and configuration
 */

export const testConfig = {
  baseURL: process.env.BASE_URL || 'http://localhost:3000',
  timeout: {
    navigation: 30000,
    action: 10000,
    assertion: 5000,
  },
  retries: process.env.CI ? 2 : 0,
};

/**
 * Test tags for organizing tests
 */
export const testTags = {
  ui: '@ui',
  api: '@api',
  smoke: '@smoke',
  regression: '@regression',
  auth: '@auth',
  users: '@users',
};

