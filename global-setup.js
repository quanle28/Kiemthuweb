const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function globalSetup() {
  if (process.env.USE_REAL_CHROME !== 'true') {
    return;
  }

  const storageStatePath = path.resolve(__dirname, 'storageState.json');
  const shouldRefreshSession = process.env.REFRESH_LOGIN_SESSION === 'true';

  if (fs.existsSync(storageStatePath) && !shouldRefreshSession) {
    console.log('\nĐã có storageState.json, bỏ qua bước đăng nhập thủ công.');
    console.log('Nếu muốn đăng nhập/lưu session lại, set REFRESH_LOGIN_SESSION="true" trong .env rồi chạy lại test.\n');
    return;
  }

  const executablePath = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const userDataDir = process.env.CHROME_USER_DATA_DIR;

  if (!userDataDir) {
    throw new Error('USE_REAL_CHROME=true nhưng chưa cấu hình CHROME_USER_DATA_DIR trong file .env');
  }

  let context;
  try {
    context = await chromium.launchPersistentContext(userDataDir, {
      executablePath,
      headless: false,
      viewport: { width: 1366, height: 768 },
      locale: 'vi-VN',
      ignoreHTTPSErrors: true,
      args: process.env.CHROME_PROFILE_DIRECTORY
        ? [`--profile-directory=${process.env.CHROME_PROFILE_DIRECTORY}`]
        : [],
    });
  } catch (error) {
    throw new Error(
      `Không mở được Chrome profile thật. Nguyên nhân thường gặp là profile đang được Chrome khác sử dụng.\n\n` +
      `Cách xử lý:\n` +
      `1. Tắt toàn bộ cửa sổ Chrome đang mở.\n` +
      `2. Kiểm tra Task Manager và End task mọi process chrome.exe còn chạy nền.\n` +
      `3. Chạy lại lệnh test Real Chrome.\n\n` +
      `Profile đang cấu hình: ${userDataDir} / ${process.env.CHROME_PROFILE_DIRECTORY || '(default)'}\n\n` +
      `Lỗi gốc: ${error.message}`
    );
  }

  const page = context.pages()[0] || await context.newPage();
  await page.goto('https://hasaki.vn', { waitUntil: 'domcontentloaded', timeout: 60000 });

  console.log('\nĐã mở Chrome thật với profile cố định. Nếu chưa đăng nhập Hasaki, hãy đăng nhập thủ công trong cửa sổ Chrome này.');
  console.log('Sau khi đăng nhập xong, quay lại terminal và nhấn Enter để lưu session.\n');

  await new Promise((resolve) => process.stdin.once('data', resolve));
  await context.storageState({ path: storageStatePath });
  await context.close();

  console.log('Đã lưu session vào storageState.json. Các test sẽ dùng lại trạng thái đăng nhập này.\n');
}

module.exports = globalSetup;
