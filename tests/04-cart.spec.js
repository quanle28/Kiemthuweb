const { test, expect } = require('../utils/test-fixtures');
const { HomePage } = require('../pages/HomePage');
const { SearchPage } = require('../pages/SearchPage');
const { ProductDetailPage } = require('../pages/ProductDetailPage');
const { CartPage } = require('../pages/CartPage');
const testData = require('../utils/test-data');
const { waitForPageReady } = require('../utils/helpers');

/**
 * Thêm sản phẩm vào giỏ rồi mở trang giỏ hàng.
 * Không skip — nếu không thêm được thì fail luôn.
 */
async function addProductAndOpenCart(page) {
  const keywords = [testData.searchValidKeyword, testData.searchValidKeyword2, 'bioderma', 'sữa rửa mặt'];
  let lastStatus = 'not_attempted';

  for (const keyword of keywords) {
    const homePage = new HomePage(page);
    await homePage.goto();
    await homePage.searchProduct(keyword);

    const searchPage = new SearchPage(page);
    await searchPage.verifySearchResultsVisible();

    const hrefs = await page.locator('main a[href*="/san-pham/"]:has(img)').evaluateAll((links) =>
      [...new Set(links.map((link) => link.href).filter(Boolean))].slice(0, 5)
    );

    for (const href of hrefs) {
      await page.goto(href, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await waitForPageReady(page);

      const productDetailPage = new ProductDetailPage(page);
      const addResult = await productDetailPage.addToCartWithOptionalLogin(
        process.env.HASAKI_EMAIL,
        process.env.HASAKI_PASSWORD
      );
      lastStatus = addResult.status;

      if (addResult.status === 'added') {
        await page.goto('https://hasaki.vn/checkout/cart', { waitUntil: 'domcontentloaded', timeout: 60000 });
        await waitForPageReady(page);
        return new CartPage(page);
      }
    }
  }

  expect(lastStatus, 'Phải thêm sản phẩm vào giỏ thành công').toBe('added');
  return new CartPage(page);
}

/**
 * Mở thẳng trang giỏ hàng (dùng cho TC12/TC13 vì persistent profile đã có sản phẩm).
 * Nếu giỏ trống, thêm sản phẩm trước.
 */
async function ensureCartHasProduct(page) {
  await page.goto('https://hasaki.vn/checkout/cart', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await waitForPageReady(page);

  const cartPage = new CartPage(page);
  const isEmpty = await cartPage.getEmptyCartMessage().isVisible().catch(() => false);

  if (isEmpty) {
    // Giỏ trống — thêm sản phẩm rồi quay lại giỏ
    return await addProductAndOpenCart(page);
  }

  return cartPage;
}

test.describe('Cart - Giỏ hàng', () => {
  test('TC22 - Thay đổi dung tích/phân loại rồi bấm Giỏ hàng', async ({ page }) => {
    // 1. Dùng mảng từ khóa tìm kiếm chung chung như cũ
    const keywords = [testData.searchValidKeyword, testData.searchValidKeyword2, 'bioderma', 'sữa rửa mặt'];
    let added = false;

    for (const keyword of keywords) {
      const homePage = new HomePage(page);
      await homePage.goto();
      await homePage.searchProduct(keyword);

      const searchPage = new SearchPage(page);
      await searchPage.verifySearchResultsVisible();

      // Lấy 3 link sản phẩm đầu tiên
      const hrefs = await page.locator('main a[href*="/san-pham/"]:has(img)').evaluateAll((links) =>
        [...new Set(links.map((link) => link.href).filter(Boolean))].slice(0, 3)
      );

      for (const href of hrefs) {
        await page.goto(href, { waitUntil: 'domcontentloaded', timeout: 60000 });
        await waitForPageReady(page);

        // 2. Kiểm tra nếu có phân loại (Dung tích/Màu sắc) thì đổi phân loại khác
        const variantLabel = page.getByText(/dung tích:|màu sắc:|phân loại:/i).first();
        if (await variantLabel.isVisible().catch(() => false)) {
            const variantBlock = variantLabel.locator('xpath=./.. | ./parent::*/parent::*').first();
            
            // Tìm tất cả các NÚT dung tích thực sự (chỉ thẻ a hoặc button), bỏ qua các nhãn văn bản có dấu hai chấm
            const allOptionBtns = variantBlock.locator('a, button')
                .filter({ hasNotText: /:|yêu thích|chia sẻ/i })
                .filter({ hasText: /[a-zA-Z0-9]/ });
            
            const count = await allOptionBtns.count();
            let hasChanged = false;
            
            if (count > 1) {
                // Duyệt qua từng nút để xử lý
                for (let i = 0; i < count; i++) {
                    const btn = allOptionBtns.nth(i);
                    const className = (await btn.getAttribute('class')) || '';
                    const style = (await btn.getAttribute('style')) || '';
                    
                    // Nút nào đang được chọn (phát sáng) thì khoanh xanh dương
                    const isSelected = className.includes('active') || className.includes('selected') || className.includes('current') || style.includes('#ff6600') || style.includes('255, 102, 0');
                    
                    if (isSelected) {
                        await btn.evaluate(node => node.style.border = '3px solid blue').catch(() => {});
                        await page.waitForTimeout(500); // Tạm dừng xíu để user kịp nhìn
                    } else if (!hasChanged) {
                        // Nút nào chưa chọn thì khoanh đỏ rồi bấm đổi
                        await btn.evaluate(node => node.style.border = '3px solid red').catch(() => {});
                        await page.waitForTimeout(1500);
                        
                        await btn.click({ force: true });
                        
                        // THEO ĐÚNG YÊU CẦU: DỪNG KHOẢNG 2S ĐỂ TRANG LOAD
                        await page.waitForTimeout(2000);
                        hasChanged = true;
                    }
                }
            }
        }

        // 3. Tìm nút Giỏ hàng qua hàm chuẩn của ProductDetailPage
        const productDetailPage = new ProductDetailPage(page);
        const addToCartBtn = productDetailPage.getAddToCartButton();
        if (await addToCartBtn.isVisible().catch(() => false)) {
            // Khoanh đỏ nút
            await addToCartBtn.evaluate(node => node.style.border = '2px solid red').catch(() => {});
            await page.waitForTimeout(1500);
        }

        // Add vào giỏ hàng
        const addResult = await productDetailPage.addToCartWithOptionalLogin(
          process.env.HASAKI_EMAIL,
          process.env.HASAKI_PASSWORD
        );

        if (addResult.status === 'added') {
          added = true;
          break;
        }
      }
      if (added) break;
    }

    expect(added, 'Phải tìm thấy ít nhất một sản phẩm còn hàng để thêm vào giỏ').toBe(true);
    
    // 4. Mở trang giỏ hàng và kiểm tra
    await page.goto('https://hasaki.vn/checkout/cart', { waitUntil: 'domcontentloaded', timeout: 15000 });
    const cartPage = new CartPage(page);
    await cartPage.verifyCartPageLoaded();
    await cartPage.verifyProductInCart();
  });

  test('TC23 - Kiểm tra thông tin sản phẩm trong giỏ hàng', async ({ page }) => {
    // Nếu giỏ hàng chưa có sản phẩm nào thì mới thêm, còn có rồi thì vào luôn
    const cartPage = await ensureCartHasProduct(page);

    // Assert
    await cartPage.verifyProductInCart();
    await cartPage.verifyCartTotalVisible();
  });

  test('TC24 - Tăng giảm số lượng sản phẩm trong giỏ', async ({ page }) => {
    // Arrange — mở giỏ hàng, đảm bảo có sản phẩm
    const cartPage = await ensureCartHasProduct(page);
    await cartPage.verifyProductInCart();

    // Lấy số lượng trước khi tăng
    const quantityInput = cartPage.getQuantityInput();
    await expect(quantityInput).toBeVisible({ timeout: 10000 });
    const beforeValue = await quantityInput.inputValue();

    // Act — Tăng số lượng
    const increased = await cartPage.increaseQuantityIfAvailable();
    expect(increased, 'Phải thao tác được tăng số lượng sản phẩm trong giỏ hàng').toBeTruthy();

    const afterIncreaseValue = await quantityInput.inputValue();
    expect(Number(afterIncreaseValue), 'Số lượng phải tăng sau khi bấm tăng').toBeGreaterThan(Number(beforeValue));
    
    // Dừng 3s để xem kết quả tăng số lượng
    await page.waitForTimeout(3000);

    // Act — Giảm số lượng
    const decreased = await cartPage.decreaseQuantityIfAvailable();
    expect(decreased, 'Phải thao tác được giảm số lượng sản phẩm trong giỏ hàng').toBeTruthy();
    
    // Dừng 3s để xem kết quả giảm số lượng
    await page.waitForTimeout(3000);

    const afterDecreaseValue = await quantityInput.inputValue();
    expect(Number(afterDecreaseValue), 'Số lượng phải giảm sau khi bấm giảm').toBeLessThan(Number(afterIncreaseValue));
  });

  test('TC25 - Xóa sản phẩm khỏi giỏ hàng', async ({ page }) => {
    // Arrange — mở giỏ hàng, đảm bảo có sản phẩm
    const cartPage = await ensureCartHasProduct(page);
    await cartPage.verifyProductInCart();

    const beforeProductCount = await cartPage.getProductInCart().count();

    // Act
    const removed = await cartPage.removeProductIfAvailable();
    expect(removed, 'Phải thao tác được xóa sản phẩm khỏi giỏ hàng').toBeTruthy();

    // Assert — số sản phẩm trong giỏ phải giảm, hoặc giỏ hiển thị trạng thái trống
    await expect
      .poll(async () => {
        const emptyTextVisible = await page.getByText(/bạn chưa chọn sản phẩm|giỏ hàng trống|chưa có sản phẩm/i).isVisible().catch(() => false);
        if (emptyTextVisible) return 0;
        return await cartPage.getProductInCart().count();
      }, { timeout: 10000, message: 'Chờ số lượng sản phẩm trong giỏ giảm sau khi xóa' })
      .toBeLessThan(beforeProductCount);
  });

  test('TC26 - Click vào tên sản phẩm trong giỏ để xem chi tiết', async ({ page }) => {
    const cartPage = await ensureCartHasProduct(page);
    
    // Tìm link sản phẩm trong giỏ
    const productLink = cartPage.getProductInCart().first();
    await expect(productLink).toBeVisible();
    
    // Khoanh đỏ để user nhìn
    await productLink.evaluate(node => node.style.border = '2px solid red').catch(() => {});
    await page.waitForTimeout(1500);
    
    // Click vào sản phẩm
    await productLink.click({ force: true });
    
    // Chờ chuyển trang và verify URL chứa /san-pham/
    await expect(page).toHaveURL(/.*\/san-pham\/.*/, { timeout: 15000 });
  });

  test('TC27 - Click "Tiếp tục mua hàng" để quay lại trang mua sắm', async ({ page }) => {
    await ensureCartHasProduct(page);
    
    // Tìm nút/link "Tiếp tục mua hàng" ở góc dưới bên trái dựa theo ảnh chụp
    const continueShoppingBtn = page.getByText(/tiếp tục mua hàng/i).first();
    await expect(continueShoppingBtn).toBeVisible({ timeout: 5000 });
    
    // Khoanh đỏ để user quan sát
    await continueShoppingBtn.evaluate(node => node.style.border = '2px solid red').catch(() => {});
    await page.waitForTimeout(2000);
    
    // Bấm vào nút
    await continueShoppingBtn.click({ force: true });
    
    // Chờ và kiểm tra URL đã rời khỏi giỏ hàng
    await expect(page).not.toHaveURL(/.*hasaki\.vn\/checkout\/cart\/?$/, { timeout: 15000 });
  });

  test('TC28 @demo-fail EXPECTED DEMO FAIL - Mong đợi có ô nhập Mã giảm giá', async ({ page }) => {
    await ensureCartHasProduct(page);
    
    // Tìm nhãn "Giảm giá:" trên khu vực Hóa đơn và khoanh đỏ như cũ
    const discountLabel = page.getByText(/giảm giá:/i).first();
    if (await discountLabel.isVisible({ timeout: 5000 }).catch(() => false)) {
      const discountRow = discountLabel.locator('..');
      await discountRow.evaluate(node => node.style.border = '2px solid red').catch(() => {});
    }
    
    // Thử tìm ô input cho mã giảm giá để demo fail
    const discountInput = page.getByPlaceholder(/mã giảm giá|discount|coupon/i).or(page.locator('input[name*="coupon"]')).first();
    
    // Chờ 2.5s để demo dừng lại cho người xem nhìn thấy phần khoanh đỏ
    await page.waitForTimeout(2500);
    
    // Cố tình ép Playwright đi tìm ô nhập mã giảm giá (sẽ fail vì không tồn tại trên trang giỏ hàng)
    await expect(discountInput).toBeVisible({ timeout: 3000 });
  });
});
