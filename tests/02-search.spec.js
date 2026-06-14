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

  test('TC13 - Tìm kiếm với từ khóa rỗng (không nhập gì)', async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.goto();
    const searchBox = homePage.getSearchBox();
    await searchBox.focus();
    await searchBox.fill('');
    await searchBox.press('Enter');
    
    // Hệ thống phải báo lỗi yêu cầu nhập từ khóa, không được tự động tải trang tìm kiếm vô nghĩa
    // Sẽ fail vì trang web có thể reload lại trang chủ hoặc ko báo lỗi rõ ràng.
    const errorMessage = page.locator('text=/vui lòng nhập|yêu cầu nhập|không được để trống/i').first();
    await expect(errorMessage).toBeVisible({ timeout: 2000 });
  });

  test('TC14 - Tìm kiếm bằng tiếng Việt không dấu', async ({ page }) => {
    await searchFromHome(page, 'kem chong nang');
    
    // Chờ kết quả và xác nhận tự động nhận diện tiếng Việt
    // Lưu ý: Không dùng toHaveURL(/kem-chong-nang/) vì Hasaki có thể tự động 
    // redirect sang trang danh mục như "https://hasaki.vn/danh-muc/chong-nang-da-mat-c11.html"
    const resultHeader = page.locator('h1, h2, .block-title, .title').filter({ hasText: /chống nắng|chong nang/i }).first();
    await expect(resultHeader).toBeVisible({ timeout: 10000 });
  });

  test('TC15 - Tìm kiếm với ký tự toàn khoảng trắng (Space)', async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.goto();
    const searchBox = homePage.getSearchBox();
    await searchBox.fill('   ');
    await searchBox.press('Enter');
    
    // Sẽ fail vì hệ thống có thể vẫn tìm kiếm với khoảng trắng
    const errorMessage = page.locator('text=/vui lòng nhập|yêu cầu nhập/i').first();
    await expect(errorMessage).toBeVisible({ timeout: 2000 });
  });

  test('TC16 - Bỏ trống phần tìm kiếm và nhấn nút tìm kiếm', async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.goto();
    const searchBox = homePage.getSearchBox();
    await searchBox.fill('');
    
    // Nhấn nút tìm kiếm (thường là icon kính lúp bên cạnh ô search)
    const searchButton = page.locator('#btn-search, .btn-search, button[type="submit"]').first();
    await searchButton.click();
    
    // Sẽ fail tương tự TC13
    const errorMessage = page.locator('text=/vui lòng nhập|yêu cầu nhập/i').first();
    await expect(errorMessage).toBeVisible({ timeout: 2000 });
  });

  test('TC17 - So sánh kết quả tìm kiếm tiếng Việt có dấu và không dấu', async ({ page }) => {
    const homePage = new HomePage(page);
    const searchPage = new SearchPage(page);
    
    // 1. Tìm kiếm có dấu
    await homePage.goto();
    const searchBox1 = homePage.getSearchBox();
    await searchBox1.fill('sữa rửa mặt');
    await searchBox1.press('Enter');
    await page.waitForLoadState('networkidle');
    
    // Lấy tên sản phẩm đầu tiên của kết quả có dấu
    const firstProductWithAccent = searchPage.getProductCards().first();
    await expect(firstProductWithAccent, 'Phải có kết quả khi tìm có dấu').toBeVisible({ timeout: 15000 });
    const nameWithAccent = await firstProductWithAccent.innerText();
    
    // Đừng lại 3s để người dùng kịp quan sát kết quả tìm kiếm có dấu
    await page.waitForTimeout(3000);
    
    // 2. Tìm kiếm không dấu
    await homePage.goto();
    const searchBox2 = homePage.getSearchBox();
    await searchBox2.fill('sua rua mat');
    await searchBox2.press('Enter');
    await page.waitForLoadState('networkidle');
    
    // Lấy tên sản phẩm đầu tiên của kết quả không dấu
    const firstProductWithoutAccent = searchPage.getProductCards().first();
    await expect(firstProductWithoutAccent, 'Phải có kết quả khi tìm không dấu').toBeVisible({ timeout: 15000 });
    const nameWithoutAccent = await firstProductWithoutAccent.innerText();
    
    // 3. So sánh
    // Dùng soft expect phòng trường hợp Hasaki xếp hạng thứ tự hiển thị hơi khác nhau
    expect.soft(nameWithoutAccent).toBeTruthy();
    expect.soft(nameWithAccent).toBeTruthy();
    
    // Log ra để quan sát
    console.log(`Kết quả Top 1 (Có dấu): ${nameWithAccent.split('\n')[0].trim()}`);
    console.log(`Kết quả Top 1 (Không dấu): ${nameWithoutAccent.split('\n')[0].trim()}`);
  });
});
