import { Page, Locator } from '@playwright/test';
import { BasePage } from '../base-page';
import { UserShowPage } from './user-show-page';
import { UsersIndexPage } from './users-index-page';

export class UserEditPage extends BasePage {
  // Selectors using data-testid from Rails views
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly passwordConfirmationInput: Locator;
  readonly bioInput: Locator;
  readonly submitBtn: Locator;
  readonly backToUsersBtn: Locator;
  readonly formErrors: Locator;

  constructor(page: Page) {
    super(page);
    this.nameInput = this.page.locator('[data-testid="user-name-input"]');
    this.emailInput = this.page.locator('[data-testid="user-email-input"]');
    this.passwordInput = this.page.locator('[data-testid="user-password-input"]');
    this.passwordConfirmationInput = this.page.locator('[data-testid="user-password-confirmation-input"]');
    this.bioInput = this.page.locator('[data-testid="user-bio-input"]');
    this.submitBtn = this.page.locator('[data-testid="user-submit-btn"]');
    this.backToUsersBtn = this.page.locator('[data-testid="back-to-users-btn"]');
    this.formErrors = this.page.locator('[data-testid="form-errors"]');
  }

  /**
   * Navigate to user edit page
   */
  async gotoUser(userId: number): Promise<void> {
    await this.page.goto(`/users/${userId}/edit`);
    await this.waitForNavigation();
  }

  /**
   * Check if all form components are visible
   */
  async verifyComponentsVisible(): Promise<void> {
    await this.nameInput.waitFor({ state: 'visible' });
    await this.emailInput.waitFor({ state: 'visible' });
    await this.passwordInput.waitFor({ state: 'visible' });
    await this.passwordConfirmationInput.waitFor({ state: 'visible' });
    await this.bioInput.waitFor({ state: 'visible' });
    await this.submitBtn.waitFor({ state: 'visible' });
    await this.backToUsersBtn.waitFor({ state: 'visible' });
  }

  /**
   * Fill edit form
   */
  async fillEditForm(data: {
    name?: string;
    email?: string;
    password?: string;
    passwordConfirmation?: string;
    bio?: string;
  }): Promise<void> {
    if (data.name !== undefined) {
      await this.nameInput.fill(data.name);
    }
    if (data.email !== undefined) {
      await this.emailInput.fill(data.email);
    }
    if (data.password !== undefined) {
      await this.passwordInput.fill(data.password);
    }
    if (data.passwordConfirmation !== undefined) {
      await this.passwordConfirmationInput.fill(data.passwordConfirmation);
    }
    if (data.bio !== undefined) {
      await this.bioInput.fill(data.bio);
    }
  }

  /**
   * Submit edit form
   */
  async submit(): Promise<UserShowPage> {
    await this.submitBtn.click();
    await this.waitForNavigation();
    return new UserShowPage(this.page);
  }

  /**
   * Complete edit flow
   */
  async updateUser(data: {
    name?: string;
    email?: string;
    password?: string;
    passwordConfirmation?: string;
    bio?: string;
  }): Promise<UserShowPage> {
    await this.fillEditForm(data);
    return await this.submit();
  }

  /**
   * Click Back to Users button
   */
  async clickBackToUsers(): Promise<UsersIndexPage> {
    await this.backToUsersBtn.click();
    await this.waitForNavigation();
    return new UsersIndexPage(this.page);
  }

  /**
   * Get current field values
   */
  async getCurrentValues(): Promise<{
    name: string;
    email: string;
    bio: string;
  }> {
    return {
      name: await this.nameInput.inputValue(),
      email: await this.emailInput.inputValue(),
      bio: await this.bioInput.inputValue(),
    };
  }

  /**
   * Check if form errors are visible
   */
  async hasErrors(): Promise<boolean> {
    return await this.formErrors.isVisible().catch(() => false);
  }
}

