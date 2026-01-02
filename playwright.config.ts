import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const baseURL = process.env.BASE_URL || 'http://localhost:3000';

export default defineConfig({
  testDir: './tests/specs',
  outputDir: './test-results/artifacts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 2,
  workers: 4,
  timeout: 30000, // 30 seconds default timeout per test
  expect: {
    timeout: 5000, // 5 seconds timeout for assertions
  },
  reporter: [
    ['html', { outputFolder: 'test-results/html-report' }],
    ['list'],
    ['json', { outputFile: 'test-results/results.json' }],
  ],
  
  // Global settings (can be overridden per project)
  use: {
    baseURL,
    trace: 'on-first-retry',
  },

  projects: [
    // UI Tests - Browser-based tests for happy paths
    {
      name: 'ui-chromium',
      testMatch: /.*\.spec\.ts$/,
      testDir: './tests/specs/ui',
      timeout: 60000, // 60 seconds for UI tests
      use: { 
        ...devices['Desktop Chrome'],
        baseURL,
        trace: 'on-first-retry',
        screenshot: 'only-on-failure',
        video: 'retain-on-failure',
      },
    },
    // Temporarily disabled other browsers for debugging
    // {
    //   name: 'ui-firefox',
    //   testMatch: /.*\.spec\.ts$/,
    //   testDir: './tests/specs/ui',
    //   timeout: 60000,
    //   use: { 
    //     ...devices['Desktop Firefox'],
    //     baseURL,
    //     trace: 'on-first-retry',
    //     screenshot: 'only-on-failure',
    //     video: 'retain-on-failure',
    //   },
    // },
    // {
    //   name: 'ui-webkit',
    //   testMatch: /.*\.spec\.ts$/,
    //   testDir: './tests/specs/ui',
    //   timeout: 60000,
    //   use: { 
    //     ...devices['Desktop Safari'],
    //     baseURL,
    //     trace: 'on-first-retry',
    //     screenshot: 'only-on-failure',
    //     video: 'retain-on-failure',
    //   },
    // },
    // API Tests - No browser, faster execution
    {
      name: 'api',
      testMatch: /.*\.spec\.ts$/,
      testDir: './tests/specs/api',
      timeout: 15000, // 15 seconds for API tests (faster)
      use: {
        baseURL,
        // API tests don't need video/screenshots
      },
    },
  ],

  // webServer disabled - ensure Rails app is running manually on http://localhost:3000
  // webServer: {
  //   command: 'echo "Please ensure your Rails app is running on ' + baseURL + '"',
  //   url: baseURL,
  //   reuseExistingServer: !process.env.CI,
  //   timeout: 120000,
  // },
});

