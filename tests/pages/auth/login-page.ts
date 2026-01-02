import { Page, Locator } from '@playwright/test';
import { BasePage } from '../base-page';
import { UsersIndexPage } from '../users/users-index-page';

export class LoginPage extends BasePage {
  // Selectors using data-testid from Rails views
  readonly loginForm: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitBtn: Locator;
  readonly signupLink: Locator;
  readonly errorAlert: Locator;

  constructor(page: Page) {
    super(page);
    this.loginForm = page.locator('[data-testid="login-form"]');
    this.emailInput = page.locator('[data-testid="login-email-input"]');
    this.passwordInput = page.locator('[data-testid="login-password-input"]');
    this.submitBtn = page.locator('[data-testid="login-submit-btn"]');
    this.signupLink = page.locator('[data-testid="signup-link"]');
    this.errorAlert = page.locator('[data-testid="login-error"]');
  }

  /**
   * Navigate to login page
   */
  async goto(): Promise<void> {
    await this.page.goto('/login');
    await this.waitForNavigation();
  }

  /**
   * Check if all login page components are visible
   */
  async verifyComponentsVisible(): Promise<void> {
    await this.loginForm.waitFor({ state: 'visible' });
    await this.emailInput.waitFor({ state: 'visible' });
    await this.passwordInput.waitFor({ state: 'visible' });
    await this.submitBtn.waitFor({ state: 'visible' });
    await this.signupLink.waitFor({ state: 'visible' });
  }

  /**
   * Fill login form
   */
  async fillLoginForm(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
  }

  /**
   * Submit login form
   */
  async submit(): Promise<UsersIndexPage> {
    await this.submitBtn.click();
    await this.waitForNavigation();
    return new UsersIndexPage(this.page);
  }

  /**
   * Complete login flow
   */
  async login(email: string, password: string): Promise<UsersIndexPage> {
    await this.fillLoginForm(email, password);
    return await this.submit();
  }

  /**
   * Click signup link
   */
  async clickSignupLink(): Promise<void> {
    await this.signupLink.click();
    await this.waitForNavigation();
  }

  /**
   * Check if error alert is visible
   */
  async hasError(): Promise<boolean> {
    return await this.errorAlert.isVisible().catch(() => false);
  }

  /**
   * Get error message text
   */
  async getErrorMessage(): Promise<string> {
    if (await this.hasError()) {
      return await this.errorAlert.textContent() || '';
    }
    return '';
  }
}

