const { test } = require('../utils/test-fixtures');
const { HomePage } = require('../pages/HomePage');
const { SearchPage } = require('../pages/SearchPage');
const { ProductDetailPage } = require('../pages/ProductDetailPage');
const testData = require('../utils/test-data');

async function openFirstProductFromSearch(page) {
  const homePage = new HomePage(page);
  await homePage.goto();
  await homePage.searchProduct(testData.searchValidKeyword);

  const searchPage = new SearchPage(page);
  await searchPage.verifySearchResultsVisible();
  await searchPage.openFirstProduct();

  return new ProductDetailPage(page);
}

test.describe('Product Detail - Chi tiết sản phẩm', () => {
  test('TC07 - Mở chi tiết sản phẩm từ kết quả tìm kiếm', async ({ page }) => {
    // Arrange

    // Act
    const productDetailPage = await openFirstProductFromSearch(page);

    // Assert
    await productDetailPage.verifyProductDetailLoaded();
  });

  test('TC08 - Kiểm tra thông tin chi tiết sản phẩm', async ({ page }) => {
    // Arrange

    // Act
    const productDetailPage = await openFirstProductFromSearch(page);

    // Assert
    await productDetailPage.verifyProductNameVisible();
    await productDetailPage.verifyProductPriceVisible();
    await productDetailPage.verifyProductImageVisible();
    await productDetailPage.verifyAddToCartButtonVisible();
  });

  test('TC09 - Kiểm tra nút thêm vào giỏ hàng trên trang chi tiết', async ({ page }) => {
    // Arrange
    const productDetailPage = await openFirstProductFromSearch(page);

    // Act
    await productDetailPage.verifyAddToCartButtonVisible();

    // Assert
    // Chỉ kiểm tra nút có thể hiển thị/click ở bước an toàn, không đặt hàng thật.
    await productDetailPage.addToCart();
  });
});
