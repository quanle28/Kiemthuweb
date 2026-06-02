const { expect } = require('@playwright/test');
const { safeClick, waitForPageReady } = require('../utils/helpers');

class CartPage {
  constructor(page) {
    this.page = page;
  }

  getCartContainer() {
    return this.page.locator('body').filter({ hasText: /giỏ hàng|sản phẩm|tạm tính|thanh toán|đặt hàng/i });
  }

  getProductInCart() {
    return this.page.locator(
      'main a[href*="/san-pham/"]:has(img), main [class*="cart" i]:has(img):has-text("đ"), main [class*="item" i]:has(img):has-text("đ")'
    );
  }

  getEmptyCartMessage() {
    return this.page.getByText(/bạn chưa chọn sản phẩm|giỏ hàng trống|chưa có sản phẩm/i);
  }

  getCheckoutButton() {
    return this.page
      .getByRole('button', { name: /thanh toán|đặt hàng|tiến hành|mua hàng/i })
      .or(this.page.getByRole('link', { name: /thanh toán|đặt hàng|tiến hành|mua hàng/i }))
      .or(this.page.locator('button:has-text("Thanh toán"), a:has-text("Thanh toán"), button:has-text("Đặt hàng"), a:has-text("Đặt hàng")').first());
  }

  async verifyCartPageLoaded() {
    await expect(this.page).toHaveURL(/hasaki\.vn\/checkout\/cart/i, { timeout: 15000 });
    await expect(this.page.locator('body')).not.toHaveText(/fatal error|server error|exception/i);
    await expect(this.getCartContainer()).toBeVisible();
  }

  async verifyProductInCart() {
    const emptyCartText = await this.getEmptyCartMessage().isVisible().catch(() => false);
    if (emptyCartText) {
      throw new Error('Giỏ hàng đang trống sau khi bấm thêm giỏ. Có thể sản phẩm chưa được thêm thành công hoặc website tự đồng bộ/xóa giỏ hàng.');
    }

    await expect(this.getProductInCart().first()).toBeVisible({ timeout: 15000 });
  }

  getQuantityInput() {
    // Ô số lượng nằm trong bảng giỏ hàng, cùng cell với nút Increase/Descrease
    return this.page.locator('main table').getByRole('textbox').first();
  }

  async increaseQuantityIfAvailable() {
    const increaseBtn = this.page.getByRole('button', { name: /increase btn/i }).first();
    if (!(await increaseBtn.isVisible({ timeout: 5000 }).catch(() => false))) {
      return false;
    }

    const quantityInput = this.getQuantityInput();
    const beforeValue = await quantityInput.inputValue();
    await increaseBtn.click();
    await expect(quantityInput).not.toHaveValue(beforeValue, { timeout: 15000 });
    await waitForPageReady(this.page);
    return true;
  }

  async decreaseQuantityIfAvailable() {
    const decreaseBtn = this.page.getByRole('button', { name: /descrease btn/i }).first();
    if (!(await decreaseBtn.isVisible({ timeout: 5000 }).catch(() => false))) {
      return false;
    }

    const quantityInput = this.getQuantityInput();
    const beforeValue = await quantityInput.inputValue();
    await decreaseBtn.click();
    await expect(quantityInput).not.toHaveValue(beforeValue, { timeout: 15000 });
    await waitForPageReady(this.page);
    return true;
  }

  async removeProductIfAvailable() {
    const removeButton = this.page
      .getByRole('button', { name: /^xóa$/i })
      .first();

    const clicked = await safeClick(removeButton, { timeout: 5000 });
    if (clicked) {
      const confirmButton = this.page.getByRole('button', { name: /đồng ý|ok|xác nhận|yes/i });
      await safeClick(confirmButton, { timeout: 3000 });
      await waitForPageReady(this.page);
    }
    return clicked;
  }

  async verifyCartTotalVisible() {
    const totalLocator = this.page
      .getByText(/tạm tính:\s*\d[\d\.,]*\s*đ|tổng cộng:\s*\d[\d\.,]*\s*đ/i)
      .or(this.page.locator('main').getByText(/\d[\d\.,]*\s*đ|₫/).last())
      .first();
    await expect(totalLocator).toBeVisible({ timeout: 10000 });
  }

  async proceedToCheckoutIfAvailable() {
    const clicked = await safeClick(this.getCheckoutButton());
    if (clicked) {
      await waitForPageReady(this.page);
    }
    return clicked;
  }
}

module.exports = { CartPage };
