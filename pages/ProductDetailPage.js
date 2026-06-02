const { expect } = require('@playwright/test');
const { safeClick, waitForPageReady, closePopupIfVisible } = require('../utils/helpers');

class ProductDetailPage {
  constructor(page) {
    this.page = page;
  }

  getProductName() {
    return this.page.locator('h1').or(this.page.locator('[class*="product" i][class*="name" i]').first());
  }

  getProductPrice() {
    return this.page
      .locator('text=/\\d[\\d\\.,]*\\s*đ|₫/')
      .or(this.page.locator('[class*="price" i]').filter({ hasText: /\d/ }).first());
  }

  getProductImage() {
    return this.page
      .getByRole('img', { name: /ảnh\s*\d+|product image/i })
      .or(this.page.locator('img[alt*="ảnh" i]:not([src*="loadding"]):not([src*="loading"])'))
      .first();
  }

  getAddToCartButton() {
    // Scope trong main để tránh bấm nhầm icon giỏ hàng trên header.
    // Desktop thường có "Giỏ hàng"; mobile Hasaki dùng CTA như "Mua online NowFree 2H...".
    return this.page
      .locator('main button:has-text("Giỏ hàng"), main button:has-text("Thêm vào giỏ"), main button:has-text("Chọn mua"), main button:has-text("Mua online")')
      .or(this.page.getByRole('button', { name: /giỏ hàng|thêm vào giỏ|chọn mua|mua online/i }))
      .or(this.page.locator('main [class*="product" i] button:has-text("Giỏ hàng"), main [class*="buy" i]:has-text("Giỏ hàng"), main [class*="buy" i]:has-text("Mua online")'))
      .first();
  }

  getLoginModal() {
    // Desktop: modal [role="dialog"] hoặc .modal. Mobile: thẻ main hoặc form chứa tiêu đề Đăng nhập
    return this.page
      .locator('[role="dialog"]:has-text("Đăng nhập")')
      .or(this.page.locator('.modal:has-text("Đăng nhập")'))
      .or(this.page.locator('form:has(input[type="password"])'))
      .first();
  }

  getLoginEmailInput() {
    return this.page
      .locator('input[name="username"], input[type="email"], input[placeholder*="email" i], input[placeholder*="tài khoản" i]')
      .filter({ state: 'visible' })
      .first();
  }

  getLoginPasswordInput() {
    return this.page
      .locator('input[type="password"], input[name="password"]')
      .filter({ state: 'visible' })
      .first();
  }

  getLoginSubmitButton() {
    return this.getLoginModal()
      .locator('button, [role="button"], input[type="submit"], .btn-login, .btn')
      .filter({ hasText: /đăng nhập/i })
      .first();
  }

  async isLoginRequiredVisible() {
    // Kiểm tra popup modal đăng nhập (desktop).
    const modalVisible = await this.getLoginModal().first().isVisible({ timeout: 5000 }).catch(() => false);
    if (modalVisible) return true;

    // Mobile Hasaki có thể redirect sang trang login thay vì popup.
    const url = this.page.url();
    if (/\/customer\/account\/login|\/login/i.test(url)) return true;

    // Nếu có text "Đăng nhập" nổi bật trên trang (không phải footer).
    const loginText = this.page.locator('h1:has-text("Đăng nhập"), h2:has-text("Đăng nhập")').first();
    return loginText.isVisible({ timeout: 2000 }).catch(() => false);
  }

  async loginFromModal(email, password) {
    const loginModal = this.getLoginModal();
    await expect(loginModal).toBeVisible({ timeout: 10000 });

    const emailInput = this.getLoginEmailInput();
    await emailInput.click();
    await this.page.waitForTimeout(500); 
    await emailInput.clear();
    await emailInput.pressSequentially(email, { delay: 50 });
    await expect(emailInput).toHaveValue(email, { timeout: 5000 });

    const passInput = this.getLoginPasswordInput();
    await passInput.click();
    await this.page.waitForTimeout(200);
    await passInput.clear();
    await passInput.pressSequentially(password, { delay: 50 });
    await expect(passInput).toHaveValue(password, { timeout: 5000 });

    // Blur để kích hoạt validate form (nếu có) thay vì click h1 (dễ dính nút Back)
    await passInput.blur().catch(() => {});
    await this.page.waitForTimeout(500);

    const submitButton = this.getLoginSubmitButton();
    await expect(submitButton).toBeVisible({ timeout: 10000 });
    await submitButton.click();
    await waitForPageReady(this.page);

    const stillOpen = await loginModal.isVisible({ timeout: 15000 }).catch(() => false);
    if (stillOpen) {
      const modalText = await loginModal.innerText().catch(() => 'Login modal vẫn hiển thị');
      const requiresOtp = /xác thực|mã xác thực|otp|vui lòng kiểm tra hộp thư/i.test(modalText);

      if (requiresOtp) {
        console.log('\nHasaki yêu cầu OTP. Hãy nhập mã OTP thủ công trong trình duyệt đang mở, sau đó bấm Tiếp tục. Test sẽ chờ tối đa 3 phút.\n');
        await expect(loginModal).not.toBeVisible({ timeout: 180000 });
        await waitForPageReady(this.page);
        return;
      }

      throw new Error(`Đăng nhập Hasaki chưa thành công hoặc website yêu cầu xác thực thêm. Nội dung popup: ${modalText}`);
    }
  }

  async verifyProductDetailLoaded() {
    await expect(this.page).toHaveURL(/hasaki\.vn/);
    await expect(this.page.locator('body')).not.toHaveText(/fatal error|server error|exception/i);
    await this.verifyProductNameVisible();
  }

  async verifyProductNameVisible() {
    await expect(this.getProductName()).toBeVisible({ timeout: 15000 });
  }

  async verifyProductPriceVisible() {
    await expect(this.getProductPrice().first()).toBeVisible({ timeout: 15000 });
  }

  async verifyProductImageVisible() {
    await closePopupIfVisible(this.page);
    const image = this.getProductImage();
    if (await image.isVisible({ timeout: 15000 }).catch(() => false)) {
      await expect(image).toBeVisible();
      return;
    }

    // Mobile có thể lazy-load ảnh chính chậm; chỉ fail nếu hoàn toàn không có ảnh sản phẩm thật trong DOM.
    const nonLoadingImages = await this.page
      .getByRole('img', { name: /ảnh\s*\d+|product image/i })
      .or(this.page.locator('img[alt*="ảnh" i]:not([src*="loadding"]):not([src*="loading"])'))
      .count();
    expect(nonLoadingImages, 'Trang chi tiết phải có ít nhất một ảnh sản phẩm thật, không tính ảnh loading').toBeGreaterThan(0);
  }

  async verifyAddToCartButtonVisible() {
    const button = this.getAddToCartButton();
    const hasButton = await button.first().isVisible({ timeout: 8000 }).catch(() => false);
    if (!hasButton) {
      const bodyText = await this.page.locator('body').innerText();
      expect(bodyText.length, 'Trang chi tiết vẫn load nhưng sản phẩm có thể hết hàng/không bán online tại thời điểm test').toBeGreaterThan(100);
      return false;
    }
    await expect(button.first()).toBeVisible();
    return true;
  }

  getHeaderCartBadge() {
    // Desktop: button "Cart Nav" chứa số. Mobile: link "cart" chứa text dạng "Cart Icon 0".
    return this.page
      .getByRole('button', { name: /cart nav/i })
      .or(this.page.getByRole('link', { name: /^cart$/i }))
      .first();
  }

  async getHeaderCartCount() {
    const badge = this.getHeaderCartBadge();
    const text = await badge.innerText({ timeout: 3000 }).catch(() => '0');
    const match = text.match(/(\d+)/);
    const count = match ? Number(match[1]) : 0;
    return Number.isNaN(count) ? 0 : count;
  }

  async waitForCartCountToIncrease(previousCount) {
    await expect
      .poll(async () => this.getHeaderCartCount(), {
        timeout: 15000,
        message: 'Chờ số lượng giỏ hàng trên header tăng sau khi bấm thêm giỏ',
      })
      .toBeGreaterThan(previousCount);
  }

  async addToCart() {
    const hasButton = await this.verifyAddToCartButtonVisible();
    if (!hasButton) {
      return { status: 'not_available', loginRequired: false };
    }

    const previousCartCount = await this.getHeaderCartCount();
    await safeClick(this.getAddToCartButton());
    await waitForPageReady(this.page);

    // Mobile Hasaki: nút CTA đầu tiên ("Mua online") có thể mở bottom-sheet modal
    // với nút "THÊM VÀO GIỎ HÀNG". Cần bấm nút này để thực sự thêm giỏ.
    // Dùng :visible để tránh bắt nhầm nút ẩn trong DOM.
    const bottomSheetAddBtn = this.page.locator('button:has-text("Thêm vào giỏ hàng"):visible').first();
    
    try {
      // Đợi modal bottom sheet hiện lên
      await bottomSheetAddBtn.waitFor({ state: 'visible', timeout: 3000 });
      await bottomSheetAddBtn.click();
      await waitForPageReady(this.page);
      await this.page.waitForTimeout(1000); // Chờ API add to cart xử lý (nếu có)
    } catch (error) {
      // Bỏ qua nếu không có bottom sheet (ví dụ bản web thường hoặc layout thay đổi)
    }

    const loginRequired = await this.isLoginRequiredVisible();
    if (loginRequired) {
      // Website thật yêu cầu đăng nhập trước khi thêm giỏ.
      // Đây là kết quả hợp lệ nếu không cấu hình tài khoản test.
      return { status: 'login_required', loginRequired: true };
    }

    await this.waitForCartCountToIncrease(previousCartCount);
    return { status: 'added', loginRequired: false };
  }

  async addToCartWithOptionalLogin(email, password) {
    const firstResult = await this.addToCart();
    if (firstResult.status !== 'login_required') {
      return firstResult;
    }

    if (!email || !password) {
      return firstResult;
    }

    await this.loginFromModal(email, password);

    // Sau khi đăng nhập thành công, bấm lại nút thêm giỏ vì lần bấm đầu chỉ mở popup login.
    const previousCartCount = await this.getHeaderCartCount();
    await safeClick(this.getAddToCartButton());
    await waitForPageReady(this.page);

    if (await this.isLoginRequiredVisible()) {
      return { status: 'login_required', loginRequired: true };
    }

    await this.waitForCartCountToIncrease(previousCartCount);
    return { status: 'added', loginRequired: false };
  }

  async changeQuantityIfAvailable(quantity) {
    const quantityInput = this.page.locator('input[type="number"], input[name*="qty" i], input[name*="quantity" i]').first();
    if ((await quantityInput.count()) === 0 || !(await quantityInput.isVisible().catch(() => false))) {
      return false;
    }
    await quantityInput.fill(String(quantity));
    return true;
  }
}

module.exports = { ProductDetailPage };
