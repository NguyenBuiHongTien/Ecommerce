# Kiểm chứng redesign PhoneShop

## Bản Modern Tech — 04/12/2026

- **Đã triển khai:** Customer có hero ảnh thiết bị, catalog so sánh tối đa ba sản phẩm, breadcrumb và giá nổi bật ở trang chi tiết. Token mới áp dụng xuyên suốt cart, checkout, hồ sơ, wishlist, đăng nhập và các trang còn lại. Admin có sidebar theo nhóm, KPI đồng bộ, biểu đồ thanh toán bảy ngày và bảng giao diện sáng. Biểu đồ tính từ `paidAt` và tổng tiền đơn đã thanh toán theo ngày cục bộ của trình duyệt. Không tạo dữ liệu giao dịch.
- **PASS:** Build Docker Customer và Admin, xác nhận bundle mới và màu token trên hai cổng, kiểm tra HTTP trên các tuyến chính, xác thực demo qua API, kiểm tra logic cộng đơn đã thanh toán theo khung bảy ngày với dữ liệu tổng hợp. Admin giữ cảnh báo source map từ `react-image`.
- **FAIL — hạ tầng chụp ảnh:** Edge headless trước khi sửa và Chrome headless sau khi sửa dừng do lỗi GPU. Container kiểm tra trình duyệt bị từ chối kết nối Docker Engine. Không có ảnh Before/After.
- **NOT TESTED:** Giao diện render ở bảy viewport, tương tác mới trong trình duyệt, screen reader, Core Web Vitals và các ca checkout/CRUD ghi dữ liệu. Kết quả HTTP cho route SPA xác nhận đường phục vụ, không kiểm chứng nội dung từng trang đã render.
- Chỉ sửa CSS, JSX và tài liệu thiết kế. Không sửa Redux actions, backend, API, database, xác thực, cổng thanh toán hoặc dependency. Hai skill UI/UX được tham chiếu từ tài liệu upstream, chưa cài vào project. Chi tiết ở phần audit bên dưới là lịch sử của bản trước.

---

## Kết quả chạy được

- **PASS — Build và triển khai demo.** Docker Compose build và khởi động lại Customer và Admin. Customer build thành công sau lần sửa focus và danh sách số lượng. Admin build thành công, có cảnh báo source map thiếu từ `react-image`. Toolchain cũng báo phiên bản Browserslist cũ và cảnh báo CRA/Babel sẵn có. Không thêm dependency vào ứng dụng để thay đổi các cảnh báo này.
- **PASS — Bundle và smoke HTTP.** `node docs/codex-harness/check-demo.mjs` qua cả ba dịch vụ. Kiểm tra bổ sung xác nhận hai frontend đang phục vụ bundle mới, có token xanh rừng và các component đã cập nhật.
- **PASS — Xác thực và đọc dữ liệu demo qua HTTP.** Tài khoản mẫu Customer và Admin trả đúng vai trò. Đã đọc danh sách đơn đúng phạm vi, chi tiết đơn hiện có khi danh sách có dữ liệu và danh sách khách hàng ở cổng Admin. Không tạo đơn, gửi thanh toán, chỉnh tồn kho hoặc chạy CRUD trong lần kiểm chứng này.
- **PASS — Review mã chỉ đọc.** Reviewer xác định nguy cơ render quá nhiều option khi số lượng đến từ URL và viền focus bị CSS cũ che. Đã giới hạn danh sách option theo tồn kho và tăng độ ưu tiên của focus style.
- **PASS — Token.** Khối token `--phone-*` khớp nội dung giữa hai frontend. Các phép tính tương phản của palette nằm trong [Design System](DESIGN_SYSTEM.md).

## Giới hạn xác minh

- **FAIL — Hạ tầng browser và screenshot.** Trước khi sửa, Chrome headless không mở được cổng điều khiển và Edge headless dừng vì lỗi GPU. Sau khi build, lần khởi động browser runner bị từ chối kết nối Docker Engine. Không có ảnh Before hoặc After hợp lệ trong đợt này.
- **NOT TESTED — Responsive và accessibility trên trình duyệt.** Chưa xác nhận các viewport 360, 390, 768, 1024, 1280, 1440, 1920 px, overflow thực tế, keyboard, screen reader, trạng thái động hay lỗi console. Các sửa đổi semantic và focus là kết quả kiểm tra mã, chưa phải chứng nhận WCAG 2.2 AA.
- **NOT TESTED — Luồng tương tác.** Chưa chạy trên trình duyệt phần tìm kiếm, lọc, wishlist, cart, checkout, CRUD và Profile. API smoke nêu trên là kiểm tra riêng. Không có số đo Core Web Vitals trước/sau.
- **NOT TESTED — Jest và typecheck.** Không thấy file test hoặc spec trong hai thư mục frontend đã quét. Hai frontend không có script lint/typecheck riêng. CRA build chạy phần kiểm tra ESLint tích hợp.
- Checkout không có metadata Git, nên không có Git diff. Kiểm tra phạm vi dựa vào danh sách thao tác tệp dưới đây.

## Phạm vi tệp đã sửa

- **Customer theme** — `Frontend/customer/src/Modern.css`.
- **Customer components** — `Frontend/customer/src/components/Catalog.js` và `Header.js`.
- **Customer screens** — `Frontend/customer/src/screens/`: `HomeScreen.js`, `ProductScreen.js`, `SingleProduct.js`, `CartScreen.js`, `Login.js`, `Register.js`, `ShippingScreen.js`, `PaymentScreen.js`, `PlaceOrderScreen.js`, `ProfileScreen.js`, `OrderScreen.js`, `NotFound.js`. Wishlist nhận giao diện qua Catalog dùng chung.
- **Admin theme** — `Frontend/admin/src/Modern.css`.
- **Admin components** — `Frontend/admin/src/components/`: `sidebar.js`, `users/UserComponent.js`, `Categories/MainCategories.js`, `Categories/EditCategory.js`, `products/MainProducts.js`, `products/AddProductMain.js`, `products/EditproductMain.js`.
- **Admin screens** — `Frontend/admin/src/screens/`: `AddProduct.js`, `CategoriesEditScreen.js`, `CategoriesScreen.js`, `HomeScreen.js`, `NotFound.js`, `OrderDetailScreen.js`, `OrderScreen.js`, `ProductEditScreen.js`, `UsersScreen.js`, `productScreen.js`. Admin Login và bảng quản trị nhận theme chung.
- **Tài liệu** — các tệp trong `docs/design/` về audit, Design System, kế hoạch và báo cáo này.

## Nghiệp vụ và điểm còn mở

Các thay đổi giữ URL hiện có và tái sử dụng handler, Redux actions và API. Form giao hàng, cấu hình thanh toán, công thức ước tính và payload đặt đơn giữ nguyên. Bộ lọc khách hàng hoạt động cục bộ trên dữ liệu đã tải. Mục tạo khách hàng cũ là liên kết placeholder, không có thao tác tương ứng. Mã backend, schema, hợp đồng API, quyền truy cập và lockfiles nằm ngoài phạm vi chỉnh sửa.

Review phát hiện lỗi cũ trong cách phân tích tham số redirect của Register. Phần đó được giữ nguyên do thuộc hành vi điều hướng xác thực. Vòng browser tiếp theo cần ưu tiên viewport hẹp của Customer, trạng thái giỏ và checkout, focus khi dùng skip link, Profile tabs và cuộn bảng Admin. So sánh ảnh Before/After chỉ thực hiện được nếu có bản demo baseline có thể chạy và môi trường chụp được trình duyệt.
