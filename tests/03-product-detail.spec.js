const { test, expect } = require('../utils/test-fixtures');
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
  test('TC15 - Mở chi tiết sản phẩm từ kết quả tìm kiếm', async ({ page }) => {
    // Arrange

    // Act
    const productDetailPage = await openFirstProductFromSearch(page);

    // Assert
    await productDetailPage.verifyProductDetailLoaded();
  });

  test('TC16 - Kiểm tra thông tin chi tiết sản phẩm', async ({ page }) => {
    // Arrange

    // Act
    const productDetailPage = await openFirstProductFromSearch(page);

    // Assert
    await productDetailPage.verifyProductNameVisible();
    await productDetailPage.verifyProductPriceVisible();
    await productDetailPage.verifyProductImageVisible();
    await productDetailPage.verifyAddToCartButtonVisible();
  });

  test('TC17 - Kiểm tra nút thêm vào giỏ hàng trên trang chi tiết', async ({ page }) => {
    // Arrange
    const productDetailPage = await openFirstProductFromSearch(page);

    // Act
    await productDetailPage.verifyAddToCartButtonVisible();

    // Assert
    // Chỉ kiểm tra nút có thể hiển thị/click ở bước an toàn, không đặt hàng thật.
    await productDetailPage.addToCart();
  });

  test('TC18 - Click vào hình thu nhỏ (thumbnail) để xem ảnh', async ({ page }) => {
    await openFirstProductFromSearch(page);
    await page.waitForTimeout(1000); // Đợi load ảnh
    
    // Click lần lượt vào 3 ảnh thu nhỏ tiếp theo (index 1, 2, 3)
    for (let i = 1; i <= 3; i++) {
        await page.evaluate((idx) => {
            const imgs = Array.from(document.querySelectorAll('img')).filter(img => img.width > 20 && img.width < 150 && img.offsetHeight > 0);
            if (imgs.length > idx) {
                imgs[idx].scrollIntoView({ behavior: 'smooth', block: 'center' });
                imgs[idx].style.border = '2px solid red'; // Khoanh đỏ ảnh chuẩn bị click
                imgs[idx].click();
            }
        }, i);
        
        await page.waitForTimeout(1500); // Dừng 1.5s để user xem ảnh lớn vừa thay đổi
        
        // Xóa viền đỏ sau khi xem xong
        await page.evaluate((idx) => {
            const imgs = Array.from(document.querySelectorAll('img')).filter(img => img.width > 20 && img.width < 150 && img.offsetHeight > 0);
            if (imgs.length > idx) imgs[idx].style.border = '';
        }, i);
    }
  });

  test('TC19 - Cuộn xuống và click "Xem thêm" ở phần mô tả sản phẩm', async ({ page }) => {
    await openFirstProductFromSearch(page);
    
    // Định vị sơ bộ để cuộn xuống khu vực Mô tả trước
    const descTab = page.getByText('Mô tả', { exact: true }).first();
    await descTab.scrollIntoViewIfNeeded().catch(() => {});
    await page.evaluate(() => window.scrollBy(0, -100)); // Lùi lại chút xíu tránh dính menu
    
    // Định vị TẤT CẢ các thẻ có khả năng là nút bấm (a, button, span) bắt đầu bằng chữ "Xem thêm"
    const readMoreBtns = page.locator('a, button, span').filter({ hasText: /^Xem thêm/i });
    let targetBtn = null;
    
    // Cuộn xuống từ từ, nếu thấy 1 trong các nút trên lọt vào giữa màn hình thì dừng
    for (let i = 0; i < 20; i++) {
        await page.evaluate(() => window.scrollBy(0, 200));
        await page.waitForTimeout(300); // Nhịp cuộn vừa phải để mắt nhìn kịp
        
        const count = await readMoreBtns.count();
        for (let j = 0; j < count; j++) {
            const btn = readMoreBtns.nth(j);
            if (await btn.isVisible().catch(() => false)) {
                const box = await btn.boundingBox();
                // Phải nằm hoàn toàn trong màn hình và cách top > 150px (né header)
                if (box && box.height > 0 && box.y > 150 && box.y < (await page.evaluate(() => window.innerHeight)) - 50) {
                    targetBtn = btn;
                    break;
                }
            }
        }
        
        if (targetBtn) break;
    }

    if (targetBtn) {
        // Dừng lại 2.5 giây để user KỊP NHÌN THẤY chính xác NÚT Xem thêm bị khoanh đỏ (không bị nhầm div)
        await targetBtn.evaluate(node => node.style.border = '2px solid red').catch(() => {});
        await page.waitForTimeout(2500);
        
        // Dùng Playwright click thẳng vào nút đó
        await targetBtn.click({ force: true });
    } else {
        throw new Error("Cuộn hết 20 lần nhưng không tìm thấy NÚT Xem thêm nào (thẻ a, button, span) trên màn hình");
    }
    
    await page.waitForTimeout(2000);
  });

  test('TC20 - Bấm chuyển sang tab Đánh giá / Nhận xét', async ({ page }) => {
    await openFirstProductFromSearch(page);
    
    const reviewTab = page.getByText('Đánh giá', { exact: true }).first();
    await reviewTab.scrollIntoViewIfNeeded().catch(() => {});
    await page.evaluate(() => window.scrollBy(0, -100)); // Tránh sticky header
    await reviewTab.click({ force: true });
    
    await page.waitForTimeout(1000);
  });

  test('TC21 @demo-fail DEMO FAIL - Mong đợi nút "Thêm vào giỏ hàng" biến thành "HẾT HÀNG"', async ({ page }) => {
    const productDetailPage = await openFirstProductFromSearch(page);
    const btn = productDetailPage.getAddToCartButton();
    
    // Khoanh viền để demo
    await btn.evaluate(node => node.style.border = '2px solid red').catch(() => {});
    await page.waitForTimeout(500);
    
    // Bấm vào chữ Giỏ hàng / Chọn mua
    await btn.click();
    
    // Mong đợi nút này là HẾT HÀNG (Sẽ fail vì nút này vẫn đang là Thêm vào giỏ hàng)
    await expect(btn).toHaveText('HẾT HÀNG', { timeout: 2000 });
  });
});
