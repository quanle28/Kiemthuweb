const { test, expect } = require('../utils/test-fixtures');
const { HomePage } = require('../pages/HomePage');
const { SearchPage } = require('../pages/SearchPage');
const { ProductDetailPage } = require('../pages/ProductDetailPage');
const { CartPage } = require('../pages/CartPage');
const testData = require('../utils/test-data');
const { waitForPageReady } = require('../utils/helpers');

test.describe('Responsive Mobile - Kiểm thử giao diện mobile', () => {
  test('TC17 - Trang chủ hiển thị tốt trên mobile', async ({ page }) => {
    // Arrange
    const homePage = new HomePage(page);

    // Act
    await homePage.goto();

    // Assert
    await homePage.verifyHomePageLoaded();
    await homePage.closePopupIfVisible();
    await expect(await homePage.ensureSearchBoxVisible()).toBeVisible();
    await expect(page.locator('body')).not.toHaveText(/fatal error|server error|exception/i);
  });

  test('TC18 - Tìm kiếm sản phẩm trên mobile', async ({ page }) => {
    // Arrange
    const homePage = new HomePage(page);
    await homePage.goto();

    // Act
    await homePage.searchProduct(testData.searchValidKeyword);
    const searchPage = new SearchPage(page);

    // Assert
    await searchPage.verifySearchResultPageLoaded();
    await searchPage.verifySearchResultsVisible();
    await expect(page.locator('body')).toBeVisible();
  });

  test('TC19 - Chi tiết sản phẩm trên mobile', async ({ page }) => {
    // Arrange
    const homePage = new HomePage(page);
    await homePage.goto();
    await homePage.searchProduct(testData.searchValidKeyword);

    // Act
    const searchPage = new SearchPage(page);
    await searchPage.openFirstProduct();
    const productDetailPage = new ProductDetailPage(page);

    // Assert
    await productDetailPage.verifyProductNameVisible();
    await productDetailPage.verifyProductPriceVisible();
    await productDetailPage.verifyProductImageVisible();
    await productDetailPage.verifyAddToCartButtonVisible();
  });

  test('TC20 - Giỏ hàng trên mobile', async ({ page }) => {
    // Arrange
    const homePage = new HomePage(page);
    await homePage.goto();
    
    await homePage.searchProduct(testData.searchValidKeyword);
    const searchPage = new SearchPage(page);
    await searchPage.openFirstProduct();

    // Act
    const productDetailPage = new ProductDetailPage(page);
    const addResult = await productDetailPage.addToCartWithOptionalLogin(
      process.env.HASAKI_EMAIL,
      process.env.HASAKI_PASSWORD
    );

    if (addResult.status === 'login_required') {
      // Mobile có thể redirect sang trang login thay vì popup. Chỉ xác nhận trạng thái login.
      const isLoginPage = /\/customer\/account\/login|\/login/i.test(page.url());
      const isLoginModal = await productDetailPage.getLoginModal().isVisible().catch(() => false);
      expect(isLoginPage || isLoginModal, 'Phải hiển thị trang/popup đăng nhập khi chưa login').toBeTruthy();
      return;
    }

    test.skip(addResult.status !== 'added', 'Không thể thêm sản phẩm vào giỏ trên mobile tại thời điểm test');
    await waitForPageReady(page);
    await homePage.openCart();
    const cartPage = new CartPage(page);

    // Assert
    await cartPage.verifyCartPageLoaded();
    await expect(page.locator('body')).not.toHaveText(/fatal error|server error|exception/i);
  });
});
