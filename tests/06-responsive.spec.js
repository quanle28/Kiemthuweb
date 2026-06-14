const { test, expect } = require('../utils/test-fixtures');
const { HomePage } = require('../pages/HomePage');
const { SearchPage } = require('../pages/SearchPage');
const { ProductDetailPage } = require('../pages/ProductDetailPage');
const { CartPage } = require('../pages/CartPage');
const testData = require('../utils/test-data');
const { waitForPageReady } = require('../utils/helpers');

test.describe('Responsive Mobile - Kiểm thử giao diện mobile', () => {
  test('TC37 - Trang chủ hiển thị tốt trên mobile', async ({ page }) => {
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

  test('TC38 - Tìm kiếm sản phẩm trên mobile', async ({ page }) => {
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

  test('TC39 - Chi tiết sản phẩm trên mobile', async ({ page }) => {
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

  test('TC40 - Giỏ hàng trên mobile', async ({ page }) => {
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

  test('TC41 - Bấm mở menu (hamburger) trên mobile', async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.goto();
    
    // Nút hamburger trên mobile Hasaki hiện tại là button đầu tiên trong header (có chứa icon svg)
    // Hoặc sử dụng aria-label / name tuỳ thuộc vào code Hasaki
    const hamburger = page.locator('header button').first();
    
    // Highlight nút trước khi bấm để dễ quan sát khi chạy headed
    await hamburger.evaluate(node => node.style.border = '2px solid red').catch(() => {});
    
    // Bấm mở menu
    await hamburger.click();
    await page.waitForTimeout(2000); // Chờ menu trượt ra/UI update
  });

  test('TC42 - Kiểm tra thanh Bottom Navigation (Điều hướng đáy) trên Mobile', async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.goto();
    // Đợi 2-3s để popup quảng cáo (nếu có) có thời gian xuất hiện
    await page.waitForTimeout(2000);
    // Chủ động đóng lại lần nữa vì popup trên mobile thường trễ
    await homePage.closePopupIfVisible();
    

    // Lăn trang xuống dưới sâu một chút để kích hoạt Nút lên đầu trang (Back to top)
    await page.mouse.wheel(0, 1500);
    await page.waitForTimeout(1500);
    
    // Nút cuộn lên đầu trang (thường nằm ở góc phải dưới, có nền xám, chứa icon mũi tên)
    const backToTopBtn = page.locator('button.fixed.rounded-full:has(svg), button.bg-\\[\\#666\\].rounded-full.fixed, button:has(svg.-rotate-90)').first();
    
    // Nút này phải xuất hiện sau khi cuộn xuống
    await expect(backToTopBtn).toBeVisible({ timeout: 5000 });
    
    // Khoanh viền đỏ để user dễ nhìn thấy
    await backToTopBtn.evaluate(node => node.style.border = '3px solid red').catch(() => {});
    await page.waitForTimeout(1500);
    
    // Khi lăn ngược lên trên cùng, nút này sẽ biến mất
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(1500);
    await expect(backToTopBtn).toBeHidden({ timeout: 5000 });
  });

  test('TC43 - Kiểm tra tràn ngang layout trên Mobile khi cuộn trang', async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.goto();
    
    // Cuộn trang xuống thật sâu từ từ để dễ quan sát (Visual Scroll)
    for (let i = 0; i < 5; i++) {
      await page.mouse.wheel(0, 800);
      await page.waitForTimeout(400); // Đợi 1 chút giữa mỗi lần cuộn
    }
    
    // Thử vuốt ngang màn hình (giả lập kéo thả / touch drag trên điện thoại)
    const viewportSize = page.viewportSize();
    const startX = viewportSize.width * 0.8; // Bắt đầu từ 80% chiều rộng bên phải
    const endX = viewportSize.width * 0.2;   // Kéo sang 20% chiều rộng bên trái
    const centerY = viewportSize.height / 2;

    // Vuốt từ Phải sang Trái
    await page.mouse.move(startX, centerY);
    await page.mouse.down();
    await page.mouse.move(endX, centerY, { steps: 15 }); // steps giúp kéo từ từ
    await page.mouse.up();
    await page.waitForTimeout(1000);

    // Vuốt từ Trái sang Phải
    await page.mouse.move(endX, centerY);
    await page.mouse.down();
    await page.mouse.move(startX, centerY, { steps: 15 });
    await page.mouse.up();
    await page.waitForTimeout(1000);
    
    // Lấy kích thước để kiểm tra tràn ngang
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    
    // Không có phần tử nào bị tràn chiều rộng (overflow), không xuất hiện thanh cuộn ngang
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 5); // Cho phép sai số nhỏ

  });
});
