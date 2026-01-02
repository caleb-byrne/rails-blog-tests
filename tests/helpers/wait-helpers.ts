import { Page, Locator } from '@playwright/test';

/**
 * Custom wait conditions for UI elements
 */

/**
 * Wait for network request to complete
 */
export async function waitForNetworkIdle(page: Page, timeout = 30000): Promise<void> {
  await page.waitForLoadState('networkidle', { timeout });
}

/**
 * Wait for specific HTTP response
 */
export async function waitForResponse(
  page: Page,
  urlPattern: string | RegExp,
  timeout = 30000
): Promise<void> {
  await page.waitForResponse(
    response => {
      const url = response.url();
      if (typeof urlPattern === 'string') {
        return url.includes(urlPattern);
      }
      return urlPattern.test(url);
    },
    { timeout }
  );
}

/**
 * Wait for element to be visible and stable
 */
export async function waitForStableElement(
  locator: Locator,
  timeout = 10000
): Promise<void> {
  await locator.waitFor({ state: 'visible', timeout });
  
  // Wait for element to be stable (not moving)
  let previousBoundingBox = await locator.boundingBox();
  await new Promise<void>(resolve => {
    if (typeof setTimeout !== 'undefined') {
      setTimeout(() => resolve(), 100);
    } else {
      resolve();
    }
  });
  let currentBoundingBox = await locator.boundingBox();
  
  let attempts = 0;
  while (
    previousBoundingBox &&
    currentBoundingBox &&
    (previousBoundingBox.x !== currentBoundingBox.x ||
      previousBoundingBox.y !== currentBoundingBox.y) &&
    attempts < 10
  ) {
    previousBoundingBox = currentBoundingBox;
    await new Promise<void>(resolve => {
      if (typeof setTimeout !== 'undefined') {
        setTimeout(() => resolve(), 100);
      } else {
        resolve();
      }
    });
    currentBoundingBox = await locator.boundingBox();
    attempts++;
  }
}

/**
 * Wait for text to appear in element
 */
export async function waitForText(
  locator: Locator,
  text: string,
  timeout = 10000
): Promise<void> {
  await locator.waitFor({ state: 'visible', timeout });
  let attempts = 0;
  const maxAttempts = timeout / 100;
  
  while (attempts < maxAttempts) {
    const content = await locator.textContent();
    if (content && content.includes(text)) {
      return;
    }
    await new Promise<void>(resolve => {
      if (typeof setTimeout !== 'undefined') {
        setTimeout(() => resolve(), 100);
      } else {
        resolve();
      }
    });
    attempts++;
  }
  
  throw new Error(`Text "${text}" not found in element within ${timeout}ms`);
}

/**
 * Wait for element count to match expected
 */
export async function waitForElementCount(
  page: Page,
  selector: string,
  expectedCount: number,
  timeout = 10000
): Promise<void> {
  let attempts = 0;
  const maxAttempts = timeout / 100;
  
  while (attempts < maxAttempts) {
    const count = await page.locator(selector).count();
    if (count === expectedCount) {
      return;
    }
    await new Promise<void>(resolve => {
      if (typeof setTimeout !== 'undefined') {
        setTimeout(() => resolve(), 100);
      } else {
        resolve();
      }
    });
    attempts++;
  }
  
  const actualCount = await page.locator(selector).count();
  throw new Error(
    `Expected ${expectedCount} elements but found ${actualCount} within ${timeout}ms`
  );
}

/**
 * Wait for URL to change
 */
export async function waitForURLChange(
  page: Page,
  currentURL: string,
  timeout = 10000
): Promise<void> {
  let attempts = 0;
  const maxAttempts = timeout / 100;
  
  while (attempts < maxAttempts) {
    const url = page.url();
    if (url !== currentURL) {
      return;
    }
    await new Promise<void>(resolve => {
      if (typeof setTimeout !== 'undefined') {
        setTimeout(() => resolve(), 100);
      } else {
        resolve();
      }
    });
    attempts++;
  }
  
  throw new Error(`URL did not change from "${currentURL}" within ${timeout}ms`);
}

/**
 * Wait for form to be ready (all inputs visible)
 */
export async function waitForFormReady(
  page: Page,
  inputSelectors: string[],
  timeout = 10000
): Promise<void> {
  for (const selector of inputSelectors) {
    await page.waitForSelector(selector, { state: 'visible', timeout });
  }
}

/**
 * Wait for table to have data
 */
export async function waitForTableData(
  page: Page,
  tableSelector: string,
  minRows = 1,
  timeout = 10000
): Promise<void> {
  await page.waitForSelector(tableSelector, { state: 'visible', timeout });
  
  let attempts = 0;
  const maxAttempts = timeout / 100;
  
  while (attempts < maxAttempts) {
    const rowCount = await page.locator(`${tableSelector} tbody tr`).count();
    if (rowCount >= minRows) {
      return;
    }
    await new Promise<void>(resolve => {
      if (typeof setTimeout !== 'undefined') {
        setTimeout(() => resolve(), 100);
      } else {
        resolve();
      }
    });
    attempts++;
  }
  
  throw new Error(`Table did not have at least ${minRows} row(s) within ${timeout}ms`);
}

