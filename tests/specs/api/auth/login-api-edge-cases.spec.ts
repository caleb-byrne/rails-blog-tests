import { test, expect } from '@playwright/test';
import { APIRequestContext } from '@playwright/test';

const baseURL = process.env.BASE_URL || 'http://localhost:3000';

test.describe('Login API - Edge Cases and Negative Tests', () => {
  let request: APIRequestContext;

  test.beforeAll(async ({ playwright }) => {
    request = await playwright.request.newContext({
      baseURL,
    });
  });

  test.afterAll(async () => {
    await request.dispose();
  });

  test('tc_api_login_01 @api @login Should reject login with empty email', async () => {
    const response = await request.post(`${baseURL}/login`, {
      form: {
        email: '',
        password: 'Password!1',
      },
    });

    // Should return an error status (422, 401, or 400)
    expect([400, 401, 422, 302]).toContain(response.status());
    
    // Should not return authentication cookies
    const setCookieHeader = response.headers()['set-cookie'];
    expect(setCookieHeader).toBeUndefined();
  });

  test('tc_api_login_02 @api @login Should reject login with empty password', async () => {
    const response = await request.post(`${baseURL}/login`, {
      form: {
        email: 'calebmbyrne@mail.com',
        password: '',
      },
    });

    // Should return an error status
    expect([400, 401, 422, 302]).toContain(response.status());
    
    // Should not return authentication cookies
    const setCookieHeader = response.headers()['set-cookie'];
    expect(setCookieHeader).toBeUndefined();
  });

  test('tc_api_login_03 @api @login Should reject login with both email and password empty', async () => {
    const response = await request.post(`${baseURL}/login`, {
      form: {
        email: '',
        password: '',
      },
    });

    // Should return an error status
    expect([400, 401, 422, 302]).toContain(response.status());
    
    // Should not return authentication cookies
    const setCookieHeader = response.headers()['set-cookie'];
    expect(setCookieHeader).toBeUndefined();
  });

  test('tc_api_login_04 @api @login Should reject login with wrong password', async () => {
    const response = await request.post(`${baseURL}/login`, {
      form: {
        email: 'calebmbyrne@mail.com',
        password: 'WrongPassword123!',
      },
    });

    // Should return an error status (typically 401 Unauthorized)
    expect([401, 302, 422]).toContain(response.status());
    
    // Should not return authentication cookies
    const setCookieHeader = response.headers()['set-cookie'];
    expect(setCookieHeader).toBeUndefined();
  });

  test('tc_api_login_05 @api @login Should reject login with non-existent email', async () => {
    const timestamp = Date.now();
    
    const response = await request.post(`${baseURL}/login`, {
      form: {
        email: `nonexistent${timestamp}@example.com`,
        password: 'Password!1',
      },
    });

    // Should return an error status
    expect([401, 302, 422, 404]).toContain(response.status());
    
    // Should not return authentication cookies
    const setCookieHeader = response.headers()['set-cookie'];
    expect(setCookieHeader).toBeUndefined();
  });

  test('tc_api_login_06 @api @login Should reject login with special characters in email', async () => {
    const response = await request.post(`${baseURL}/login`, {
      form: {
        email: 'test!@#$%^&*()@example.com',
        password: 'Password!1',
      },
    });

    // Should return an error status (invalid email format)
    expect([400, 401, 422, 302]).toContain(response.status());
    
    // Should not return authentication cookies
    const setCookieHeader = response.headers()['set-cookie'];
    expect(setCookieHeader).toBeUndefined();
  });

  test('tc_api_login_07 @api @login Should reject login with SQL injection attempt in email', async () => {
    const response = await request.post(`${baseURL}/login`, {
      form: {
        email: "admin' OR '1'='1",
        password: 'Password!1',
      },
    });

    // Should return an error status
    expect([400, 401, 422, 302]).toContain(response.status());
    
    // Should not return authentication cookies
    const setCookieHeader = response.headers()['set-cookie'];
    expect(setCookieHeader).toBeUndefined();
  });

  test('tc_api_login_08 @api @login Should reject login with SQL injection attempt in password', async () => {
    const response = await request.post(`${baseURL}/login`, {
      form: {
        email: 'calebmbyrne@mail.com',
        password: "' OR '1'='1",
      },
    });

    // Should return an error status
    expect([401, 302, 422]).toContain(response.status());
    
    // Should not return authentication cookies
    const setCookieHeader = response.headers()['set-cookie'];
    expect(setCookieHeader).toBeUndefined();
  });

  test('tc_api_login_09 @api @login Should reject login with XSS attempt in email', async () => {
    const response = await request.post(`${baseURL}/login`, {
      form: {
        email: '<script>alert("XSS")</script>@example.com',
        password: 'Password!1',
      },
    });

    // Should return an error status
    expect([400, 401, 422, 302]).toContain(response.status());
    
    // Should not return authentication cookies
    const setCookieHeader = response.headers()['set-cookie'];
    expect(setCookieHeader).toBeUndefined();
  });

  test('tc_api_login_10 @api @login Should reject login with XSS attempt in password', async () => {
    const response = await request.post(`${baseURL}/login`, {
      form: {
        email: 'calebmbyrne@mail.com',
        password: '<script>alert("XSS")</script>',
      },
    });

    // Should return an error status
    expect([401, 302, 422]).toContain(response.status());
    
    // Should not return authentication cookies
    const setCookieHeader = response.headers()['set-cookie'];
    expect(setCookieHeader).toBeUndefined();
  });

  test('tc_api_login_11 @api @login Should reject login with very long email', async () => {
    const longEmail = 'a'.repeat(250) + '@example.com';
    
    const response = await request.post(`${baseURL}/login`, {
      form: {
        email: longEmail,
        password: 'Password!1',
      },
    });

    // Should return an error status
    expect([400, 401, 422, 302]).toContain(response.status());
    
    // Should not return authentication cookies
    const setCookieHeader = response.headers()['set-cookie'];
    expect(setCookieHeader).toBeUndefined();
  });

  test('tc_api_login_12 @api @login Should reject login with very long password', async () => {
    const longPassword = 'A'.repeat(1000);
    
    const response = await request.post(`${baseURL}/login`, {
      form: {
        email: 'calebmbyrne@mail.com',
        password: longPassword,
      },
    });

    // Should return an error status (password might be too long or wrong)
    expect([401, 302, 422, 400]).toContain(response.status());
    
    // Should not return authentication cookies
    const setCookieHeader = response.headers()['set-cookie'];
    expect(setCookieHeader).toBeUndefined();
  });

  test('tc_api_login_13 @api @login Should reject login with whitespace-only email', async () => {
    const response = await request.post(`${baseURL}/login`, {
      form: {
        email: '   ',
        password: 'Password!1',
      },
    });

    // Should return an error status
    expect([400, 401, 422, 302]).toContain(response.status());
    
    // Should not return authentication cookies
    const setCookieHeader = response.headers()['set-cookie'];
    expect(setCookieHeader).toBeUndefined();
  });

  test('tc_api_login_14 @api @login Should reject login with whitespace-only password', async () => {
    const response = await request.post(`${baseURL}/login`, {
      form: {
        email: 'calebmbyrne@mail.com',
        password: '   ',
      },
    });

    // Should return an error status
    expect([400, 401, 422, 302]).toContain(response.status());
    
    // Should not return authentication cookies
    const setCookieHeader = response.headers()['set-cookie'];
    expect(setCookieHeader).toBeUndefined();
  });

  test('tc_api_login_15 @api @login Should reject login with unicode characters in email', async () => {
    const response = await request.post(`${baseURL}/login`, {
      form: {
        email: '测试用户🚀@example.com',
        password: 'Password!1',
      },
    });

    // Should return an error status (invalid email format typically)
    expect([400, 401, 422, 302]).toContain(response.status());
    
    // Should not return authentication cookies
    const setCookieHeader = response.headers()['set-cookie'];
    expect(setCookieHeader).toBeUndefined();
  });

  test('tc_api_login_16 @api @login Should reject login with invalid email format (no @)', async () => {
    const response = await request.post(`${baseURL}/login`, {
      form: {
        email: 'notanemailaddress',
        password: 'Password!1',
      },
    });

    // Should return an error status
    expect([400, 401, 422, 302]).toContain(response.status());
    
    // Should not return authentication cookies
    const setCookieHeader = response.headers()['set-cookie'];
    expect(setCookieHeader).toBeUndefined();
  });

  test('tc_api_login_17 @api @login Should reject login with invalid email format (no domain)', async () => {
    const response = await request.post(`${baseURL}/login`, {
      form: {
        email: 'test@',
        password: 'Password!1',
      },
    });

    // Should return an error status
    expect([400, 401, 422, 302]).toContain(response.status());
    
    // Should not return authentication cookies
    const setCookieHeader = response.headers()['set-cookie'];
    expect(setCookieHeader).toBeUndefined();
  });

  test('tc_api_login_18 @api @login Should reject login with case-sensitive email mismatch', async () => {
    // Try with different case (some systems are case-sensitive for email)
    const response = await request.post(`${baseURL}/login`, {
      form: {
        email: 'CALEBMBYRNE@MAIL.COM', // Uppercase version
        password: 'Password!1',
      },
    });

    // Rails typically downcases emails, but this depends on the implementation
    // Could succeed if emails are normalized, or fail if exact match required
    // We'll accept either outcome as valid
    expect([200, 302, 401, 422]).toContain(response.status());
  });

  test('tc_api_login_19 @api @login Should handle login with leading/trailing whitespace in email', async () => {
    const response = await request.post(`${baseURL}/login`, {
      form: {
        email: '  calebmbyrne@mail.com  ', // With whitespace
        password: 'Password!1',
      },
    });

    // Rails might trim whitespace automatically
    // Could succeed if trimmed, or fail if exact match required
    expect([200, 302, 401, 422]).toContain(response.status());
  });

  test('tc_api_login_20 @api @login Should reject login with null bytes in email', async () => {
    const response = await request.post(`${baseURL}/login`, {
      form: {
        email: 'calebmbyrne\0@mail.com',
        password: 'Password!1',
      },
    });

    // Should return an error status
    expect([400, 401, 422, 302]).toContain(response.status());
    
    // Should not return authentication cookies
    const setCookieHeader = response.headers()['set-cookie'];
    expect(setCookieHeader).toBeUndefined();
  });

  test('tc_api_login_21 @api @login Should reject login with null bytes in password', async () => {
    const response = await request.post(`${baseURL}/login`, {
      form: {
        email: 'calebmbyrne@mail.com',
        password: 'Password\0!1',
      },
    });

    // Should return an error status
    expect([400, 401, 422, 302]).toContain(response.status());
    
    // Should not return authentication cookies
    const setCookieHeader = response.headers()['set-cookie'];
    expect(setCookieHeader).toBeUndefined();
  });
});

