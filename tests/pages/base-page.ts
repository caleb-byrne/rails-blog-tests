import { Page, Locator } from '@playwright/test';

export class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Navigate to a specific URL
   */
  async goto(url: string): Promise<void> {
    await this.page.goto(url);
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Wait for an element to be visible
   */
  async waitForElement(selector: string, timeout = 10000): Promise<Locator> {
    const element = this.page.locator(selector);
    await element.waitFor({ state: 'visible', timeout });
    return element;
  }

  /**
   * Wait for an element to be visible using data-testid
   */
  async waitForTestId(testId: string, timeout = 10000): Promise<Locator> {
    return this.waitForElement(`[data-testid="${testId}"]`, timeout);
  }

  /**
   * Click an element by data-testid
   */
  async clickTestId(testId: string): Promise<void> {
    const element = await this.waitForTestId(testId);
    await element.click();
  }

  /**
   * Fill an input field by data-testid
   */
  async fillTestId(testId: string, value: string): Promise<void> {
    const element = await this.waitForTestId(testId);
    await element.fill(value);
  }

  /**
   * Get text content by data-testid
   */
  async getTextByTestId(testId: string): Promise<string> {
    const element = await this.waitForTestId(testId);
    return await element.textContent() || '';
  }

  /**
   * Check if element is visible by data-testid
   */
  async isVisibleByTestId(testId: string): Promise<boolean> {
    const element = this.page.locator(`[data-testid="${testId}"]`);
    return await element.isVisible().catch(() => false);
  }

  /**
   * Wait for URL to match pattern
   */
  async waitForURL(urlPattern: string | RegExp, timeout = 10000): Promise<void> {
    await this.page.waitForURL(urlPattern, { timeout });
  }

  /**
   * Get current URL
   */
  getCurrentURL(): string {
    return this.page.url();
  }

  /**
   * Wait for flash message to appear
   */
  async waitForFlashMessage(type: 'notice' | 'alert', timeout = 5000): Promise<Locator> {
    const testId = type === 'notice' ? 'flash-notice' : 'flash-alert';
    return await this.waitForTestId(testId, timeout);
  }

  /**
   * Get flash message text
   */
  async getFlashMessage(type: 'notice' | 'alert'): Promise<string> {
    const element = await this.waitForFlashMessage(type);
    return await element.textContent() || '';
  }

  /**
   * Take a screenshot (for debugging)
   */
  async takeScreenshot(name: string): Promise<void> {
    await this.page.screenshot({ path: `test-results/screenshots/${name}.png`, fullPage: true });
  }

  /**
   * Wait for navigation to complete
   */
  async waitForNavigation(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Reload the page
   */
  async reload(): Promise<void> {
    await this.page.reload();
    await this.waitForNavigation();
  }
}

