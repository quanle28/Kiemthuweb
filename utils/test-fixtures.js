const { chromium, expect, test: base } = require('@playwright/test');
const path = require('path');

require('dotenv').config();

const delayMs = Number(process.env.TEST_PAUSE_AFTER_EACH_MS || 3000);
const usePersistentRealChrome = process.env.USE_REAL_CHROME === 'true';
const chromePath = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const chromeUserDataDir = process.env.CHROME_USER_DATA_DIR || path.resolve(__dirname, '..', '.chrome-profile');

const test = base.extend({
  context: async ({ browser, browserName }, use, testInfo) => {
    const isPersistentProject = testInfo.project.name === 'Real Chrome' || testInfo.project.name === 'Mobile Chrome / Pixel 5';
    
    if (!usePersistentRealChrome || !isPersistentProject) {
      const projectUse = testInfo.project.use || {};
      const {
        channel,
        executablePath,
        launchOptions,
        ...contextOptions
      } = projectUse;

      // Pass the storageState explicitly or keep it in contextOptions
      const context = await browser.newContext(contextOptions);
      await use(context);
      await context.close();
      return;
    }

    if (browserName !== 'chromium') {
      throw new Error('Real Chrome persistent profile chỉ hỗ trợ Chromium/Chrome.');
    }

    const projectUse = testInfo.project.use || {};
    
    const launchArgs = ['--test-type', '--disable-notifications'];
    if (process.env.CHROME_PROFILE_DIRECTORY) {
      launchArgs.push(`--profile-directory=${process.env.CHROME_PROFILE_DIRECTORY}`);
    }

    const context = await chromium.launchPersistentContext(chromeUserDataDir, {
      executablePath: chromePath,
      headless: false,
      viewport: projectUse.viewport || { width: 1366, height: 768 },
      userAgent: projectUse.userAgent,
      deviceScaleFactor: projectUse.deviceScaleFactor,
      isMobile: projectUse.isMobile,
      hasTouch: projectUse.hasTouch,
      locale: 'vi-VN',
      ignoreHTTPSErrors: true,
      baseURL: 'https://hasaki.vn',
      ignoreDefaultArgs: ['--enable-automation'], // Vẫn giữ lệnh tắt thông báo
      args: launchArgs,
    });

    await use(context);
    await context.close();
  },

  page: async ({ context }, use) => {
    const page = context.pages()[0] || await context.newPage();
    await use(page);
  },

  // Tự động pause sau mỗi test (auto: true) thay vì dùng test.afterEach 
  // vì test.afterEach ở root file dùng chung sẽ bị Node cache và chỉ chạy cho file spec đầu tiên.
  autoPauseAfterEach: [async ({ page }, use, testInfo) => {
    await use();
    
    if (!delayMs || delayMs <= 0) {
      return;
    }

    console.log(`\nDừng ${delayMs / 1000}s sau testcase: ${testInfo.title}\n`);

    if (page && !page.isClosed()) {
      await page.waitForTimeout(delayMs);
      return;
    }

    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }, { auto: true }],
});

module.exports = { test, expect };
