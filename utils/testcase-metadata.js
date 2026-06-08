module.exports = {
  TC01: {
    id: "TC01",
    req: "Homepage",
    testCaseName: "TC01 - Trang chủ Hasaki load thành công",
    preCondition: "Đang ở trang chủ Hasaki",
    procedure: "1. Mở trang chủ Hasaki.vn\n2. Đóng popup nếu có\n3. Kiểm tra title, header, ô tìm kiếm",
    expectedOutput: "Trang chủ load thành công, title chứa Hasaki, các thành phần header hiển thị đầy đủ."
  },
  TC02: {
    id: "TC02",
    req: "Homepage",
    testCaseName: "TC02 - Kiểm tra ô tìm kiếm có thể nhập dữ liệu",
    preCondition: "Đang ở trang chủ Hasaki",
    procedure: "1. Click vào ô tìm kiếm\n2. Nhập từ khóa 'test'",
    expectedOutput: "Ô tìm kiếm nhận giá trị vừa nhập, dropdown gợi ý hiển thị."
  },
  TC03: {
    id: "TC03",
    req: "Homepage",
    testCaseName: "TC03 - Bấm mở danh mục sản phẩm (Hover/Click) để xem menu sổ ra",
    preCondition: "Đang ở trang chủ Hasaki",
    procedure: "1. Đưa chuột (hover) vào 'Danh Mục'\n2. Hoặc click vào nút Danh Mục",
    expectedOutput: "Menu danh mục sản phẩm sổ xuống thành công."
  },
  TC04: {
    id: "TC04",
    req: "Homepage",
    testCaseName: "TC04 - Cuộn xem danh sách Flash Deals / Hasaki Deals",
    preCondition: "Đang ở trang chủ Hasaki",
    procedure: "1. Cuộn trang đến phần Flash Deals hoặc Deal\n2. Căn giữa phần tử",
    expectedOutput: "Danh sách sản phẩm deal hiển thị rõ ràng trên màn hình."
  },
  TC05: {
    id: "TC05",
    req: "Homepage",
    testCaseName: "TC05 - Nhập email vào ô đăng ký nhận tin (Newsletter) ở footer",
    preCondition: "Đang ở trang chủ Hasaki",
    procedure: "1. Cuộn trang đến cuối (Footer)\n2. Tìm ô nhập email nhận tin\n3. Nhập email 'lequan2004@gmail.com'",
    expectedOutput: "Email được nhập đầy đủ, màn hình không bị nhảy (scroll jump)."
  },
  TC06: {
    id: "TC06",
    req: "Homepage",
    testCaseName: "TC06 @demo-fail DEMO FAIL - Bấm vào Hỗ trợ khách hàng nhưng mong đợi hiển thị tiếng Ả Rập",
    preCondition: "Đang ở trang chủ Hasaki",
    procedure: "1. Click nút Hỗ trợ khách hàng\n2. Mong đợi text là tiếng Ả Rập (Ví dụ 'الدعم')",
    expectedOutput: "Testcase fail có chủ đích để demo HTML Report/Trace Viewer, không khẳng định là bug thật của Hasaki."
  },
  TC07: {
    id: "TC07",
    req: "Search",
    testCaseName: "TC07 - Tìm kiếm sản phẩm hợp lệ với từ khóa 'kem chống nắng'",
    preCondition: "Đang ở trang chủ Hasaki",
    procedure: "1. Nhập 'kem chống nắng' vào ô tìm kiếm\n2. Bấm Enter",
    expectedOutput: "Danh sách sản phẩm kem chống nắng hiển thị, URL thay đổi tương ứng."
  },
  TC08: {
    id: "TC08",
    req: "Search",
    testCaseName: "TC08 - Tìm kiếm sản phẩm hợp lệ với từ khóa 'sữa rửa mặt'",
    preCondition: "Đang ở trang chủ Hasaki",
    procedure: "1. Nhập 'sữa rửa mặt' vào ô tìm kiếm\n2. Bấm Enter",
    expectedOutput: "Danh sách sữa rửa mặt hiển thị trên màn hình."
  },
  TC09: {
    id: "TC09",
    req: "Search",
    testCaseName: "TC09 - Tìm kiếm từ khóa không tồn tại",
    preCondition: "Đang ở trang chủ Hasaki",
    procedure: "1. Nhập từ khóa rác ví dụ 'akjsdhf'\n2. Bấm tìm kiếm",
    expectedOutput: "Hiển thị thông báo không tìm thấy kết quả hoặc danh sách rỗng."
  },
  TC10: {
    id: "TC10",
    req: "Search",
    testCaseName: "TC10 - Tìm kiếm với ký tự đặc biệt",
    preCondition: "Đang ở trang chủ Hasaki",
    procedure: "1. Nhập ký tự đặc biệt '@#$%' \n2. Bấm Enter",
    expectedOutput: "Không bị crash web, xử lý gracefully bằng cách báo không tìm thấy sản phẩm."
  },
  TC11: {
    id: "TC11",
    req: "Search",
    testCaseName: "TC11 - Click chọn sắp xếp (Sort by) kết quả tìm kiếm",
    preCondition: "Đã có kết quả tìm kiếm",
    procedure: "1. Click vào dropdown 'Sắp xếp'\n2. Chọn 'Giá từ thấp đến cao'",
    expectedOutput: "Danh sách sản phẩm được cập nhật lại theo thứ tự giá tăng dần."
  },
  TC12: {
    id: "TC12",
    req: "Search",
    testCaseName: "TC12 - Tích vào bộ lọc Thương hiệu (Brand Filter)",
    preCondition: "Đã có kết quả tìm kiếm",
    procedure: "1. Tìm bộ lọc Thương hiệu\n2. Chọn một brand ngẫu nhiên",
    expectedOutput: "Kết quả chỉ hiển thị các sản phẩm của thương hiệu vừa chọn."
  },
  TC13: {
    id: "TC13",
    req: "Search",
    testCaseName: "TC13 @demo-fail DEMO FAIL - Nhập từ khóa tìm kiếm nhưng mong muốn ô tìm kiếm bị ẩn đi",
    preCondition: "Đang ở trang chủ Hasaki",
    procedure: "1. Click vào ô tìm kiếm\n2. Mong đợi ô tìm kiếm bị ẩn (toBeHidden)",
    expectedOutput: "Testcase fail có chủ đích để demo HTML Report/Trace Viewer, không khẳng định là bug thật của Hasaki."
  },
  TC14: {
    id: "TC14",
    req: "Search",
    testCaseName: "TC14 @demo-fail EXPECTED DEMO FAIL - Mong đợi kết quả tìm kiếm 'sữa rửa mặt' trả về hình ảnh Laptop",
    preCondition: "Đang tìm kiếm 'sữa rửa mặt'",
    procedure: "1. Chờ load sản phẩm\n2. Kiểm tra ảnh sản phẩm\n3. Mong đợi title chứa chữ 'Laptop'",
    expectedOutput: "Testcase fail có chủ đích để demo HTML Report/Trace Viewer, không khẳng định là bug thật của Hasaki."
  },
  TC15: {
    id: "TC15",
    req: "Product Detail",
    testCaseName: "TC15 - Mở chi tiết sản phẩm từ kết quả tìm kiếm",
    preCondition: "Đang ở trang kết quả tìm kiếm",
    procedure: "1. Click vào sản phẩm đầu tiên",
    expectedOutput: "Chuyển hướng đến trang chi tiết sản phẩm thành công."
  },
  TC16: {
    id: "TC16",
    req: "Product Detail",
    testCaseName: "TC16 - Kiểm tra thông tin chi tiết sản phẩm",
    preCondition: "Đang ở trang chi tiết sản phẩm",
    procedure: "1. Kiểm tra sự xuất hiện của tên sản phẩm\n2. Kiểm tra giá tiền\n3. Kiểm tra ảnh sản phẩm",
    expectedOutput: "Tên, giá và ảnh hiển thị đầy đủ, không bị lỗi UI."
  },
  TC17: {
    id: "TC17",
    req: "Product Detail",
    testCaseName: "TC17 - Kiểm tra nút thêm vào giỏ hàng trên trang chi tiết",
    preCondition: "Đang ở trang chi tiết sản phẩm",
    procedure: "1. Tìm nút Chọn mua / Thêm vào giỏ hàng",
    expectedOutput: "Nút thêm vào giỏ hàng phải tồn tại và có thể bấm được."
  },
  TC18: {
    id: "TC18",
    req: "Product Detail",
    testCaseName: "TC18 - Click vào hình thu nhỏ (thumbnail) để xem ảnh",
    preCondition: "Đang ở trang chi tiết sản phẩm",
    procedure: "1. Tìm danh sách ảnh thumbnail bên dưới ảnh chính\n2. Click vào ảnh thứ 2",
    expectedOutput: "Ảnh chính thay đổi thành ảnh tương ứng với thumbnail vừa bấm."
  },
  TC19: {
    id: "TC19",
    req: "Product Detail",
    testCaseName: "TC19 - Cuộn xuống và click 'Xem thêm' ở phần mô tả sản phẩm",
    preCondition: "Đang ở trang chi tiết sản phẩm",
    procedure: "1. Cuộn đến phần Mô tả sản phẩm\n2. Bấm nút 'Xem thêm'",
    expectedOutput: "Đoạn văn bản mô tả được mở rộng, hiển thị đầy đủ thông tin."
  },
  TC20: {
    id: "TC20",
    req: "Product Detail",
    testCaseName: "TC20 - Bấm chuyển sang tab Đánh giá / Nhận xét",
    preCondition: "Đang ở trang chi tiết sản phẩm",
    procedure: "1. Bấm vào tab 'Đánh giá'\n2. Hoặc cuộn đến khu vực comment",
    expectedOutput: "Nội dung tab Đánh giá được hiển thị lên màn hình."
  },
  TC21: {
    id: "TC21",
    req: "Product Detail",
    testCaseName: "TC21 @demo-fail DEMO FAIL - Mong đợi nút 'Thêm vào giỏ hàng' biến thành 'HẾT HÀNG'",
    preCondition: "Đang ở trang chi tiết sản phẩm",
    procedure: "1. Highlight nút thêm giỏ hàng\n2. Click nút\n3. Chờ text biến thành 'HẾT HÀNG'",
    expectedOutput: "Testcase fail có chủ đích để demo HTML Report/Trace Viewer, không khẳng định là bug thật của Hasaki."
  },
  TC22: {
    id: "TC22",
    req: "Cart",
    testCaseName: "TC22 - Thay đổi dung tích/phân loại rồi bấm Giỏ hàng",
    preCondition: "Đang ở trang chi tiết sản phẩm có nhiều phân loại",
    procedure: "1. Chọn dung tích khác với mặc định\n2. Click Thêm vào giỏ hàng",
    expectedOutput: "Thêm thành công vào giỏ hàng (nếu không bắt buộc login)."
  },
  TC23: {
    id: "TC23",
    req: "Cart",
    testCaseName: "TC23 - Kiểm tra thông tin sản phẩm trong giỏ hàng",
    preCondition: "Đã có sản phẩm trong giỏ hàng",
    procedure: "1. Mở trang Giỏ hàng\n2. Kiểm tra tên, giá, hình ảnh sản phẩm",
    expectedOutput: "Hiển thị đúng sản phẩm đã thêm vào với giá trị chính xác."
  },
  TC24: {
    id: "TC24",
    req: "Cart",
    testCaseName: "TC24 - Tăng giảm số lượng sản phẩm trong giỏ",
    preCondition: "Đang ở trang Giỏ hàng",
    procedure: "1. Bấm nút tăng số lượng (+)",
    expectedOutput: "Tổng tiền cập nhật lại đúng với số lượng mới."
  },
  TC25: {
    id: "TC25",
    req: "Cart",
    testCaseName: "TC25 - Xóa sản phẩm khỏi giỏ hàng",
    preCondition: "Giỏ hàng đang có ít nhất 1 sản phẩm",
    procedure: "1. Bấm nút 'Xóa' tương ứng với sản phẩm",
    expectedOutput: "Sản phẩm bị loại khỏi danh sách, giỏ hàng trống hoặc giảm số lượng."
  },
  TC26: {
    id: "TC26",
    req: "Cart",
    testCaseName: "TC26 - Click vào tên sản phẩm trong giỏ để xem chi tiết",
    preCondition: "Giỏ hàng có sản phẩm",
    procedure: "1. Click vào tên/ảnh sản phẩm",
    expectedOutput: "Trình duyệt điều hướng quay lại trang chi tiết sản phẩm."
  },
  TC27: {
    id: "TC27",
    req: "Cart",
    testCaseName: "TC27 - Click 'Tiếp tục mua hàng' để quay lại trang mua sắm",
    preCondition: "Đang ở trang Giỏ hàng",
    procedure: "1. Bấm nút Tiếp tục mua sắm",
    expectedOutput: "Trình duyệt quay về trang chủ hoặc danh mục để tiếp tục mua."
  },
  TC28: {
    id: "TC28",
    req: "Cart",
    testCaseName: "TC28 @demo-fail EXPECTED DEMO FAIL - Mong đợi có ô nhập Mã giảm giá",
    preCondition: "Đang ở trang Giỏ hàng",
    procedure: "1. Highlight phần Giảm giá\n2. Tìm ô input nhập Coupon/Mã giảm giá trực tiếp",
    expectedOutput: "Testcase fail có chủ đích để demo HTML Report/Trace Viewer, không khẳng định là bug thật của Hasaki."
  },
  TC29: {
    id: "TC29",
    req: "Checkout",
    testCaseName: "TC29 - Truy cập checkout từ giỏ hàng",
    preCondition: "Giỏ hàng có sản phẩm",
    procedure: "1. Bấm nút 'Tiến hành đặt hàng'",
    expectedOutput: "Trình duyệt điều hướng tới trang Checkout (hoặc yêu cầu Đăng nhập)."
  },
  TC30: {
    id: "TC30",
    req: "Checkout",
    testCaseName: "TC30 - Kiểm tra validate thông tin checkout bắt buộc",
    preCondition: "Đang ở trang Checkout",
    procedure: "1. Bỏ trống các trường bắt buộc\n2. Click nút Tiếp tục/Thanh toán",
    expectedOutput: "Hệ thống báo lỗi đỏ các trường thông tin bị thiếu."
  },
  TC31: {
    id: "TC31",
    req: "Responsive",
    testCaseName: "TC31 - Trang chủ hiển thị tốt trên mobile",
    preCondition: "Mở trên giả lập thiết bị Mobile",
    procedure: "1. Truy cập trang chủ\n2. Check các thành phần UI bị ẩn bớt so với Desktop",
    expectedOutput: "Giao diện co giãn đúng, không bị vỡ vạc trên màn hình nhỏ."
  },
  TC32: {
    id: "TC32",
    req: "Responsive",
    testCaseName: "TC32 - Tìm kiếm sản phẩm trên mobile",
    preCondition: "Đang ở trang chủ trên giả lập Mobile",
    procedure: "1. Bấm nút Search\n2. Nhập từ khóa 'kem chống nắng'",
    expectedOutput: "Thanh search xổ ra và hiển thị đúng kết quả."
  },
  TC33: {
    id: "TC33",
    req: "Responsive",
    testCaseName: "TC33 - Chi tiết sản phẩm trên mobile",
    preCondition: "Đang ở trang kết quả tìm kiếm trên Mobile",
    procedure: "1. Click chọn một sản phẩm",
    expectedOutput: "Trang chi tiết co gọn, nút thêm giỏ hàng có thể là dạng sticky ở đáy màn hình."
  },
  TC34: {
    id: "TC34",
    req: "Responsive",
    testCaseName: "TC34 - Giỏ hàng trên mobile",
    preCondition: "Giỏ hàng có sản phẩm trên Mobile",
    procedure: "1. Mở trang Giỏ hàng",
    expectedOutput: "Giao diện giỏ hàng sắp xếp lại theo cột dọc, đầy đủ thông tin."
  },
  TC35: {
    id: "TC35",
    req: "Responsive",
    testCaseName: "TC35 - Bấm mở menu (hamburger) trên mobile",
    preCondition: "Đang ở giả lập Mobile",
    procedure: "1. Bấm nút menu (3 gạch) ở góc trái màn hình",
    expectedOutput: "Menu sidebar trượt ra mượt mà, chứa danh mục sản phẩm."
  },
  TC36: {
    id: "TC36",
    req: "Responsive",
    testCaseName: "TC36 @demo-fail DEMO FAIL - Mong đợi nút 'Tải app Hasaki cho Windows' trên bản mobile",
    preCondition: "Đang ở trang chủ bản Mobile",
    procedure: "1. Tìm phần Tải App\n2. Mong đợi có nút tải cho nền tảng Windows Desktop",
    expectedOutput: "Testcase fail có chủ đích để demo HTML Report/Trace Viewer, không khẳng định là bug thật của Hasaki."
  }
};
