const { test, expect } = require('../utils/test-fixtures');
const { HomePage } = require('../pages/HomePage');
const { SearchPage } = require('../pages/SearchPage');
const { ProductDetailPage } = require('../pages/ProductDetailPage');
const { CartPage } = require('../pages/CartPage');
const testData = require('../utils/test-data');
const { waitForPageReady } = require('../utils/helpers');

/**
 * Thêm sản phẩm vào giỏ rồi mở trang giỏ hàng.
 * Không skip — nếu không thêm được thì fail luôn.
 */
async function addProductAndOpenCart(page) {
  const keywords = [testData.searchValidKeyword, testData.searchValidKeyword2, 'bioderma', 'sữa rửa mặt'];
  let lastStatus = 'not_attempted';

  for (const keyword of keywords) {
    const homePage = new HomePage(page);
    await homePage.goto();
    await homePage.searchProduct(keyword);

    const searchPage = new SearchPage(page);
    await searchPage.verifySearchResultsVisible();

    const hrefs = await page.locator('main a[href*="/san-pham/"]:has(img)').evaluateAll((links) =>
      [...new Set(links.map((link) => link.href).filter(Boolean))].slice(0, 5)
    );

    for (const href of hrefs) {
      await page.goto(href, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await waitForPageReady(page);

      const productDetailPage = new ProductDetailPage(page);
      const addResult = await productDetailPage.addToCartWithOptionalLogin(
        process.env.HASAKI_EMAIL,
        process.env.HASAKI_PASSWORD
      );
      lastStatus = addResult.status;

      if (addResult.status === 'added') {
        await page.goto('https://hasaki.vn/checkout/cart', { waitUntil: 'domcontentloaded', timeout: 60000 });
        await waitForPageReady(page);
        return new CartPage(page);
      }
    }
  }

  expect(lastStatus, 'Phải thêm sản phẩm vào giỏ thành công').toBe('added');
  return new CartPage(page);
}

/**
 * Mở thẳng trang giỏ hàng (dùng cho TC12/TC13 vì persistent profile đã có sản phẩm).
 * Nếu giỏ trống, thêm sản phẩm trước.
 */
async function ensureCartHasProduct(page) {
  await page.goto('https://hasaki.vn/checkout/cart', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await waitForPageReady(page);

  const cartPage = new CartPage(page);
  const isEmpty = await cartPage.getEmptyCartMessage().isVisible().catch(() => false);

  if (isEmpty) {
    // Giỏ trống — thêm sản phẩm rồi quay lại giỏ
    return await addProductAndOpenCart(page);
  }

  return cartPage;
}

test.describe('Cart - Giỏ hàng', () => {
  test('TC10 - Thêm sản phẩm vào giỏ hàng thành công', async ({ page }) => {
    // Act
    const cartPage = await addProductAndOpenCart(page);

    // Assert
    await cartPage.verifyCartPageLoaded();
    await cartPage.verifyProductInCart();
  });

  test('TC11 - Kiểm tra thông tin sản phẩm trong giỏ hàng', async ({ page }) => {
    // Act
    const cartPage = await addProductAndOpenCart(page);

    // Assert
    await cartPage.verifyProductInCart();
    await cartPage.verifyCartTotalVisible();
  });

  test('TC12 - Tăng giảm số lượng sản phẩm trong giỏ', async ({ page }) => {
    // Arrange — mở giỏ hàng, đảm bảo có sản phẩm
    const cartPage = await ensureCartHasProduct(page);
    await cartPage.verifyProductInCart();

    // Lấy số lượng trước khi tăng
    const quantityInput = cartPage.getQuantityInput();
    await expect(quantityInput).toBeVisible({ timeout: 10000 });
    const beforeValue = await quantityInput.inputValue();

    // Act — Tăng số lượng
    const increased = await cartPage.increaseQuantityIfAvailable();
    expect(increased, 'Phải thao tác được tăng số lượng sản phẩm trong giỏ hàng').toBeTruthy();

    const afterIncreaseValue = await quantityInput.inputValue();
    expect(Number(afterIncreaseValue), 'Số lượng phải tăng sau khi bấm tăng').toBeGreaterThan(Number(beforeValue));
    
    // Dừng 3s để xem kết quả tăng số lượng
    await page.waitForTimeout(3000);

    // Act — Giảm số lượng
    const decreased = await cartPage.decreaseQuantityIfAvailable();
    expect(decreased, 'Phải thao tác được giảm số lượng sản phẩm trong giỏ hàng').toBeTruthy();
    
    // Dừng 3s để xem kết quả giảm số lượng
    await page.waitForTimeout(3000);

    const afterDecreaseValue = await quantityInput.inputValue();
    expect(Number(afterDecreaseValue), 'Số lượng phải giảm sau khi bấm giảm').toBeLessThan(Number(afterIncreaseValue));
  });

  test('TC13 - Xóa sản phẩm khỏi giỏ hàng', async ({ page }) => {
    // Arrange — mở giỏ hàng, đảm bảo có sản phẩm
    const cartPage = await ensureCartHasProduct(page);
    await cartPage.verifyProductInCart();

    const beforeProductCount = await cartPage.getProductInCart().count();

    // Act
    const removed = await cartPage.removeProductIfAvailable();
    expect(removed, 'Phải thao tác được xóa sản phẩm khỏi giỏ hàng').toBeTruthy();

    // Assert — số sản phẩm trong giỏ phải giảm, hoặc giỏ hiển thị trạng thái trống
    await expect
      .poll(async () => {
        const emptyTextVisible = await page.getByText(/bạn chưa chọn sản phẩm|giỏ hàng trống|chưa có sản phẩm/i).isVisible().catch(() => false);
        if (emptyTextVisible) return 0;
        return await cartPage.getProductInCart().count();
      }, { timeout: 10000, message: 'Chờ số lượng sản phẩm trong giỏ giảm sau khi xóa' })
      .toBeLessThan(beforeProductCount);
  });
});
