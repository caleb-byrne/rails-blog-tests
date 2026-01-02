import { Page, Locator } from '@playwright/test';
import { BasePage } from '../base-page';

export class NavigationComponent extends BasePage {
  // Selectors using data-testid from Rails views
  readonly navLoginLink: Locator;
  readonly navSignupLink: Locator;
  readonly navUsersBtn: Locator;
  readonly navProfileBtn: Locator;
  readonly navLogoutBtn: Locator;
  readonly navUserWelcome: Locator;

  constructor(page: Page) {
    super(page);
    this.navLoginLink = page.locator('[data-testid="nav-login-link"]');
    this.navSignupLink = page.locator('[data-testid="nav-signup-link"]');
    this.navUsersBtn = page.locator('[data-testid="nav-users-btn"]');
    this.navProfileBtn = page.locator('[data-testid="nav-profile-btn"]');
    this.navLogoutBtn = page.locator('[data-testid="nav-logout-btn"]');
    this.navUserWelcome = page.locator('.nav-user');
  }

  /**
   * Check if user is logged in (navigation shows user menu)
   */
  async isLoggedIn(): Promise<boolean> {
    return await this.navLogoutBtn.isVisible().catch(() => false);
  }

  /**
   * Check if user is logged out (navigation shows login/signup links)
   */
  async isLoggedOut(): Promise<boolean> {
    return await this.navLoginLink.isVisible().catch(() => false);
  }

  /**
   * Click login link
   */
  async clickLogin(): Promise<void> {
    await this.navLoginLink.click();
    await this.waitForNavigation();
  }

  /**
   * Click signup link
   */
  async clickSignup(): Promise<void> {
    await this.navSignupLink.click();
    await this.waitForNavigation();
  }

  /**
   * Click users button
   */
  async clickUsers(): Promise<void> {
    await this.navUsersBtn.click();
    await this.waitForNavigation();
  }

  /**
   * Click profile button
   */
  async clickProfile(): Promise<void> {
    await this.navProfileBtn.click();
    await this.waitForNavigation();
  }

  /**
   * Click logout button
   */
  async clickLogout(): Promise<void> {
    await this.navLogoutBtn.click();
    // Handle confirmation dialog if present
    this.page.on('dialog', dialog => dialog.accept());
    await this.waitForNavigation();
  }

  /**
   * Get welcome message text
   */
  async getWelcomeMessage(): Promise<string> {
    return await this.navUserWelcome.textContent() || '';
  }
}

