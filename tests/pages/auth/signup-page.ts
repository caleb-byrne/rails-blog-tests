import { Page, Locator } from '@playwright/test';
import { BasePage } from '../base-page';
import { UserShowPage } from '../users/user-show-page';

export class SignupPage extends BasePage {
  // Selectors using data-testid from Rails views
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly passwordConfirmationInput: Locator;
  readonly bioInput: Locator;
  readonly submitBtn: Locator;
  readonly formErrors: Locator;

  constructor(page: Page) {
    super(page);
    this.nameInput = this.page.locator('[data-testid="user-name-input"]');
    this.emailInput = this.page.locator('[data-testid="user-email-input"]');
    this.passwordInput = this.page.locator('[data-testid="user-password-input"]');
    this.passwordConfirmationInput = this.page.locator('[data-testid="user-password-confirmation-input"]');
    this.bioInput = this.page.locator('[data-testid="user-bio-input"]');
    this.submitBtn = this.page.locator('[data-testid="user-submit-btn"]');
    this.formErrors = this.page.locator('[data-testid="form-errors"]');
  }

  /**
   * Navigate to signup page
   */
  async goto(): Promise<void> {
    await this.page.goto('/users/new');
    await this.waitForNavigation();
  }

  /**
   * Check if all signup form components are visible
   */
  async verifyComponentsVisible(): Promise<void> {
    await this.nameInput.waitFor({ state: 'visible' });
    await this.emailInput.waitFor({ state: 'visible' });
    await this.passwordInput.waitFor({ state: 'visible' });
    await this.passwordConfirmationInput.waitFor({ state: 'visible' });
    await this.bioInput.waitFor({ state: 'visible' });
    await this.submitBtn.waitFor({ state: 'visible' });
  }

  /**
   * Fill signup form
   */
  async fillSignupForm(data: {
    name: string;
    email: string;
    password: string;
    passwordConfirmation: string;
    bio?: string;
  }): Promise<void> {
    await this.nameInput.fill(data.name);
    await this.emailInput.fill(data.email);
    await this.passwordInput.fill(data.password);
    await this.passwordConfirmationInput.fill(data.passwordConfirmation);
    if (data.bio) {
      await this.bioInput.fill(data.bio);
    }
  }

  /**
   * Submit signup form
   */
  async submit(): Promise<UserShowPage> {
    await this.submitBtn.click();
    await this.waitForNavigation();
    return new UserShowPage(this.page);
  }

  /**
   * Complete signup flow
   */
  async signup(data: {
    name: string;
    email: string;
    password: string;
    passwordConfirmation: string;
    bio?: string;
  }): Promise<UserShowPage> {
    await this.fillSignupForm(data);
    return await this.submit();
  }

  /**
   * Check if form errors are visible
   */
  async hasErrors(): Promise<boolean> {
    return await this.formErrors.isVisible().catch(() => false);
  }

  /**
   * Get all error messages
   */
  async getErrorMessages(): Promise<string[]> {
    if (await this.hasErrors()) {
      const errorElements = this.page.locator('[data-testid="error-message"]');
      const count = await errorElements.count();
      const errors: string[] = [];
      for (let i = 0; i < count; i++) {
        const text = await errorElements.nth(i).textContent();
        if (text) errors.push(text);
      }
      return errors;
    }
    return [];
  }
}

