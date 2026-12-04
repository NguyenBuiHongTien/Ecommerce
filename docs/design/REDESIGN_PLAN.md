# Kế hoạch redesign PhoneShop

Trạng thái: đã triển khai theo [Design System](DESIGN_SYSTEM.md). [Audit](UI_UX_AUDIT.md) ghi rõ baseline đo được, còn [báo cáo kiểm chứng](VERIFICATION_REPORT.md) ghi kết quả build, smoke và các mục còn thiếu bằng chứng trình duyệt.

## Gate trước khi đổi UI

1. Chốt palette, typography, mật độ Customer/Admin và hướng ảnh trong Design System.
2. Xác nhận trình duyệt có thể truy cập demo. Chụp Before ở **1440, 768 và 390 px**, dùng cùng trình duyệt, dữ liệu, trạng thái và vùng chụp cho After. Lưu theo app, route và viewport. Che dữ liệu người dùng trong mẫu dùng để chia sẻ. Nếu route cần dữ liệu chưa có, dùng đơn demo đã tồn tại hoặc ghi rõ trạng thái chưa kiểm chứng.
3. Lập baseline theo danh sách tệp và hash cho phạm vi sửa. Checkout hiện tại không có metadata Git để lấy diff hoặc phân biệt lịch sử thay đổi. Nếu môi trường có Git khi triển khai, lấy status và diff trước khi sửa.

## Thứ tự triển khai

- **Foundation.** Xác lập token, hai shell điều hướng, vùng nội dung, control, feedback, typography và keyboard states. Chọn một màn hình Customer và một màn hình Admin để xác nhận hai bản build dùng được. Rà lại các import Bootstrap ảnh hưởng tabs, dropdown và form.
- **Customer — khám phá sản phẩm.** Header, Footer, Home, Catalog, Search, Wishlist, Product Detail và 404. Đối chiếu URL, tìm kiếm, bộ lọc, phản hồi trống, wishlist qua reload, đánh giá và thêm giỏ.
- **Customer — thanh toán và tài khoản.** Cart, Login, Register, Profile, Shipping, Payment, Review và Order. Giữ hợp đồng đăng nhập, lưu địa chỉ, tính phí, chọn phương thức và submit. Checkout hiển thị tổng tiền theo nguồn đang có, phân biệt giá ước tính với số tiền của đơn đã tạo.
- **Admin.** Shell, Login, Overview, Products, Add/Edit Product, Categories, Edit Category, Orders, Order Detail, Customers và 404. Chuẩn hóa toolbar, form và bảng. Kiểm liên kết lọc tồn kho, tìm đơn, quyền truy cập và hành vi CRUD trong dữ liệu demo khi được phép.
- **Responsive và accessibility.** Quét **360, 390, 768, 1024, 1280, 1440, 1920 px**. Kiểm overflow của document, table có cuộn chủ đích, hình ảnh, sticky header và khả năng thao tác. Kiểm thêm keyboard, visible focus, thứ tự heading, nhãn biểu mẫu, dialog/drawer, tương phản, zoom và giảm chuyển động.
- **Before/After và hồi quy.** Chụp lại cùng mẫu, kiểm log trình duyệt, trạng thái tải/trống/lỗi/thành công, build từng frontend và smoke loopback. Chạy Jest khi có test phù hợp. Ghi rõ các lệnh lint/typecheck được hỗ trợ thực tế. Chỉ báo hiệu suất khi có số đo trước/sau cùng điều kiện.

## Phạm vi bảo toàn

Tập trung vào `Frontend/customer/` và `Frontend/admin/` sau khi được duyệt. Giữ route, payload, Redux/localStorage behavior, validation, auth, phân quyền, thanh toán, đơn, giá, tồn kho, schema và backend. Mọi đề xuất thay hợp đồng hoặc sửa nghiệp vụ cần ghi riêng trước khi thực hiện. Không đặt đơn thật. Tránh đưa tài nguyên, script, hook hoặc dependency của skill vào ứng dụng.

## Tiêu chí nghiệm thu mỗi đợt

- Cập nhật tiến độ và danh sách tệp thực tế. Phân loại kết quả thành **PASS**, **FAIL**, **NOT TESTED** theo từng route và chức năng.
- So sánh ảnh trước/sau khi đã có baseline. Dừng phát hành đợt sửa nếu chức năng chính bị hồi quy, layout có lỗi nghiêm trọng hoặc có lỗi console mới ảnh hưởng thao tác.
- Kiểm chức năng trên môi trường demo. Với thao tác tạo đơn, thanh toán mô phỏng hoặc CRUD, ghi rõ sản phẩm/đơn thử và trạng thái cuối.
- Có thể hoàn nguyên từng đợt qua Git hoặc baseline theo file đã lập. Giữ dữ liệu demo và các thay đổi sẵn có của người dùng.
