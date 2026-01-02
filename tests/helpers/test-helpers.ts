import { Page } from '@playwright/test';
import { generateValidUser, UserData } from '@fixtures/users';

/**
 * UI test helper utilities
 */

/**
 * Wait for page to be fully loaded
 */
export async function waitForPageLoad(page: Page): Promise<void> {
  await page.waitForLoadState('networkidle');
  await page.waitForLoadState('domcontentloaded');
}

/**
 * Generate a unique email address
 */
export function generateUniqueEmail(): string {
  return `test${Date.now()}${Math.random().toString(36).substring(7)}@example.com`;
}

/**
 * Generate valid user data for UI tests
 */
export function getValidUserData(overrides?: Partial<UserData>): UserData {
  return generateValidUser({
    email: generateUniqueEmail(),
    ...overrides,
  });
}

/**
 * Wait for flash message to appear
 */
export async function waitForFlashMessage(
  page: Page,
  type: 'notice' | 'alert',
  timeout = 5000
): Promise<void> {
  const testId = type === 'notice' ? 'flash-notice' : 'flash-alert';
  await page.waitForSelector(`[data-testid="${testId}"]`, { state: 'visible', timeout });
}

/**
 * Get flash message text
 */
export async function getFlashMessage(page: Page, type: 'notice' | 'alert'): Promise<string> {
  const testId = type === 'notice' ? 'flash-notice' : 'flash-alert';
  const element = page.locator(`[data-testid="${testId}"]`);
  if (await element.isVisible().catch(() => false)) {
    return await element.textContent() || '';
  }
  return '';
}

/**
 * Verify flash message contains text
 */
export async function verifyFlashMessage(
  page: Page,
  type: 'notice' | 'alert',
  expectedText: string
): Promise<void> {
  await waitForFlashMessage(page, type);
  const message = await getFlashMessage(page, type);
  if (!message.includes(expectedText)) {
    throw new Error(`Expected flash message to contain "${expectedText}" but got "${message}"`);
  }
}

/**
 * Clear all cookies and local storage
 */
export async function clearBrowserState(page: Page): Promise<void> {
  await page.context().clearCookies();
  await page.evaluate(() => {
    if (typeof localStorage !== 'undefined') {
      localStorage.clear();
    }
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.clear();
    }
  });
}

/**
 * Take screenshot with timestamp
 */
export async function takeScreenshot(page: Page, name: string): Promise<void> {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  await page.screenshot({
    path: `test-results/screenshots/${name}-${timestamp}.png`,
    fullPage: true,
  });
}

/**
 * Wait for element to be removed from DOM
 */
export async function waitForElementRemoved(
  page: Page,
  selector: string,
  timeout = 10000
): Promise<void> {
  await page.waitForSelector(selector, { state: 'detached', timeout });
}

/**
 * Check if element exists
 */
export async function elementExists(page: Page, selector: string): Promise<boolean> {
  return await page.locator(selector).count() > 0;
}

/**
 * Get element count
 */
export async function getElementCount(page: Page, selector: string): Promise<number> {
  return await page.locator(selector).count();
}

