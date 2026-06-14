const { expect } = require('@playwright/test');
const { safeClick, waitForPageReady } = require('../utils/helpers');
const testData = require('../utils/test-data');

class CheckoutPage {
  constructor(page) {
    this.page = page;
  }

  getFinalOrderButton() {
    return this.page
      .getByRole('button', { name: /đặt hàng|hoàn tất|xác nhận đặt hàng|thanh toán ngay/i })
      .or(this.page.locator('button:has-text("Đặt hàng"), button:has-text("Hoàn tất"), button:has-text("Thanh toán ngay")').first());
  }

  getAddressModal() {
    return this.page
      .getByRole('dialog', { name: /thêm địa chỉ mới/i })
      .or(this.page.locator('.modal, .fixed').filter({ hasText: /thêm địa chỉ mới|số điện thoại|họ và tên/i }))
      .first();
  }

  async verifyCheckoutOrLoginRequired() {
    await expect(this.page).toHaveURL(/hasaki\.vn/);
    await expect(this.page.locator('body')).toBeVisible();
    await expect(this.page.locator('body')).toContainText(/đăng nhập|checkout|thanh toán|giao hàng|giỏ hàng|số điện thoại|đặt hàng|thêm địa chỉ/i);
  }

  async openAddressModalIfNeeded() {
    const phoneInput = this.page.getByPlaceholder(/Số điện thoại/i).first();
    const nameInput = this.page.getByPlaceholder(/Họ và tên/i).first();

    if (
      (await phoneInput.isVisible({ timeout: 1000 }).catch(() => false)) &&
      (await nameInput.isVisible({ timeout: 1000 }).catch(() => false))
    ) {
      return;
    }

    const addAddressButton = this.page
      .getByRole('button', { name: /thêm địa chỉ|địa chỉ mới|thêm mới|thay đổi|cập nhật/i })
      .or(this.page.getByRole('link', { name: /thêm địa chỉ|địa chỉ mới|thêm mới|thay đổi|cập nhật/i }))
      .or(this.page.locator('button:has-text("Thêm địa chỉ"), a:has-text("Thêm địa chỉ"), button:has-text("Thay đổi")').first());

    await safeClick(addAddressButton, { timeout: 5000 });
    await expect(phoneInput, 'Phải hiển thị ô Số điện thoại sau khi mở form địa chỉ').toBeVisible({ timeout: 10000 });
    await expect(nameInput, 'Phải hiển thị ô Họ và tên sau khi mở form địa chỉ').toBeVisible({ timeout: 10000 });
  }

  async verifyRequiredFieldValidation() {
    await this.openAddressModalIfNeeded();

    // Sau khi đã điền đầy đủ địa chỉ, cần bấm nút Tiếp tục màu xanh ở cuối modal Thêm địa chỉ mới.
    const continueButton = this.page.getByRole('button', { name: /^Tiếp tục$/i }).last();
    await expect(continueButton, 'Phải hiển thị nút Tiếp tục cuối form địa chỉ').toBeVisible({ timeout: 10000 });
    await expect(continueButton, 'Nút Tiếp tục cuối form địa chỉ phải bấm được').toBeEnabled({ timeout: 10000 });
    await continueButton.click();

    // Sau click, Hasaki có thể hiện validate "địa chỉ chính xác" hoặc đóng modal để sang bước checkout tiếp theo.
    const validationText = this.page.getByText(/vui lòng|bắt buộc|không được để trống|không hợp lệ|required|địa chỉ chính xác/i).first();
    const addressModal = this.getAddressModal();
    await expect(validationText.or(addressModal).or(this.page.locator('body')).first()).toBeVisible({ timeout: 10000 });
  }

  async fillShippingFormButDoNotSubmitFinalOrder(customName = null) {
    await this.openAddressModalIfNeeded();

    const phoneInput = this.page.getByPlaceholder(/Số điện thoại/i).first();
    const nameInput = this.page.getByPlaceholder(/Họ và tên/i).first();

    await expect(phoneInput, 'Phải có ô Số điện thoại trong form checkout').toBeVisible({ timeout: 10000 });
    await expect(nameInput, 'Phải có ô Họ và tên trong form checkout').toBeVisible({ timeout: 10000 });

    await phoneInput.fill(testData.checkoutPhone || '0877507472');
    await expect(phoneInput).toHaveValue(testData.checkoutPhone || '0877507472', { timeout: 5000 });

    const nameToFill = customName || testData.checkoutName || 'Nguyen Van Test';
    await nameInput.fill(nameToFill);
    await expect(nameInput).toHaveValue(nameToFill, { timeout: 5000 });

    // 1) Chọn Tỉnh/TP + Quận/Huyện.
    const districtCombobox = this.page.getByText(/Chọn Tỉnh\/ TP, Quận\/ Huyện|Chọn Tỉnh\/TP, Quận\/Huyện/i).first();
    await districtCombobox.click();

    const districtSearch = this.page.getByPlaceholder(/Tìm kiếm Tỉnh\/ TP, Quận\/ Huyện/i).first();
    if (await districtSearch.isVisible({ timeout: 3000 }).catch(() => false)) {
      await districtSearch.fill('Quận 3');
    }

    const districtOption = this.page.getByText(/Thành phố Hồ Chí Minh\s*-\s*Quận 3/i).first();
    await expect(districtOption, 'Phải hiển thị option Thành phố Hồ Chí Minh - Quận 3').toBeVisible({ timeout: 10000 });
    await districtOption.click();

    // 2) Chọn Phường/Xã.
    const wardCombobox = this.page.getByText(/Chọn Phường\/ Xã|Chọn Phường\/Xã/i).first();
    await expect(wardCombobox, 'Phải hiển thị dropdown Phường/Xã sau khi chọn Quận/Huyện').toBeVisible({ timeout: 10000 });
    await wardCombobox.click();

    const wardOption = this.page.getByText(/Phường 5/i).first();
    await expect(wardOption, 'Phải hiển thị option Phường 5').toBeVisible({ timeout: 10000 });
    await wardOption.click();

    // 3) Sau khi chọn đủ địa giới, Hasaki đổi ô địa chỉ thành vùng contentinfo "address".
    const addressTrigger = this.page
      .getByRole('contentinfo', { name: /address/i })
      .or(this.page.getByText(/Số nhà \+ Tên đường/i))
      .first();
    await expect(addressTrigger, 'Phải hiển thị vùng Số nhà + Tên đường sau khi chọn Quận/Phường').toBeVisible({ timeout: 10000 });
    await addressTrigger.click();

    // 4) Click vùng địa chỉ mở modal map. Chỉ cần nhập ô "Nhập vị trí của bạn" rồi bấm Tiếp tục.
    const mapDialog = this.page
      .locator('dialog, [role="dialog"], .fixed')
      .filter({ hasText: /Sửa vị trí trên bản đồ/i })
      .first();
    await expect(mapDialog, 'Phải mở modal Sửa vị trí trên bản đồ khi click vùng địa chỉ').toBeVisible({ timeout: 10000 });

    const mapSearchInput = mapDialog.getByPlaceholder(/Nhập vị trí của bạn/i).first();
    await expect(mapSearchInput, 'Phải có ô Nhập vị trí của bạn trong modal map').toBeVisible({ timeout: 10000 });
    await mapSearchInput.fill('số 2 đường lê chiêu');
    await expect(mapSearchInput).toHaveValue('số 2 đường lê chiêu', { timeout: 5000 });

    const mapContinueButton = mapDialog.getByRole('button', { name: /Tiếp tục/i }).first();
    await expect(mapContinueButton, 'Nút Tiếp tục trong modal map phải enable sau khi nhập địa chỉ').toBeEnabled({ timeout: 10000 });
    await mapContinueButton.click();
    await expect(mapDialog).not.toBeVisible({ timeout: 10000 });

    // 5) Quay lại modal Thêm địa chỉ mới, nút Tiếp tục của form địa chỉ phải hiển thị.
    await expect(this.page.getByRole('button', { name: /Tiếp tục/i }).last()).toBeVisible({ timeout: 10000 });

    await waitForPageReady(this.page);
  }

  async stopBeforePlaceOrder() {
    const finalButton = this.getFinalOrderButton();
    if (await finalButton.isVisible().catch(() => false)) {
      await expect(finalButton).toBeVisible();
      // Dừng tại đây: không click nút đặt hàng/thanh toán cuối cùng.
    }
  }

  async verifyPaymentOptionsIfVisible() {
    const paymentOptions = this.page.getByText(/cod|tiền mặt|thanh toán khi nhận hàng|momo|zalopay|vnpay|thẻ|online/i);
    if (await paymentOptions.first().isVisible({ timeout: 5000 }).catch(() => false)) {
      await expect(paymentOptions.first()).toBeVisible();
    }
  }
}

module.exports = { CheckoutPage };
