const { defineConfig, devices } = require('@playwright/test');
require('dotenv').config();

const useRealChrome = process.env.USE_REAL_CHROME === 'true';
const chromePath = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

module.exports = defineConfig({
  testDir: './tests',
  timeout: 4 * 60 * 1000,
  expect: {
    timeout: 10 * 1000,
  },
  fullyParallel: false,
  retries: 1,
  workers: 1,
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['./reporters/excel-reporter.js']
  ],
  use: {
    baseURL: 'https://hasaki.vn',
    actionTimeout: 15 * 1000,
    navigationTimeout: 45 * 1000,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
    ignoreHTTPSErrors: true,
    locale: 'vi-VN',
    launchOptions: {
      args: ['--test-type', '--disable-notifications']
    }
  },
  projects: [
    {
      name: 'Real Chrome',
      use: {
        ...devices['Desktop Chrome'],
        channel: 'chrome',
        executablePath: chromePath,
        viewport: { width: 1366, height: 768 },
      },
      testIgnore: ['**/06-responsive.spec.js'],
    },
    {
      name: 'Desktop Chrome',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1366, height: 768 },
      },
      testIgnore: ['**/06-responsive.spec.js'],
    },
    {
      name: 'Mobile Chrome / Pixel 5',
      use: {
        ...devices['Pixel 5'],
        storageState: 'storageState.json',
      },
      testMatch: ['**/06-responsive.spec.js'],
    },
    {
      name: 'Mobile Safari / iPhone 12',
      use: {
        ...devices['iPhone 12'],
      },
      testMatch: ['**/06-responsive.spec.js'],
    },
  ],
});
