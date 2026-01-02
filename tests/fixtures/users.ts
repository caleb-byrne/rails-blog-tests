/**
 * Test data generators for users
 */

export interface UserData {
  name: string;
  email: string;
  password: string;
  passwordConfirmation: string;
  bio?: string;
  address?: string;
}

/**
 * Generate a valid user for UI happy path tests
 */
export function generateValidUser(overrides?: Partial<UserData>): UserData {
  const timestamp = Date.now();
  return {
    name: `Test User ${timestamp}`,
    email: `testuser${timestamp}@example.com`,
    password: 'password123',
    passwordConfirmation: 'password123',
    bio: `This is a test bio for user ${timestamp}`,
    address: '123 Test Street',
    ...overrides,
  };
}

/**
 * Generate multiple valid users
 */
export function generateValidUsers(count: number): UserData[] {
  return Array.from({ length: count }, () => generateValidUser());
}

/**
 * Invalid user data generators for API negative tests
 */
export const invalidUsers = {
  emptyName: (): Partial<UserData> => ({
    name: '',
    email: 'test@example.com',
    password: 'password123',
    passwordConfirmation: 'password123',
  }),

  emptyEmail: (): Partial<UserData> => ({
    name: 'Test User',
    email: '',
    password: 'password123',
    passwordConfirmation: 'password123',
  }),

  invalidEmail: (): Partial<UserData> => ({
    name: 'Test User',
    email: 'not-an-email',
    password: 'password123',
    passwordConfirmation: 'password123',
  }),

  duplicateEmail: (email: string): Partial<UserData> => ({
    name: 'Test User',
    email,
    password: 'password123',
    passwordConfirmation: 'password123',
  }),

  passwordMismatch: (): Partial<UserData> => ({
    name: 'Test User',
    email: `test${Date.now()}@example.com`,
    password: 'password123',
    passwordConfirmation: 'differentpassword',
  }),

  shortPassword: (): Partial<UserData> => ({
    name: 'Test User',
    email: `test${Date.now()}@example.com`,
    password: '123',
    passwordConfirmation: '123',
  }),

  emptyPassword: (): Partial<UserData> => ({
    name: 'Test User',
    email: `test${Date.now()}@example.com`,
    password: '',
    passwordConfirmation: '',
  }),

  xssAttempt: (): Partial<UserData> => ({
    name: '<script>alert("XSS")</script>',
    email: `test${Date.now()}@example.com`,
    password: 'password123',
    passwordConfirmation: 'password123',
    bio: '<img src=x onerror=alert("XSS")>',
  }),

  sqlInjection: (): Partial<UserData> => ({
    name: "'; DROP TABLE users; --",
    email: `test${Date.now()}@example.com`,
    password: 'password123',
    passwordConfirmation: 'password123',
  }),

  specialCharacters: (): Partial<UserData> => ({
    name: 'Test User !@#$%^&*()',
    email: `test${Date.now()}@example.com`,
    password: 'password123',
    passwordConfirmation: 'password123',
    bio: 'Bio with special chars: !@#$%^&*()[]{}|\\:";\'<>?,./',
  }),

  veryLongName: (): Partial<UserData> => ({
    name: 'A'.repeat(1000),
    email: `test${Date.now()}@example.com`,
    password: 'password123',
    passwordConfirmation: 'password123',
  }),

  veryLongEmail: (): Partial<UserData> => ({
    name: 'Test User',
    email: `a${'b'.repeat(200)}@example.com`,
    password: 'password123',
    passwordConfirmation: 'password123',
  }),

  unicodeCharacters: (): Partial<UserData> => ({
    name: '测试用户 🚀',
    email: `test${Date.now()}@example.com`,
    password: 'password123',
    passwordConfirmation: 'password123',
    bio: 'Bio with unicode: 测试 🎉 émojis',
  }),
};

/**
 * Edge case data generators
 */
export const edgeCases = {
  minimumLength: (): UserData => ({
    name: 'A',
    email: 'a@b.co',
    password: '123456',
    passwordConfirmation: '123456',
  }),

  maximumLength: (): UserData => ({
    name: 'A'.repeat(255),
    email: `${'a'.repeat(200)}@example.com`,
    password: 'A'.repeat(100),
    passwordConfirmation: 'A'.repeat(100),
    bio: 'B'.repeat(1000),
  }),

  whitespaceOnly: (): Partial<UserData> => ({
    name: '   ',
    email: `test${Date.now()}@example.com`,
    password: 'password123',
    passwordConfirmation: 'password123',
  }),

  newlinesInName: (): Partial<UserData> => ({
    name: 'Test\nUser\nWith\nNewlines',
    email: `test${Date.now()}@example.com`,
    password: 'password123',
    passwordConfirmation: 'password123',
  }),
};

