import { APIRequestContext, APIResponse } from '@playwright/test';

const baseURL = process.env.BASE_URL || 'http://localhost:3000';

export interface ApiUserData {
  user: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    bio?: string;
    address?: string;
  };
}

export interface LoginData {
  email: string;
  password: string;
}

/**
 * API helper class for making HTTP requests
 */
export class ApiHelpers {
  private request: APIRequestContext;
  private cookies: string[] = [];

  constructor(request: APIRequestContext) {
    this.request = request;
  }

  /**
   * Set cookies for authenticated requests
   */
  setCookies(cookies: string[]): void {
    this.cookies = cookies;
  }

  /**
   * Get headers with cookies
   */
  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (this.cookies.length > 0) {
      headers['Cookie'] = this.cookies.join('; ');
    }
    return headers;
  }

  /**
   * GET request
   */
  async get(url: string): Promise<APIResponse> {
    return await this.request.get(`${baseURL}${url}`, {
      headers: this.getHeaders(),
    });
  }

  /**
   * POST request
   */
  async post(url: string, data?: any): Promise<APIResponse> {
    return await this.request.post(`${baseURL}${url}`, {
      headers: this.getHeaders(),
      data,
    });
  }

  /**
   * PATCH request
   */
  async patch(url: string, data?: any): Promise<APIResponse> {
    return await this.request.patch(`${baseURL}${url}`, {
      headers: this.getHeaders(),
      data,
    });
  }

  /**
   * PUT request
   */
  async put(url: string, data?: any): Promise<APIResponse> {
    return await this.request.put(`${baseURL}${url}`, {
      headers: this.getHeaders(),
      data,
    });
  }

  /**
   * DELETE request
   */
  async delete(url: string): Promise<APIResponse> {
    return await this.request.delete(`${baseURL}${url}`, {
      headers: this.getHeaders(),
    });
  }

  /**
   * Login via API and return session cookies
   */
  async login(email: string, password: string): Promise<string[]> {
    // Rails uses form data for login, not JSON
    const response = await this.request.post(`${baseURL}/login`, {
      form: {
        email,
        password,
      },
    });

    if (response.ok()) {
      const setCookieHeader = response.headers()['set-cookie'];
      const cookies = Array.isArray(setCookieHeader) ? setCookieHeader : setCookieHeader ? [setCookieHeader] : [];
      this.cookies = cookies;
      return cookies;
    }

    throw new Error(`Login failed: ${response.status()} ${response.statusText()}`);
  }

  /**
   * Create user via API
   */
  async createUser(userData: ApiUserData): Promise<APIResponse> {
    return await this.post('/users', userData);
  }

  /**
   * Get user by ID
   */
  async getUser(userId: number): Promise<APIResponse> {
    return await this.get(`/users/${userId}`);
  }

  /**
   * Update user via API
   */
  async updateUser(userId: number, userData: Partial<ApiUserData>): Promise<APIResponse> {
    return await this.patch(`/users/${userId}`, userData);
  }

  /**
   * Delete user via API
   */
  async deleteUser(userId: number): Promise<APIResponse> {
    return await this.delete(`/users/${userId}`);
  }

  /**
   * Get all users
   */
  async getUsers(): Promise<APIResponse> {
    return await this.get('/users');
  }

  /**
   * Logout via API
   */
  async logout(): Promise<APIResponse> {
    return await this.delete('/logout');
  }

  /**
   * Setup test user via API (for test data setup)
   */
  async setupTestUser(userData: ApiUserData): Promise<{ userId: number; cookies: string[] }> {
    const response = await this.createUser(userData);
    
    if (!response.ok()) {
      throw new Error(`Failed to create test user: ${response.status()} ${await response.text()}`);
    }

    // Extract user ID from response (Rails redirects to user show page)
    const location = response.headers()['location'];
    const userIdMatch = location?.match(/\/users\/(\d+)/);
    const userId = userIdMatch ? parseInt(userIdMatch[1], 10) : 0;

    // Get session cookies
    const setCookieHeader = response.headers()['set-cookie'];
    const cookies = Array.isArray(setCookieHeader) ? setCookieHeader : setCookieHeader ? [setCookieHeader] : [];
    this.cookies = cookies;

    return { userId, cookies };
  }

  /**
   * Cleanup test user via API
   */
  async cleanupTestUser(userId: number): Promise<void> {
    await this.deleteUser(userId);
  }

  /**
   * Verify response status
   */
  static async verifyStatus(response: APIResponse, expectedStatus: number): Promise<void> {
    if (response.status() !== expectedStatus) {
      const body = await response.text();
      throw new Error(
        `Expected status ${expectedStatus} but got ${response.status()}. Response: ${body}`
      );
    }
  }

  /**
   * Verify response contains error message
   */
  static async verifyErrorResponse(response: APIResponse, expectedStatus: number): Promise<void> {
    await this.verifyStatus(response, expectedStatus);
    const body = await response.text();
    if (!body || body.length === 0) {
      throw new Error('Expected error response body but got empty response');
    }
  }

  /**
   * Extract error messages from Rails response
   */
  static async extractErrors(response: APIResponse): Promise<string[]> {
    const text = await response.text();
    // Rails typically returns HTML with error messages or JSON
    // This is a simplified parser - adjust based on actual Rails response format
    const errors: string[] = [];
    
    // Try to extract from JSON if present
    try {
      const json = JSON.parse(text) as { errors?: unknown };
      if (json.errors) {
        if (Array.isArray(json.errors)) {
          return json.errors.map(e => String(e));
        }
        const errorValues = Object.values(json.errors);
        return errorValues.flat().map(e => String(e));
      }
    } catch {
      // Not JSON, try HTML parsing
      const errorMatches = text.match(/<li[^>]*>([^<]+)<\/li>/g);
      if (errorMatches) {
        errorMatches.forEach(match => {
          const error = match.replace(/<[^>]+>/g, '').trim();
          if (error) errors.push(error);
        });
      }
    }
    
    return errors;
  }
}

