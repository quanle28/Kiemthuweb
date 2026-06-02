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
});
