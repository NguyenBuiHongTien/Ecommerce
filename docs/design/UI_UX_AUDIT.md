# Kiểm toán UI/UX PhoneShop

Trạng thái: Phase 1, kiểm toán tĩnh và kiểm tra HTTP đã thực hiện. Kiểm tra trình duyệt và ảnh Before còn chờ môi trường chạy được trình duyệt. Chưa chỉnh mã ứng dụng.

## Bằng chứng và giới hạn

- Đọc [AGENTS.md](../../AGENTS.md), [kiến trúc](../ARCHITECTURE.md), [nghiệp vụ](../BUSINESS_LOGIC.md), [hợp đồng API](../API_CONTRACTS.md), [kiểm thử](../TESTING.md) và [quy trình](../PLANS.md). Đối chiếu router, màn hình và component liên quan của hai frontend.
- **PASS — HTTP demo**. `node docs/codex-harness/check-demo.mjs` xác nhận backend ở chế độ demo, catalog, category, HTML, bundle và API proxy của cả hai frontend. Dịch vụ đã chạy sẵn.
- **FAIL — môi trường chụp ảnh**. Chrome headless không cung cấp được cổng điều khiển, Edge headless dừng với lỗi GPU, Docker CLI bị từ chối khi truy cập engine. Không có ảnh Before hợp lệ từ lượt chạy này.
- **NOT TESTED — giao diện chạy trong trình duyệt**. Chưa xác nhận responsive, thao tác bàn phím, focus, screen reader, console, trạng thái động hoặc Core Web Vitals. Các quan sát giao diện bên dưới dựa trên HTML, JSX và CSS trong checkout.
- **Git status**. Thư mục hiện tại không được Git nhận diện. Không thể xác định thay đổi chưa commit qua Git. Trước khi triển khai, cần chốt danh sách file và tạo baseline theo file trong phạm vi.
- **Skills**. Project hiện chỉ có `ecommerce-verify`. `ui-ux-pro-max` và `design-taste-frontend` chưa được nhận diện. Hai hướng dẫn upstream được đọc để tham chiếu thiết kế. Chưa cài hoặc chạy installer, hook hay script của hai repo.

## Hệ thống hiện tại

Hai SPA dùng React 17, CRA, React Router DOM 5, Redux/Thunk và Axios. Bootstrap và Font Awesome tải qua CDN, kèm React Toastify cho thông báo. Customer có thêm Wishlist context và localStorage cho giỏ, địa chỉ, wishlist và session. Admin dùng Redux cho danh mục, sản phẩm, người dùng và đơn. API Express/Mongoose nhận request qua Nginx hoặc dev proxy, xác thực JWT và kiểm tra quyền ở server. Checkout lấy giá và tồn kho từ hệ thống hiện tại. Xem [Customer App](../../Frontend/customer/src/App.js), [Admin App](../../Frontend/admin/src/App.js) và [API](../../server/server.js).

Hai frontend nạp `App.css`, `responsive.css`, `Modern.css`. Các token màu của Customer và Admin tách riêng. CSS mới dùng DM Sans và Manrope, trong khi HTML và stylesheet cũ còn nguồn font và kiểu dáng khác. Customer tham chiếu JavaScript Bootstrap 4 và 5. Tabs Profile dùng Bootstrap data attributes. Việc chuẩn hóa CDN hoặc CSS phải kiểm tra tabs và hành vi đang dùng trước khi bỏ import. [Customer HTML](../../Frontend/customer/public/index.html) · [Customer CSS](../../Frontend/customer/src/Modern.css) · [Admin CSS](../../Frontend/admin/src/Modern.css)

## Customer — phạm vi route và chức năng

1. `/` — Header, tìm kiếm, hero hình iPhone, catalog giới thiệu và Footer. Giữ ảnh và dữ liệu từ dự án, phân biệt rõ CTA mua sắm với liên kết sản phẩm.
2. `/products` — catalog, tìm theo tên/danh mục, tồn kho, thứ tự, số kết quả và Show more. Search dùng chung route và hỗ trợ `?q=`. Giữ hành vi tìm kiếm và lọc.
3. `/products/:id` — ảnh sản phẩm, mô tả, giá, tồn kho, số lượng, thêm vào giỏ, lưu yêu thích, đánh giá và gửi đánh giá khi đăng nhập. Chỉ hiện gallery hoặc thông tin biến thể khi dữ liệu thật sự có.
4. `/wishlist` — dùng lại Catalog với các mục được lưu trong trình duyệt, gồm trạng thái trống và thao tác bỏ lưu.
5. `/cart/:id?` — hiển thị giỏ và thêm sản phẩm theo route hiện có, sửa số lượng, xóa, tính tạm tính và điều hướng checkout.
6. `/login` — đăng nhập bằng mật khẩu, thông báo lỗi, điều hướng theo trạng thái hiện tại, Google nếu được cấu hình.
7. `/register` — tạo tài khoản với các trường đang hỗ trợ và lỗi từ API.
8. `/profile` — chỉnh hồ sơ và xem lịch sử đơn, điều hướng đến chi tiết. Tabs gắn với Bootstrap và dữ liệu Redux.
9. `/shipping` — thu thập địa chỉ, thành phố, mã bưu chính và quốc gia, lưu thông tin trước khi sang bước thanh toán.
10. `/payment` — lấy cấu hình từ backend, hiển thị PayPal hoặc mô phỏng tùy môi trường.
11. `/placeorder` — xem lại sản phẩm, địa chỉ, phí vận chuyển, thuế và tổng, rồi gửi yêu cầu tạo đơn hiện có.
12. `/order/:id` — chi tiết, trạng thái thanh toán và giao hàng, thao tác PayPal hoặc mô phỏng tương ứng. Đây cũng là nơi người dùng đến sau khi tạo đơn.
13. Route dự phòng — 404 và điều hướng về trang chủ.

Không có route riêng cho About, FAQ, reset password, quản lý sổ địa chỉ hoặc tracking trong router đã kiểm. Category và search dùng catalog. Không thêm route giả cho các chức năng chưa có.

## Admin — phạm vi route và chức năng

1. `/login` — đăng nhập Admin và phản hồi lỗi.
2. `/` — tổng tiền đơn đã thanh toán, tổng đơn, đơn chờ giao, tồn kho thấp và đơn gần đây từ dữ liệu API.
3. `/products` — quản lý sản phẩm, tìm kiếm, lọc danh mục/tồn kho, sắp xếp và điều hướng CRUD.
4. `/addproduct` — nhập sản phẩm, giá, tồn kho, danh mục và ảnh bằng tích hợp đang có.
5. `/product/:id/edit` — tải và chỉnh sửa dữ liệu sản phẩm đã lưu, giữ điều kiện cập nhật ảnh.
6. `/category` — danh sách, form tạo, chỉnh sửa và xác nhận xóa danh mục.
7. `/categories/:id` — form sửa danh mục hiện hữu.
8. `/orders` — tìm theo mã, email hoặc tên, lọc trạng thái và sắp xếp, rồi mở chi tiết.
9. `/order/:id` — chi tiết đơn, khách hàng, giao hàng, chi phí và thao tác hoàn tất giao khi hợp lệ.
10. `/users` — xem khách hàng. Kiểm tra component sau đó xác nhận ô tìm kiếm và liên kết phân trang cũ là phần trình bày, chưa lọc dữ liệu. Bản redesign triển khai lọc và phân trang ngay trên danh sách API đã trả.
11. Route dự phòng — 404 trong phạm vi bảo vệ của Admin.

Tồn kho dùng bộ lọc trong Products và cảnh báo ở Overview. Không có màn hình riêng cho promotion, settings, bulk actions, phân quyền người dùng hoặc báo cáo doanh thu theo thời gian trong router được kiểm.

## Component tái sử dụng

- Customer: `Header`, `Footer`, `Catalog`, `CheckoutSteps`, `SaveButton`, Rating/review, các tab Profile và bộ Loading/Error/Toast.
- Admin: `sidebar`, `Header`, `Main` và `LatestOrder`, filter trong Products/Orders, product card, bảng Orders/Categories, form sản phẩm/danh mục, chi tiết đơn, UserComponent và Loading/Error/Toast.
- Ứng viên chuẩn hóa chung về mặt hợp đồng giao diện gồm page header, control styles, field wrapper, feedback, status badge, pagination và table container. Mỗi frontend giữ build độc lập. Xác minh import của component cũ trước khi thay hoặc dọn file.

## Phát hiện theo ưu tiên

- **P1 — Điểm vào checkout và khả năng sử dụng form.** Checkout có chỉ báo bước, nhưng form địa chỉ, chọn thanh toán và bảng xác nhận dùng các mẫu trình bày riêng. Giấy tờ mua hàng cần thứ bậc nhất quán, đủ nhãn nhìn thấy, lỗi gắn trường và trạng thái gửi rõ. Bảo toàn route, dữ liệu đã nhập và mọi handler.
- **P1 — Tên điều khiển và cấu trúc semantic chưa nhất quán.** Register có các input dựa vào placeholder. Nút xóa trong cart dùng icon và cần tên gắn sản phẩm. 404 Customer lồng link trong button. Nhiều trang bắt đầu bằng H4/H6 hoặc thiếu H1. Profile có markup ARIA nhưng cần thử chuyển tab và focus thực tế. [Register](../../Frontend/customer/src/screens/Register.js) · [Cart](../../Frontend/customer/src/screens/CartScreen.js) · [404](../../Frontend/customer/src/screens/NotFound.js) · [Profile](../../Frontend/customer/src/screens/ProfileScreen.js)
- **P1 — Khả năng thao tác bảng và CRUD ở viewport hẹp cần kiểm chứng.** Admin dùng nhiều kiểu table/card, CSS responsive có bảng rộng cố định, xác nhận xóa đang dùng hộp thoại trình duyệt với thông điệp chung. Thiết kế đề xuất cuộn trong vùng bảng, giữ action rõ và dùng nội dung xác nhận nêu tên đối tượng. [Admin responsive](../../Frontend/admin/src/responsive.css) · [Bảng đơn hàng](../../Frontend/admin/src/components/orders/Orders.js) · [Xóa danh mục](../../Frontend/admin/src/components/Categories/CategoriesTable.js)
- **P2 — Nhận diện và mật độ thông tin thay đổi theo thế hệ màn hình.** Header, catalog và dashboard mới dùng token riêng, còn cart, Profile, checkout và form quản trị dựa nhiều vào lớp cũ. Hợp nhất token và component theo từng luồng để giảm cascade xung đột. Giữ ưu điểm của hiện trạng gồm search, lọc catalog, wishlist, chỉ báo checkout và lọc trạng thái đơn.
- **P2 — Phụ thuộc tải ngoài cần được đo.** Bootstrap, icon và font từ nhiều URL có thể ảnh hưởng fallback và việc dựng trang. Đo trước khi thay, kiểm tra lại tab/menu/icon và ghi lại kích thước bundle. Chưa có số đo để kết luận hiệu suất.

## Hành trình cần kiểm tra

Customer: Homepage → Search/Category → Catalog → Product → Cart → Shipping → Payment → Review → Order. Check thêm nhánh trống, hết hàng, nhập sai, tài khoản, lịch sử đơn và quay lại từ checkout. Admin: Overview → danh sách → chi tiết hoặc form → kết quả, gồm lọc tồn kho và trạng thái giao hàng. Các kiểm tra ghi vào demo chỉ chạy khi đã xác định môi trường và cần thiết cho thay đổi. Không có đơn mới được tạo trong audit này.
