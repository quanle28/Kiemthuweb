const { test } = require('../utils/test-fixtures');
const { HomePage } = require('../pages/HomePage');
const { SearchPage } = require('../pages/SearchPage');
const testData = require('../utils/test-data');

async function searchFromHome(page, keyword) {
  const homePage = new HomePage(page);
  await homePage.goto();
  await homePage.searchProduct(keyword);
  return new SearchPage(page);
}

test.describe('Search - Tìm kiếm sản phẩm', () => {
  test('TC03 - Tìm kiếm sản phẩm hợp lệ với từ khóa "kem chống nắng"', async ({ page }) => {
    // Arrange
    const keyword = testData.searchValidKeyword;

    // Act
    const searchPage = await searchFromHome(page, keyword);

    // Assert
    await searchPage.verifySearchResultPageLoaded();
    await searchPage.verifySearchResultsVisible();
    await searchPage.verifyProductCardsHaveNamePriceImage();
  });

  test('TC04 - Tìm kiếm sản phẩm hợp lệ với từ khóa "sữa rửa mặt"', async ({ page }) => {
    // Arrange
    const keyword = testData.searchValidKeyword2;

    // Act
    const searchPage = await searchFromHome(page, keyword);

    // Assert
    await searchPage.verifySearchResultPageLoaded();
    await searchPage.verifySearchResultsVisible();
  });

  test('TC05 - Tìm kiếm từ khóa không tồn tại', async ({ page }) => {
    // Arrange
    const keyword = testData.searchInvalidKeyword;

    // Act
    const searchPage = await searchFromHome(page, keyword);

    // Assert
    await searchPage.verifyNoCrashWhenSearchInvalid();
  });

  test('TC06 - Tìm kiếm với ký tự đặc biệt', async ({ page }) => {
    // Arrange
    const keyword = testData.specialKeyword;

    // Act
    const searchPage = await searchFromHome(page, keyword);

    // Assert
    await searchPage.verifyNoCrashWhenSearchInvalid();
  });
});
