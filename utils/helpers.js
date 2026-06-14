const path = require('path');

/**
 * Đợi trang ở trạng thái đủ sẵn sàng để thao tác.
 * Không dùng waitForTimeout cố định để tránh test chậm và thiếu ổn định.
 */
async function waitForPageReady(page) {
  await page.waitForLoadState('domcontentloaded');
  try {
    await page.waitForLoadState('networkidle', { timeout: 8000 });
  } catch (error) {
    // Website thật có thể có chat/analytics chạy liên tục nên networkidle có thể timeout.
    // Bỏ qua timeout này vì DOM đã sẵn sàng.
  }
}

/**
 * Click an toàn: chỉ click khi element tồn tại và visible.
 * Trả về true nếu click thành công, false nếu không tìm thấy element.
 */
async function safeClick(locator, options = {}) {
  try {
    const count = await locator.count();
    if (count === 0) return false;

    const first = locator.first();
    if (!(await first.isVisible({ timeout: options.timeout || 3000 }).catch(() => false))) {
      return false;
    }

    await first.scrollIntoViewIfNeeded().catch(() => {});
    await first.click({ timeout: options.timeout || 5000, ...options });
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * Cuộn tới element trước khi thao tác.
 */
async function scrollToElement(locator) {
  try {
    if ((await locator.count()) > 0) {
      await locator.first().scrollIntoViewIfNeeded();
      return true;
    }
  } catch (error) {
    // Không fail test chỉ vì thao tác scroll hỗ trợ không thành công.
  }
  return false;
}

/**
 * Chụp screenshot bằng chứng vào test-results/evidence.
 */
async function takeEvidence(page, name) {
  const safeName = name.replace(/[^a-zA-Z0-9-_]/g, '_');
  const filePath = path.join('test-results', 'evidence', `${safeName}.png`);
  await page.screenshot({ path: filePath, fullPage: true });
  return filePath;
}

/**
 * Đóng popup/banner/chat nếu xuất hiện.
 * Selector được viết linh hoạt vì website thật có thể thay đổi popup theo thời điểm.
 */
async function closePopupIfVisible(page) {
  // Popup Hasaki có thể xuất hiện chậm sau khi DOM ready, đặc biệt trên mobile.
  // Vì vậy thử đóng nhiều vòng ngắn thay vì dùng waitForTimeout dài.
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const closeCandidates = [
      page.getByRole('button', { name: /đồng ý|từ chối|accept|agree|reject/i }).filter({ hasNot: page.locator('.cart_item, .item') }),
      page.locator('.modal .close, .modal .btn-close, [role="dialog"] .close, [role="dialog"] .btn-close'),
      page.locator('.popup-close, .fancybox-close-small, #onesignal-slidedown-cancel-button'),
      page.locator('[role="dialog"]').getByRole('button', { name: /close|đóng|×/i }),
      page.locator('.modal').getByLabel(/đóng|close/i),
      // Bổ sung các class thường gặp của popup marketing (như Insider, MoEngage, Hasaki Ads)
      page.locator('.ins-close-button, #ins-frameless-overlay, .close-btn, .close-button, [class*="close-popup"], [id*="close-btn"]')
    ];

    for (const candidate of closeCandidates) {
      await safeClick(candidate, { timeout: 1200 });
    }


    // Nếu có overlay còn mở, thử nhấn Escape để đóng modal mà không tác động nghiệp vụ.
    await page.keyboard.press('Escape').catch(() => {});
  }
}

module.exports = {
  closePopupIfVisible,
  safeClick,
  waitForPageReady,
  takeEvidence,
  scrollToElement,
};
