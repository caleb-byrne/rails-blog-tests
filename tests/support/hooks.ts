import { test as base } from '@playwright/test';
import { ApiHelpers } from '@helpers/api-helpers';
import { generateValidUser } from '@fixtures/users';

/**
 * Extended test context with API helpers
 */
export const test = base.extend<{
  apiHelpers: ApiHelpers;
}>({
  apiHelpers: async ({ request }, use) => {
    const apiHelpers = new ApiHelpers(request);
    await use(apiHelpers);
  },
});

/**
 * Test fixtures for authenticated user
 */
export const authenticatedTest = base.extend<{
  authenticatedApi: ApiHelpers;
  testUser: { email: string; password: string; userId: number };
}>({
  authenticatedApi: async ({ request }, use) => {
    const apiHelpers = new ApiHelpers(request);
    await use(apiHelpers);
  },

  testUser: async ({ authenticatedApi }, use) => {
    // Create a test user
    const userData = generateValidUser();
    const apiUserData = {
      user: {
        name: userData.name,
        email: userData.email,
        password: userData.password,
        password_confirmation: userData.passwordConfirmation,
        bio: userData.bio,
      },
    };

    const { userId, cookies } = await authenticatedApi.setupTestUser(apiUserData);
    authenticatedApi.setCookies(cookies);

    await use({
      email: userData.email,
      password: userData.password,
      userId,
    });

    // Cleanup
    await authenticatedApi.cleanupTestUser(userId);
  },
});

export { expect } from '@playwright/test';

