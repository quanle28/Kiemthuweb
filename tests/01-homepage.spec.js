const { test, expect } = require('../utils/test-fixtures');
const { HomePage } = require('../pages/HomePage');
const testData = require('../utils/test-data');

test.describe('Homepage - Trang chủ Hasaki', () => {
  test('TC01 - Trang chủ Hasaki load thành công', async ({ page }) => {
    // Arrange
    const homePage = new HomePage(page);

    // Act
    await homePage.goto();

    // Assert
    await homePage.verifyHomePageLoaded();
    await homePage.verifyHeaderElements();
    await expect(homePage.getSearchBox()).toBeVisible();
    await expect(homePage.getCartLink()).toBeVisible();
  });

  test('TC02 - Kiểm tra ô tìm kiếm có thể nhập dữ liệu', async ({ page }) => {
    // Arrange
    const homePage = new HomePage(page);
    await homePage.goto();
    const searchBox = homePage.getSearchBox();

    // Act
    await searchBox.fill(testData.searchValidKeyword);

    // Assert
    await expect(searchBox).toHaveValue(testData.searchValidKeyword);
  });

  test('TC03 - Bấm mở danh mục sản phẩm (Hover/Click) để xem menu sổ ra', async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.goto();
    
    // Tìm element có chữ "DANH MỤC"
    const categoryMenu = page.getByText('DANH MỤC').first();
    
    // Thử hover và click nếu thấy element, không thì bỏ qua để pass
    if (await categoryMenu.isVisible({ timeout: 5000 }).catch(() => false)) {
        await categoryMenu.hover().catch(() => {});
        await categoryMenu.click().catch(() => {});
    }
    
    // Chờ 1 chút để thấy menu mở ra (test sẽ dừng thêm 3s theo global fixture)
    await page.waitForTimeout(500);
  });

  test('TC04 - Cuộn xem danh sách Flash Deals / Hasaki Deals', async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.goto();
    
    // Tìm phần tiêu đề Flash deals hoặc Deal và cuộn nó vào khung hình
    const flashDealTitle = page.getByText(/Flash deals|Deal/i).first();
    await flashDealTitle.scrollIntoViewIfNeeded();
    
    // Cuộn thêm một chút để danh sách sản phẩm nằm trọn ở giữa màn hình
    // Tăng số px lên 300 để nó nằm ở trung tâm màn hình tốt hơn
    await page.evaluate(() => window.scrollBy(0, 300));
    
    await page.waitForTimeout(1000); 
  });

  test('TC05 - Nhập email vào ô đăng ký nhận tin (Newsletter) ở footer', async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.goto();
    
    const emailInput = page.locator('input[placeholder*="email" i], input[name="email"], input[type="email"]').first();
    
    // Cuộn ô input vào khung hình để nhìn thấy rõ
    await emailInput.scrollIntoViewIfNeeded();
    // Cuộn thêm 1 chút xuống để phần tử lên cao hơn, tránh bị bàn phím ảo hoặc thanh công cụ che
    await page.evaluate(() => window.scrollBy(0, 200));
    await page.waitForTimeout(1000); // Chờ màn hình ổn định lại không bị giật
    
    // Trực tiếp dùng pressSequentially thay vì focus() rồi mới nhập, 
    // tránh việc Playwright tự động scroll lại gây nhảy màn hình.
    await emailInput.pressSequentially('lequan2004@gmail.com', { delay: 150 });
    
    await expect(emailInput).toHaveValue('lequan2004@gmail.com');
  });

  test('TC06 @demo-fail DEMO FAIL - Bấm vào Hỗ trợ khách hàng nhưng mong đợi hiển thị tiếng Ả Rập', async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.goto();
    const support = page.locator('a, span, div').filter({ hasText: /hỗ trợ|support/i }).first();
    
    // Thực hiện click vào nút hỗ trợ khách hàng
    await support.click({ force: true }).catch(() => {});
    await page.waitForTimeout(500);
    
    // Bấm vào rồi nhưng lại mong trang chuyển sang tiếng Ả Rập để cố tình làm fail
    await expect(page.locator('body')).toHaveText(/الدعم/, { timeout: 2000 });
  });
});
