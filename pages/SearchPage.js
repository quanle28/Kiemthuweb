const { expect } = require('@playwright/test');
const { safeClick, waitForPageReady, closePopupIfVisible } = require('../utils/helpers');

class SearchPage {
  constructor(page) {
    this.page = page;
  }

  getProductCards() {
    // Chỉ lấy item/link sản phẩm thật trong vùng main.
    // Tránh bắt nhầm link danh mục/brand như /danh-muc/... có ảnh nhưng không có giá.
    return this.page.locator(
      'main [data-testid*="product" i], main .product-item, main .item_sp_hasaki, main .ProductGridItem, main a[href*="/san-pham/"]:has(img)'
    );
  }

  getFirstProductLink() {
    // Chỉ lấy link chi tiết sản phẩm thật trong danh sách kết quả.
    // Tránh fallback '.html' quá rộng vì có thể mở nhầm link danh mục/brand.
    return this.page
      .getByRole('link', { name: /view .* details/i })
      .or(this.page.locator('main a[href*="/san-pham/"]:has(img)'))
      .first();
  }

  async verifySearchResultPageLoaded() {
    await expect(this.page).toHaveURL(/hasaki\.vn/);
    const body = this.page.locator('body');
    await expect(body).toBeVisible();
    await expect(body).not.toHaveText(/fatal error|server error|exception/i);
  }

  async verifySearchResultsVisible() {
    const cards = this.getProductCards();
    await expect(cards.first()).toBeVisible({ timeout: 15000 });
  }

  async verifyNoCrashWhenSearchInvalid() {
    await this.verifySearchResultPageLoaded();
    const content = this.page.locator('body');
    await expect(content).not.toHaveText(/fatal error|stack trace|sql syntax|warning:/i);
  }

  async openFirstProduct() {
    // Trang search có thể re-render/lazy-load khiến element bị detach.
    // Retry tối đa 3 lần để đảm bảo click được.
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        await closePopupIfVisible(this.page);
        const firstProduct = this.getFirstProductLink();
        await expect(firstProduct).toBeVisible({ timeout: 15000 });
        await firstProduct.scrollIntoViewIfNeeded();
        await firstProduct.click();
        await waitForPageReady(this.page);
        await closePopupIfVisible(this.page);
        return;
      } catch (e) {
        if (attempt === 2) throw e;
        await this.page.waitForTimeout(1000);
      }
    }
  }

  async verifyProductCardsHaveNamePriceImage() {
    const firstCard = this.getProductCards().first();
    await expect(firstCard).toBeVisible({ timeout: 15000 });

    await expect(firstCard.locator('img').first()).toBeVisible();
    await expect(firstCard).toContainText(/\d[\d\.,]*\s*đ|₫|Liên hệ/i);

    const text = (await firstCard.innerText()).trim();
    expect(text.length).toBeGreaterThan(5);
  }
}

module.exports = { SearchPage };
