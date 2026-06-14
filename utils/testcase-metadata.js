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
    testCaseName: "TC06 - Kiểm tra các liên kết Mạng xã hội (Facebook/Youtube) ở Footer",
    preCondition: "Đang ở trang chủ Hasaki",
    procedure: "1. Cuộn trang xuống Footer\n2. Tìm icon Facebook",
    expectedOutput: "Icon Facebook hiển thị và chứa href dẫn đến trang Facebook chính thức của Hasaki."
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
    testCaseName: "TC13 - Tìm kiếm với từ khóa rỗng (không nhập gì)",
    preCondition: "Đang ở trang chủ Hasaki",
    procedure: "1. Focus vào ô tìm kiếm\n2. Xóa trắng nội dung (nếu có)",
    expectedOutput: "Hệ thống phải báo lỗi yêu cầu nhập từ khóa, không được tự động tải trang tìm kiếm vô nghĩa."
  },
  TC14: {
    id: "TC14",
    req: "Search",
    testCaseName: "TC14 - Tìm kiếm bằng tiếng Việt không dấu",
    preCondition: "Đang ở trang chủ Hasaki",
    procedure: "1. Nhập từ khóa 'kem chong nang'\n2. Bấm Enter",
    expectedOutput: "Kết quả tìm kiếm trả về đúng danh sách sản phẩm 'kem chống nắng'."
  },
  TC15: {
    id: "TC15",
    req: "Search",
    testCaseName: "TC15 - Tìm kiếm với ký tự toàn khoảng trắng (Space)",
    preCondition: "Đang ở trang chủ Hasaki",
    procedure: "1. Nhập khoảng trắng vào ô tìm kiếm\n2. Bấm Enter",
    expectedOutput: "Hệ thống chặn việc tìm kiếm vô nghĩa, báo lỗi 'Vui lòng nhập từ khóa hợp lệ'."
  },
  TC16: {
    id: "TC16",
    req: "Search",
    testCaseName: "TC16 - Bỏ trống phần tìm kiếm và nhấn nút tìm kiếm",
    preCondition: "Đang ở trang chủ Hasaki",
    procedure: "1. Nhấn vào thanh tìm kiếm\n2. Để trống hoàn toàn",
    expectedOutput: "Hệ thống chặn việc tìm kiếm rỗng và hiển thị thông báo lỗi yêu cầu nhập từ khóa."
  },
  TC17: {
    id: "TC17",
    req: "Search",
    testCaseName: "TC17 - So sánh kết quả tìm kiếm tiếng Việt có dấu và không dấu",
    preCondition: "Đang ở trang chủ Hasaki",
    procedure: "1. Tìm kiếm từ khóa 'kem chống nắng'\n2. Ghi nhận kết quả",
    expectedOutput: "Kết quả tìm kiếm giữa có dấu và không dấu phải tương đồng nhau hoặc giống hệt nhau."
  },
  TC18: {
    id: "TC18",
    req: "Product Detail",
    testCaseName: "TC18 - Mở chi tiết sản phẩm từ kết quả tìm kiếm",
    preCondition: "Đang ở trang kết quả tìm kiếm",
    procedure: "1. Click vào sản phẩm đầu tiên",
    expectedOutput: "Chuyển hướng đến trang chi tiết sản phẩm thành công."
  },
  TC19: {
    id: "TC19",
    req: "Product Detail",
    testCaseName: "TC19 - Kiểm tra thông tin chi tiết sản phẩm",
    preCondition: "Đang ở trang chi tiết sản phẩm",
    procedure: "1. Kiểm tra sự xuất hiện của tên sản phẩm\n2. Kiểm tra giá tiền\n3. Kiểm tra ảnh sản phẩm",
    expectedOutput: "Tên, giá và ảnh hiển thị đầy đủ, không bị lỗi UI."
  },
  TC20: {
    id: "TC20",
    req: "Product Detail",
    testCaseName: "TC20 - Kiểm tra nút thêm vào giỏ hàng trên trang chi tiết",
    preCondition: "Đang ở trang chi tiết sản phẩm",
    procedure: "1. Tìm nút Chọn mua / Thêm vào giỏ hàng",
    expectedOutput: "Nút thêm vào giỏ hàng phải tồn tại và có thể bấm được."
  },
  TC21: {
    id: "TC21",
    req: "Product Detail",
    testCaseName: "TC21 - Click vào hình thu nhỏ (thumbnail) để xem ảnh",
    preCondition: "Đang ở trang chi tiết sản phẩm",
    procedure: "1. Tìm danh sách ảnh thumbnail bên dưới ảnh chính\n2. Click vào ảnh thứ 2",
    expectedOutput: "Ảnh chính thay đổi thành ảnh tương ứng với thumbnail vừa bấm."
  },
  TC22: {
    id: "TC22",
    req: "Product Detail",
    testCaseName: "TC22 - Cuộn xuống và click 'Xem thêm' ở phần mô tả sản phẩm",
    preCondition: "Đang ở trang chi tiết sản phẩm",
    procedure: "1. Cuộn đến phần Mô tả sản phẩm\n2. Bấm nút 'Xem thêm'",
    expectedOutput: "Đoạn văn bản mô tả được mở rộng, hiển thị đầy đủ thông tin."
  },
  TC23: {
    id: "TC23",
    req: "Product Detail",
    testCaseName: "TC23 - Bấm chuyển sang tab Đánh giá / Nhận xét",
    preCondition: "Đang ở trang chi tiết sản phẩm",
    procedure: "1. Bấm vào tab 'Đánh giá'\n2. Hoặc cuộn đến khu vực comment",
    expectedOutput: "Nội dung tab Đánh giá được hiển thị lên màn hình."
  },
  TC24: {
    id: "TC24",
    req: "Product Detail",
    testCaseName: "TC24 - Kiểm tra tính năng thay đổi số lượng sản phẩm mua",
    preCondition: "Đang ở trang chi tiết sản phẩm",
    procedure: "1. Thay đổi số lượng mua thành 9 hoặc tối đa",
    expectedOutput: "Hệ thống cập nhật thành công số lượng mua mới."
  },
  TC25: {
    id: "TC25",
    req: "Product Detail",
    testCaseName: "TC25 - Nhập số lượng mua là số âm (-5) tại trang Chi tiết sản phẩm",
    preCondition: "Đang ở trang chi tiết sản phẩm",
    procedure: "1. Xóa số lượng hiện tại\n2. Nhập '-5'",
    expectedOutput: "Hệ thống báo lỗi 'Số lượng không hợp lệ' hoặc ngăn chặn trực tiếp."
  },
  TC26: {
    id: "TC26",
    req: "Cart",
    testCaseName: "TC26 - Thay đổi dung tích/phân loại rồi bấm Giỏ hàng",
    preCondition: "Đang ở trang chi tiết sản phẩm có nhiều phân loại",
    procedure: "1. Chọn dung tích khác với mặc định\n2. Click Thêm vào giỏ hàng",
    expectedOutput: "Thêm thành công vào giỏ hàng (nếu không bắt buộc login)."
  },
  TC27: {
    id: "TC27",
    req: "Cart",
    testCaseName: "TC27 - Kiểm tra thông tin sản phẩm trong giỏ hàng",
    preCondition: "Đã có sản phẩm trong giỏ hàng",
    procedure: "1. Mở trang Giỏ hàng\n2. Kiểm tra tên, giá, hình ảnh sản phẩm",
    expectedOutput: "Hiển thị đúng sản phẩm đã thêm vào với giá trị chính xác."
  },
  TC28: {
    id: "TC28",
    req: "Cart",
    testCaseName: "TC28 - Tăng giảm số lượng sản phẩm trong giỏ",
    preCondition: "Đang ở trang Giỏ hàng",
    procedure: "1. Bấm nút tăng số lượng (+)",
    expectedOutput: "Tổng tiền cập nhật lại đúng với số lượng mới."
  },
  TC29: {
    id: "TC29",
    req: "Cart",
    testCaseName: "TC29 - Xóa sản phẩm khỏi giỏ hàng",
    preCondition: "Giỏ hàng đang có ít nhất 1 sản phẩm",
    procedure: "1. Bấm nút 'Xóa' tương ứng với sản phẩm",
    expectedOutput: "Sản phẩm bị loại khỏi danh sách, giỏ hàng trống hoặc giảm số lượng."
  },
  TC30: {
    id: "TC30",
    req: "Cart",
    testCaseName: "TC30 - Click vào tên sản phẩm trong giỏ để xem chi tiết",
    preCondition: "Giỏ hàng có sản phẩm",
    procedure: "1. Click vào tên/ảnh sản phẩm",
    expectedOutput: "Trình duyệt điều hướng quay lại trang chi tiết sản phẩm."
  },
  TC31: {
    id: "TC31",
    req: "Cart",
    testCaseName: "TC31 - Click 'Tiếp tục mua hàng' để quay lại trang mua sắm",
    preCondition: "Đang ở trang Giỏ hàng",
    procedure: "1. Bấm nút Tiếp tục mua sắm",
    expectedOutput: "Trình duyệt quay về trang chủ hoặc danh mục để tiếp tục mua."
  },
  TC32: {
    id: "TC32",
    req: "Cart",
    testCaseName: "TC32 - Kiểm tra hiển thị khi Giỏ hàng trống",
    preCondition: "Đang ở trang Giỏ hàng",
    procedure: "1. Truy cập trực tiếp giỏ hàng\n2. Xóa các sản phẩm đang có (nếu có)\n3. Bấm nút Tiếp tục mua sắm",
    expectedOutput: "Hiển thị thông báo 'Giỏ hàng trống' và có nút/link quay lại để tiếp tục mua sắm."
  },
  TC33: {
    id: "TC33",
    req: "Cart",
    testCaseName: "TC33 - Áp dụng mã giảm giá toàn khoảng trắng trong Giỏ hàng",
    preCondition: "Đang ở trang Giỏ hàng",
    procedure: "1. Vào giỏ hàng\n2. Nhập mã '   '",
    expectedOutput: "Hệ thống tự động loại bỏ khoảng trắng và báo 'Vui lòng nhập mã'."
  },
  TC34: {
    id: "TC34",
    req: "Checkout",
    testCaseName: "TC34 - Truy cập checkout từ giỏ hàng",
    preCondition: "Giỏ hàng có sản phẩm",
    procedure: "1. Bấm nút 'Tiến hành đặt hàng'",
    expectedOutput: "Trình duyệt điều hướng tới trang Checkout (hoặc yêu cầu Đăng nhập)."
  },
  TC35: {
    id: "TC35",
    req: "Checkout",
    testCaseName: "TC35 - Kiểm tra validate thông tin checkout bắt buộc",
    preCondition: "Đang ở trang Checkout",
    procedure: "1. Bỏ trống các trường bắt buộc\n2. Click nút Tiếp tục/Thanh toán",
    expectedOutput: "Hệ thống báo lỗi đỏ các trường thông tin bị thiếu."
  },
  TC36: {
    id: "TC36",
    req: "Checkout",
    testCaseName: "TC36 - Nhập Ho Tên người nhận chứa số và ký tự đặc biệt trang Checkout",
    preCondition: "Đang ở trang Checkout",
    procedure: "1. Kéo tới phần thông tin giao hàng\n2. Nhập 'Nguyen Van 123!@#'",
    expectedOutput: "Hệ thống báo lỗi 'Tên không hợp lệ', không cho lưu tên chứa ký tự đặc biệt."
  },
  TC37: {
    id: "TC37",
    req: "Responsive",
    testCaseName: "TC37 - Trang chủ hiển thị tốt trên mobile",
    preCondition: "Mở trên giả lập thiết bị Mobile",
    procedure: "1. Truy cập trang chủ\n2. Check các thành phần UI bị ẩn bớt so với Desktop",
    expectedOutput: "Giao diện co giãn đúng, không bị vỡ vạc trên màn hình nhỏ."
  },
  TC38: {
    id: "TC38",
    req: "Responsive",
    testCaseName: "TC38 - Tìm kiếm sản phẩm trên mobile",
    preCondition: "Đang ở trang chủ trên giả lập Mobile",
    procedure: "1. Bấm nút Search\n2. Nhập từ khóa 'kem chống nắng'",
    expectedOutput: "Thanh search xổ ra và hiển thị đúng kết quả."
  },
  TC39: {
    id: "TC39",
    req: "Responsive",
    testCaseName: "TC39 - Chi tiết sản phẩm trên mobile",
    preCondition: "Đang ở trang kết quả tìm kiếm trên Mobile",
    procedure: "1. Click chọn một sản phẩm",
    expectedOutput: "Trang chi tiết co gọn, nút thêm giỏ hàng có thể là dạng sticky ở đáy màn hình."
  },
  TC40: {
    id: "TC40",
    req: "Responsive",
    testCaseName: "TC40 - Giỏ hàng trên mobile",
    preCondition: "Giỏ hàng có sản phẩm trên Mobile",
    procedure: "1. Mở trang Giỏ hàng",
    expectedOutput: "Giao diện giỏ hàng sắp xếp lại theo cột dọc, đầy đủ thông tin."
  },
  TC41: {
    id: "TC41",
    req: "Responsive",
    testCaseName: "TC41 - Bấm mở menu (hamburger) trên mobile",
    preCondition: "Đang ở giả lập Mobile",
    procedure: "1. Bấm nút menu (3 gạch) ở góc trái màn hình",
    expectedOutput: "Menu sidebar trượt ra mượt mà, chứa danh mục sản phẩm."
  },
  TC42: {
    id: "TC42",
    req: "Responsive",
    testCaseName: "TC42 - Kiểm tra thanh Bottom Navigation (Điều hướng đáy) trên Mobile",
    preCondition: "Đang ở trang chủ bản Mobile",
    procedure: "1. Cuộn trang lên xuống\n2. Kiểm tra thanh điều hướng ở đáy màn hình",
    expectedOutput: "Thanh Bottom Navigation luôn được hiển thị cố định (sticky) khi cuộn trang."
  },
  TC43: {
    id: "TC43",
    req: "Responsive",
    testCaseName: "TC43 - Kiểm tra tràn ngang layout trên Mobile khi cuộn trang",
    preCondition: "Mở trên giả lập thiết bị Mobile",
    procedure: "1. Cuộn trang xuống thật sâu\n2. Thử vuốt ngang màn hình",
    expectedOutput: "Không có phần tử nào bị tràn chiều rộng (overflow), không xuất hiện thanh cuộn ngang."
  }
};
