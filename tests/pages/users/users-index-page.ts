import { Page, Locator } from '@playwright/test';
import { BasePage } from '../base-page';
import { UserShowPage } from './user-show-page';
import { SignupPage } from '../auth/signup-page';

export class UsersIndexPage extends BasePage {
  // Selectors using data-testid from Rails views
  readonly newUserBtn: Locator;
  readonly usersTable: Locator;
  readonly tableRows: Locator;

  constructor(page: Page) {
    super(page);
    this.newUserBtn = this.page.locator('[data-testid="new-user-btn"]');
    this.usersTable = this.page.locator('.table');
    this.tableRows = this.page.locator('.table tbody tr');
  }

  /**
   * Navigate to users index page
   */
  async goto(): Promise<void> {
    await this.page.goto('/users');
    await this.waitForNavigation();
  }

  /**
   * Check if all components are visible
   */
  async verifyComponentsVisible(): Promise<void> {
    await this.newUserBtn.waitFor({ state: 'visible' });
    await this.usersTable.waitFor({ state: 'visible' });
  }

  /**
   * Verify table displays correct columns
   */
  async verifyTableColumns(): Promise<void> {
    const headers = this.page.locator('.table thead th');
    await headers.nth(0).waitFor({ state: 'visible' }); // Name
    await headers.nth(1).waitFor({ state: 'visible' }); // Email
    await headers.nth(2).waitFor({ state: 'visible' }); // Bio
    await headers.nth(3).waitFor({ state: 'visible' }); // Actions
  }

  /**
   * Get number of users in table
   */
  async getUserCount(): Promise<number> {
    return await this.tableRows.count();
  }

  /**
   * Click Show button for a specific user
   */
  async clickShowUser(userId: number): Promise<UserShowPage> {
    const showBtn = this.page.locator(`[data-testid="show-user-btn-${userId}"]`);
    await showBtn.click();
    await this.waitForNavigation();
    return new UserShowPage(this.page);
  }

  /**
   * Click Edit button for a specific user
   */
  async clickEditUser(userId: number): Promise<void> {
    const editBtn = this.page.locator(`[data-testid="edit-user-btn-${userId}"]`);
    await editBtn.click();
    await this.waitForNavigation();
  }

  /**
   * Click Delete button for a specific user
   */
  async clickDeleteUser(userId: number): Promise<void> {
    // Set up dialog handler BEFORE clicking
    this.page.once('dialog', async dialog => {
      await dialog.accept();
    });
    const deleteBtn = this.page.locator(`[data-testid="delete-user-btn-${userId}"]`);
    await deleteBtn.click();
    await this.waitForNavigation();
  }

  /**
   * Click New User button
   */
  async clickNewUser(): Promise<SignupPage> {
    await this.newUserBtn.click();
    await this.waitForNavigation();
    return new SignupPage(this.page);
  }

  /**
   * Get user data from table row by index
   */
  async getUserDataByIndex(index: number): Promise<{ name: string; email: string; bio: string }> {
    const row = this.tableRows.nth(index);
    const name = await row.locator('td').nth(0).textContent() || '';
    const email = await row.locator('td').nth(1).textContent() || '';
    const bio = await row.locator('td').nth(2).textContent() || '';
    return { name, email, bio };
  }

  /**
   * Check if user exists in table by email
   */
  async userExistsByEmail(email: string): Promise<boolean> {
    const count = await this.tableRows.count();
    for (let i = 0; i < count; i++) {
      const userData = await this.getUserDataByIndex(i);
      if (userData.email === email) {
        return true;
      }
    }
    return false;
  }
}

