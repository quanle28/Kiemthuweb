const { expect } = require('@playwright/test');
const { closePopupIfVisible, safeClick, waitForPageReady } = require('../utils/helpers');

class HomePage {
  constructor(page) {
    this.page = page;
  }

  async goto() {
    // Website thật có nhiều ảnh/banner/analytics nên event "load" đôi khi rất lâu.
    // Chỉ chờ DOMContentLoaded là đủ để thao tác với header/search.
    await this.page.goto('/', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await waitForPageReady(this.page);
    await this.closePopupIfVisible();
  }

  async closePopupIfVisible() {
    await closePopupIfVisible(this.page);
  }

  getSearchBox() {
    // Hasaki thường đổi placeholder ô tìm kiếm theo chiến dịch marketing.
    // Vì vậy không chỉ match chữ "tìm", mà ưu tiên textbox trong Header và loại trừ email newsletter.
    return this.page
      .getByPlaceholder(/tìm kiếm|tìm sản phẩm|bạn cần tìm|tìm trong/i)
      .or(this.page.getByRole('searchbox'))
      .or(this.page.locator('header input:not([type="email"]), [role="banner"] input:not([type="email"])').first())
      .or(this.page.locator('input[type="text"]:not([type="email"]), input:not([type="email"])').first())
      .first();
  }

  getCartLink() {
    return this.page
      .getByRole('link', { name: /giỏ hàng|cart/i })
      .or(this.page.getByRole('button', { name: /giỏ hàng|cart/i }))
      .or(this.page.locator('a[href*="cart"], a[href*="gio-hang"], .cart').first());
  }

  async verifyHomePageLoaded() {
    await expect(this.page).toHaveURL(/hasaki\.vn/);
    await expect(this.page).toHaveTitle(/Hasaki|HASAKI|Mỹ phẩm|Spa|Clinic/i);
  }

  async ensureSearchBoxVisible() {
    const searchBox = this.getSearchBox();
    if (await searchBox.isVisible({ timeout: 2000 }).catch(() => false)) {
      return searchBox;
    }

    const mobileSearchButton = this.page.getByRole('button', { name: /tìm kiếm/i }).first();
    if (await mobileSearchButton.isVisible({ timeout: 5000 }).catch(() => false)) {
      await mobileSearchButton.click();
    }

    await expect(searchBox).toBeVisible({ timeout: 10000 });
    return searchBox;
  }

  async verifyHeaderElements() {
    await expect(await this.ensureSearchBoxVisible()).toBeVisible();
    await expect(this.getCartLink()).toBeVisible();
  }

  async searchProduct(keyword) {
    const searchBox = await this.ensureSearchBoxVisible();
    await searchBox.fill(keyword);
    await searchBox.press('Enter');
    await waitForPageReady(this.page);
    await this.closePopupIfVisible();
  }

  async openCart() {
    // Đi thẳng vào URL giỏ hàng ổn định hơn click icon header vì header có nhiều element trùng text/icon.
    await this.page.goto('/checkout/cart', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await waitForPageReady(this.page);
    await this.closePopupIfVisible();
  }

  async openLoginOrAccount() {
    const loginLocator = this.page
      .getByRole('link', { name: /đăng nhập|tài khoản|account|login/i })
      .or(this.page.getByRole('button', { name: /đăng nhập|tài khoản|account|login/i }))
      .or(this.page.locator('a[href*="login"], a[href*="customer"], a[href*="account"]').first());

    const clicked = await safeClick(loginLocator);
    if (!clicked) {
        // Trên mobile, nút đăng nhập nằm trong menu sidebar. Để nhanh và ổn định, navigate thẳng tới URL.
        await this.page.goto('/customer/account/login', { waitUntil: 'domcontentloaded', timeout: 30000 });
    }
    await waitForPageReady(this.page);
  }
}

module.exports = { HomePage };
