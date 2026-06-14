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
  test('TC18 - Mở chi tiết sản phẩm từ kết quả tìm kiếm', async ({ page }) => {
    // Arrange

    // Act
    const productDetailPage = await openFirstProductFromSearch(page);

    // Assert
    await productDetailPage.verifyProductDetailLoaded();
  });

  test('TC19 - Kiểm tra thông tin chi tiết sản phẩm', async ({ page }) => {
    // Arrange

    // Act
    const productDetailPage = await openFirstProductFromSearch(page);

    // Assert
    await productDetailPage.verifyProductNameVisible();
    await productDetailPage.verifyProductPriceVisible();
    await productDetailPage.verifyProductImageVisible();
    await productDetailPage.verifyAddToCartButtonVisible();
  });

  test('TC20 - Kiểm tra nút thêm vào giỏ hàng trên trang chi tiết', async ({ page }) => {
    // Arrange
    const productDetailPage = await openFirstProductFromSearch(page);

    // Act
    await productDetailPage.verifyAddToCartButtonVisible();

    // Assert
    // Chỉ kiểm tra nút có thể hiển thị/click ở bước an toàn, không đặt hàng thật.
    await productDetailPage.addToCart();
  });

  test('TC21 - Click vào hình thu nhỏ (thumbnail) để xem ảnh', async ({ page }) => {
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

  test('TC22 - Cuộn xuống và click "Xem thêm" ở phần mô tả sản phẩm', async ({ page }) => {
    await openFirstProductFromSearch(page);
    
    // Định vị sơ bộ để cuộn xuống khu vực Mô tả trước
    const descTab = page.getByText('Mô tả', { exact: true }).first();
    await descTab.scrollIntoViewIfNeeded().catch(() => {});
    await page.evaluate(() => window.scrollBy(0, -100)); // Lùi lại chút xíu tránh dính menu
    
    // Định vị nút "Xem thêm" thứ 2 trên trang (do nút 1 nằm ở phần giao hàng)
    const targetBtn = page.locator('a, button, span').filter({ hasText: /^Xem thêm/i }).nth(1);
    let found = false;
    
    // Cuộn xuống từ từ, nếu thấy nút Xem thêm thứ 2 lọt vào giữa màn hình thì dừng
    for (let i = 0; i < 20; i++) {
        await page.evaluate(() => window.scrollBy(0, 200));
        await page.waitForTimeout(300); // Nhịp cuộn vừa phải để mắt nhìn kịp
        
        if (await targetBtn.isVisible().catch(() => false)) {
            const box = await targetBtn.boundingBox();
            // Phải nằm hoàn toàn trong màn hình và cách top > 150px (né header)
            if (box && box.height > 0 && box.y > 150 && box.y < (await page.evaluate(() => window.innerHeight)) - 50) {
                found = true;
                break;
            }
        }
    }

    if (found) {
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

  test('TC23 - Bấm chuyển sang tab Đánh giá / Nhận xét', async ({ page }) => {
    await openFirstProductFromSearch(page);
    
    const reviewTab = page.getByText('Đánh giá', { exact: true }).first();
    await reviewTab.scrollIntoViewIfNeeded().catch(() => {});
    await page.evaluate(() => window.scrollBy(0, -100)); // Tránh sticky header
    await reviewTab.click({ force: true });
    
    await page.waitForTimeout(1000);
  });

  test('TC24 - Kiểm tra tính năng thay đổi số lượng sản phẩm mua', async ({ page }) => {
    await openFirstProductFromSearch(page);
    
    // Tìm ô input số lượng
    const qtyInput = page.locator('input.qty-input, input[name="qty"], input#qty, input.number, input.qty').first();
    await qtyInput.scrollIntoViewIfNeeded().catch(() => {});
    // Thay đổi số lượng mua thành 9
    await qtyInput.click({ clickCount: 3 }); // Click 3 lần để bôi đen toàn bộ số cũ
    await page.waitForTimeout(200);
    await page.keyboard.type('9');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(1000); // Chờ 1 chút để UI cập nhật trạng thái
    
    // Ô input nhận số lượng mới
    await expect(qtyInput).toHaveValue('9');
  });

  test('TC25 - Nhập số lượng mua là số âm (-5) tại trang Chi tiết sản phẩm', async ({ page }) => {
    await openFirstProductFromSearch(page);
    
    const qtyInput = page.locator('input.qty-input, input[name="qty"], input#qty, input.number, input.qty').first();
    await qtyInput.scrollIntoViewIfNeeded().catch(() => {});
    
    // Nhập '-5'
    await qtyInput.fill('-5');
    await qtyInput.press('Enter');
    
    // Hệ thống không hiển thị báo lỗi mà sẽ tự động reset hoặc ngăn chặn việc nhập số âm
    // Ta kiểm tra xem giá trị cuối cùng trong ô input có phải là số hợp lệ (lớn hơn 0) hay không
    await page.waitForTimeout(1000);
    const currentValue = await qtyInput.inputValue();
    expect(Number(currentValue)).toBeGreaterThan(0);
  });
});
