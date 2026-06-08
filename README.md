# Kiểm thử tự động chức năng website thương mại điện tử Hasaki.vn bằng Playwright

## 1. Tên đề tài

**Kiểm thử tự động chức năng website thương mại điện tử Hasaki.vn bằng Playwright**

## 2. Mô tả

Project này sử dụng **Playwright Test chính thức** để kiểm thử tự động các chức năng: tìm kiếm, chi tiết sản phẩm, giỏ hàng, checkout và responsive mobile trên website **Hasaki.vn**.

Bộ test được viết bằng **JavaScript**, áp dụng mô hình **Page Object Model (POM)** để code rõ ràng, dễ bảo trì và phù hợp đưa vào báo cáo đồ án môn kiểm thử website.

## 3. Phạm vi kiểm thử

- Tìm kiếm sản phẩm
- Chi tiết sản phẩm
- Giỏ hàng
- Checkout dừng trước bước đặt hàng thật
- Responsive mobile

## 4. Ngoài phạm vi

- Không thanh toán thật
- Không tạo đơn hàng thật
- Không kiểm thử bảo mật phá hoại như SQL Injection, XSS, brute force
- Không kiểm thử hiệu năng tải lớn
- Không tạo tài khoản thật hàng loạt
- Không sử dụng thông tin cá nhân thật

## 5. Lưu ý an toàn khi kiểm thử website thật

Hasaki.vn là website thật đang vận hành và có người dùng thật, vì vậy project này được cấu hình theo hướng an toàn:

- Chạy tuần tự với `workers: 1` để hạn chế request đồng thời.
- Không spam request.
- Không bấm nút đặt hàng cuối cùng.
- Không thực hiện thanh toán thật.
- Checkout chỉ kiểm tra điều hướng, form, validate và phương thức thanh toán nếu hiển thị.
- Nếu một chức năng bị ẩn theo khu vực/thời điểm, test có thể `skip` có lý do thay vì fail vô lý.

## 6. Cấu trúc thư mục

```text
hasaki-playwright-testing/
├── package.json
├── playwright.config.js
├── README.md
├── .gitignore
├── tests/
│   ├── 01-homepage.spec.js
│   ├── 02-search.spec.js
│   ├── 03-product-detail.spec.js
│   ├── 04-cart.spec.js
│   ├── 05-checkout.spec.js
│   └── 06-responsive.spec.js
├── pages/
│   ├── HomePage.js
│   ├── SearchPage.js
│   ├── ProductDetailPage.js
│   ├── CartPage.js
│   └── CheckoutPage.js
├── utils/
│   ├── test-data.js
│   └── helpers.js
└── test-results/
```

## 7. Công nghệ sử dụng

- Node.js
- Playwright
- Playwright Test
- JavaScript
- HTML Report của Playwright
- Chromium
- Playwright devices cho mobile responsive

## 8. Cách cài đặt trên Windows

### Bước 1: Mở PowerShell hoặc Terminal

Đi tới thư mục project:

```powershell
cd "C:\Users\Le Anh Quan\.gemini\antigravity-ide\scratch\hasaki-playwright-testing"
```

### Bước 2: Cài dependencies

```powershell
npm install
```

## 9. Cách cài Playwright browser

```powershell
npx playwright install
```

Nếu chỉ muốn cài Chromium:

```powershell
npx playwright install chromium
```

## 10. Cách chạy toàn bộ test

```powershell
npx playwright test
```

Hoặc dùng npm script:

```powershell
npm test
```

## 11. Cách chạy test có giao diện browser

```powershell
npx playwright test --headed
```

Hoặc:

```powershell
npm run test:headed
```

## 13. Xuất Excel Report tự động

- Sau khi chạy Playwright, hệ thống tự sinh file Excel report trong thư mục `reports`.
- File chính: `reports/Test_Cases_Hasaki_Report.xlsx`
- File backup có timestamp cũng được tạo tự động.
- Excel report gồm 2 sheet:
  1. Test Cases
  2. Summary

Cách chạy toàn bộ test:
```powershell
npm run test
```

Cách chạy test không tính demo fail:
```powershell
npm run test:skip-demo
```

Cách chạy riêng demo fail:
```powershell
npm run test:only-demo
```

Cách mở HTML report:
```powershell
npm run report
```

Cách mở Excel report:
```powershell
npm run report:excel
```

## 14. Cách chạy riêng từng file

Ví dụ chạy riêng test tìm kiếm:

```powershell
npx playwright test tests/02-search.spec.js
```

Hoặc:

```powershell
npm run test:search
```

Chạy riêng test giỏ hàng:

```powershell
npm run test:cart
```

Chạy riêng test responsive mobile:

```powershell
npm run test:mobile
```

## 14. Cách xem Trace Viewer

Khi test fail, Playwright sẽ giữ lại trace vì cấu hình:

```js
trace: 'retain-on-failure'
```

Cách xem trace:

```powershell
npx playwright show-report
```

Sau đó mở test bị fail và chọn trace.

Hoặc mở file trace trong thư mục `test-results` nếu Playwright tạo ra.

## 15. Screenshot, video và evidence

Project đã cấu hình:

- Screenshot khi fail: `screenshot: 'only-on-failure'`
- Video khi fail: `video: 'retain-on-failure'`
- Trace khi fail: `trace: 'retain-on-failure'`

Ngoài ra, hàm `takeEvidence(page, name)` trong `utils/helpers.js` có thể dùng để chụp ảnh bằng chứng vào:

```text
test-results/evidence/
```

## 16. Các test case chính

### Homepage

- TC01 - Trang chủ Hasaki load thành công
- TC02 - Kiểm tra ô tìm kiếm có thể nhập dữ liệu

### Search

- TC03 - Tìm kiếm sản phẩm hợp lệ với từ khóa "kem chống nắng"
- TC04 - Tìm kiếm sản phẩm hợp lệ với từ khóa "sữa rửa mặt"
- TC05 - Tìm kiếm từ khóa không tồn tại
- TC06 - Tìm kiếm với ký tự đặc biệt

### Product Detail

- TC07 - Mở chi tiết sản phẩm từ kết quả tìm kiếm
- TC08 - Kiểm tra thông tin chi tiết sản phẩm
- TC09 - Kiểm tra nút thêm vào giỏ hàng trên trang chi tiết

### Cart

- TC10 - Thêm sản phẩm vào giỏ hàng thành công
- TC11 - Kiểm tra thông tin sản phẩm trong giỏ hàng
- TC12 - Tăng giảm số lượng sản phẩm trong giỏ nếu chức năng có sẵn
- TC13 - Xóa sản phẩm khỏi giỏ hàng nếu chức năng có sẵn

### Checkout

- TC14 - Truy cập checkout từ giỏ hàng nhưng không đặt hàng thật
- TC15 - Kiểm tra validate thông tin checkout bắt buộc
- TC16 - Kiểm tra phương thức thanh toán hiển thị nếu có

### Responsive Mobile

- TC17 - Trang chủ hiển thị tốt trên mobile
- TC18 - Tìm kiếm sản phẩm trên mobile
- TC19 - Chi tiết sản phẩm trên mobile
- TC20 - Giỏ hàng trên mobile

## 17. Kiểm thử giỏ hàng thật bằng tài khoản test

Mặc định, nếu Hasaki yêu cầu đăng nhập khi thêm vào giỏ, test sẽ dừng an toàn hoặc skip có lý do.

Nếu có tài khoản test riêng và muốn kiểm thử giỏ hàng thật, hãy tạo file `.env` ở thư mục gốc project:

```env
HASAKI_EMAIL="email_tai_khoan_test@example.com"
HASAKI_PASSWORD="mat_khau_tai_khoan_test"
```

Project đã cấu hình `dotenv` trong [playwright.config.js](file:///C:/Users/Le%20Anh%20Quan/.gemini/antigravity-ide/scratch/hasaki-playwright-testing/playwright.config.js), nên khi chạy test Playwright sẽ tự đọc file `.env`. Bạn không cần nhập tài khoản trong terminal nữa.

Chạy test giỏ hàng:

```powershell
npx playwright test tests/04-cart.spec.js --project="Desktop Chrome" --headed
```

Nếu Hasaki yêu cầu OTP bảo mật, trình duyệt sẽ dừng ở popup xác thực. Bạn hãy mở email, nhập mã OTP thủ công trên trình duyệt đang chạy, rồi bấm **Tiếp tục**. Test sẽ chờ tối đa 3 phút để bạn hoàn tất bước này.

> Lưu ý: Không commit file `.env` chứa mật khẩu thật lên Git. File `.env` đã được thêm vào `.gitignore`.

Có thể tham khảo file mẫu [.env.example](file:///C:/Users/Le%20Anh%20Quan/.gemini/antigravity-ide/scratch/hasaki-playwright-testing/.env.example).

## 18. Cập nhật selector khi website thay đổi

Website thật có thể thay đổi HTML, class, popup hoặc layout. Project đã ưu tiên dùng locator ổn định như:

- `getByRole`
- `getByText`
- `getByPlaceholder`
- `getByLabel`

Nếu selector không còn đúng, có thể dùng Playwright Codegen để lấy selector mới:

```powershell
npx playwright codegen https://hasaki.vn
```

Sau đó cập nhật selector trong các file Page Object tại thư mục `pages/`.

## 18. Gợi ý ảnh minh chứng cho báo cáo

Nên chụp các phần sau để đưa vào báo cáo đồ án:

1. Cấu trúc thư mục project trong VS Code hoặc File Explorer.
2. Code test case trong thư mục `tests/`.
3. Code Page Object Model trong thư mục `pages/`.
4. Kết quả chạy:

```powershell
npx playwright test
```

5. HTML Report sau khi chạy:

```powershell
npx playwright show-report
```

6. Screenshot khi test fail hoặc ảnh evidence nếu có.
7. Trace Viewer khi có lỗi.
8. Cấu hình `playwright.config.js`.
9. `package.json` với các npm scripts.

## 19. Ghi chú cho báo cáo

Có thể trình bày rằng project sử dụng Page Object Model để:

- Tách logic thao tác trang khỏi logic test case.
- Dễ cập nhật selector khi website thay đổi.
- Tăng khả năng tái sử dụng code.
- Giúp test case dễ đọc theo cấu trúc Arrange - Act - Assert.

Có thể trình bày rằng checkout được kiểm thử theo nguyên tắc an toàn:

- Chỉ kiểm tra điều hướng tới checkout hoặc login.
- Chỉ kiểm tra form và validate nếu hiển thị.
- Chỉ kiểm tra phương thức thanh toán nếu hiển thị.
- Dừng trước bước xác nhận đặt hàng cuối cùng.
