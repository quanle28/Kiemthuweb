const { test, expect } = require('../utils/test-fixtures');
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
  test('TC07 - Tìm kiếm sản phẩm hợp lệ với từ khóa "kem chống nắng"', async ({ page }) => {
    // Arrange
    const keyword = testData.searchValidKeyword;

    // Act
    const searchPage = await searchFromHome(page, keyword);

    // Assert
    await searchPage.verifySearchResultPageLoaded();
    await searchPage.verifySearchResultsVisible();
    await searchPage.verifyProductCardsHaveNamePriceImage();
  });

  test('TC08 - Tìm kiếm sản phẩm hợp lệ với từ khóa "sữa rửa mặt"', async ({ page }) => {
    // Arrange
    const keyword = testData.searchValidKeyword2;

    // Act
    const searchPage = await searchFromHome(page, keyword);

    // Assert
    await searchPage.verifySearchResultPageLoaded();
    await searchPage.verifySearchResultsVisible();
  });

  test('TC09 - Tìm kiếm từ khóa không tồn tại', async ({ page }) => {
    // Arrange
    const keyword = testData.searchInvalidKeyword;

    // Act
    const searchPage = await searchFromHome(page, keyword);

    // Assert
    await searchPage.verifyNoCrashWhenSearchInvalid();
  });

  test('TC10 - Tìm kiếm với ký tự đặc biệt', async ({ page }) => {
    // Arrange
    const keyword = testData.specialKeyword;

    // Act
    const searchPage = await searchFromHome(page, keyword);

    // Assert
    await searchPage.verifyNoCrashWhenSearchInvalid();
  });

  test('TC11 - Click chọn sắp xếp (Sort by) kết quả tìm kiếm', async ({ page }) => {
    await searchFromHome(page, 'kem chống nắng');
    
    const sortBtn = page.getByText('Giá thấp đến cao').first();
    await sortBtn.scrollIntoViewIfNeeded().catch(() => {});
    
    // Highlight màu đỏ và dừng lại để quan sát trước khi click
    await sortBtn.evaluate(node => node.style.border = '2px solid red').catch(() => {});
    await page.waitForTimeout(1500);
    
    await sortBtn.click({ force: true });
    await page.waitForTimeout(2000);
  });

  test('TC12 - Tích vào bộ lọc Thương hiệu (Brand Filter)', async ({ page }) => {
    await searchFromHome(page, 'kem chống nắng');
    
    // Tìm phần tử bộ lọc Thương hiệu có chữ đúng chuẩn dạng "La Roche-Posay(xxx)" để KHÔNG BAO GIỜ bị nhầm vào sản phẩm
    const hasFilter = await page.evaluate(async () => {
        const sleep = ms => new Promise(r => setTimeout(r, ms));
        for (let i = 0; i < 15; i++) {
            const els = Array.from(document.querySelectorAll('a, label, div, span, li'));
            // Dùng Regex tìm chính xác phần tử chứa text "La Roche-Posay" kèm theo số lượng trong ngoặc đơn
            const brand = els.find(el => el.textContent.trim().match(/^La Roche-Posay\s*\(\d+\)$/i) && el.offsetHeight > 0);
            
            if (brand) {
                // Đẩy vào giữa màn hình cho dễ nhìn
                brand.scrollIntoView({ behavior: 'smooth', block: 'center' });
                brand.style.border = '2px solid red';
                // Đánh dấu lại để Playwright nhắm bắn
                brand.setAttribute('data-target-click', 'true');
                return true;
            }
            window.scrollBy(0, 250);
            await sleep(300);
        }
        return false;
    });
    
    if (hasFilter) {
        await page.waitForTimeout(2000); // Chờ user nhìn thấy viền đỏ
        // Nhắm bắn chính xác vào phần tử đã được đánh dấu
        await page.locator('[data-target-click="true"]').first().click({ force: true });
    } else {
        throw new Error("Không tìm thấy bộ lọc La Roche-Posay trên sidebar");
    }
    
    await page.waitForTimeout(2000);
  });

  test('TC13 @demo-fail DEMO FAIL - Nhập từ khóa tìm kiếm nhưng mong muốn ô tìm kiếm bị ẩn đi', async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.goto();
    const searchBox = homePage.getSearchBox();
    await searchBox.fill('tẩy trang');
    await expect(searchBox).toBeHidden({ timeout: 2000 });
  });

  test('TC14 @demo-fail EXPECTED DEMO FAIL - Mong đợi kết quả tìm kiếm "sữa rửa mặt" trả về hình ảnh Laptop', async ({ page }) => {
    await searchFromHome(page, 'sữa rửa mặt');
    const img = page.locator('.product-img img').first();
    await expect(img).toHaveAttribute('src', /laptop/, { timeout: 2000 });
  });
});
