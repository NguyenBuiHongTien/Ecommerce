# Design System đề xuất cho PhoneShop

Trạng thái: đã áp dụng bảng màu, token chính và các mẫu giao diện trong hai frontend. Phần bên dưới là đặc tả mục tiêu. Xem [báo cáo kiểm chứng](VERIFICATION_REPORT.md) để phân biệt phần đã triển khai với phần còn cần kiểm tra trực quan.

## Định hướng thiết kế

**Sản phẩm làm chủ bố cục.** PhoneShop giữ nhận diện cửa hàng thiết bị, tên và ảnh sản phẩm thật. Bản Modern Tech dùng nền sáng xanh xám, chữ than chì và xanh cobalt cho hành động chính. Hero chia đôi thành một khối nội dung tối và một sân khấu ảnh thiết bị có lưới chấm nhẹ. Một CTA dẫn vào danh mục. Danh mục nằm ngay sau hero để người dùng thấy đường vào sản phẩm.

Admin dùng cùng ngôn ngữ màu và chữ trên nền mát nhẹ, với sidebar đậm, vùng nội dung ít khung, và bảng tối ưu cho việc đối chiếu. Tiêu đề trang, thanh công cụ, trạng thái và hành động đặt ở vị trí ổn định từ danh sách đến chi tiết. KPI chỉ hiển thị số đang tính từ API. Biểu đồ chỉ xuất hiện nếu dữ liệu hiện có hỗ trợ câu hỏi cụ thể.

Áp dụng [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) cho token, mật độ, trạng thái, biểu mẫu và vấn đề UX. Áp dụng [Taste Skill](https://github.com/Leonxlnx/taste-skill) cho art direction, ảnh thật, copy cụ thể, kiểm soát bố cục và kiểm tra visual. Các đề xuất về một section toàn màn hình, animation hoặc starter HTML không phù hợp với mật độ của catalog, checkout và Admin hiện tại.

## Màu và cách dùng

- **Primary, link và focus** `#2447DC`. Chữ trắng đạt khoảng **6,98:1** trên nền Primary. Dùng `#1A34A8` cho hover và `#A9BAFF` làm điểm nhấn trên nền tối.
- **Background** `#F7F8FC` cho storefront, `#EEF1F8` cho Admin. **Surface** `#FFFFFF`.
- **Border trang trí** `#DBE1EE`. **Viền điều khiển** `#7D889F`, khoảng **3,56:1** trên trắng và **3,15:1** trên nền Admin.
- **Text** `#121827` cho nội dung chính, `#344054` cho nội dung phụ và `#53627A` cho muted. Trên nền Admin, ba cặp đạt lần lượt khoảng **15,66:1**, **9,25:1** và **5,47:1**.
- **Success** `#176247` trên `#E7F4ED`, **Warning** `#80510C` trên `#FFF4DD`, **Error** `#A1262F` trên `#FDEDEF`, **Information** `#21458C` trên `#EAF0FF`. Mỗi trạng thái có chữ mô tả và tùy trường hợp có icon.

Kiểm lại các cặp trên giao diện đã render, nhất là bị giảm opacity, overlay, ảnh nền và focus sát nhiều bề mặt. Các tỷ lệ trên được tính từ mã HEX đề xuất.

## Typography

Một họ chữ biến thiên, ưu tiên **DM Sans** đang dùng nếu xác minh được tệp có bộ ký tự tiếng Việt và giấy phép phù hợp. Fallback `system-ui, "Segoe UI", sans-serif`. Dùng tối đa ba trọng số chính 400, 600, 700. Bảng, giá và KPI sử dụng số có chiều rộng đồng nhất khi phông chữ hỗ trợ.

- Display **40–64/1,04** dùng một lần ở hero. H1 **28–44/1,12**. H2 **24–32/1,2**. H3 **20–24/1,25**. H4 **18/1,3**. H5 **16/1,35**. H6 **14/1,4**.
- Body **16/1,55**, nội dung bảng **14/1,45**, caption **13/1,4**, label và button **14/1,35**.
- Tên sản phẩm **16–18/1,35**. Giá **18–20/1,2** ở card và **28–34/1,15** ở detail, với ký hiệu tiền hiện có. Cỡ chữ theo ngữ nghĩa heading, không nhảy cấp chỉ để lấy kích thước.

## Spacing, grid và responsive

Dãy spacing **4, 8, 12, 16, 24, 32, 48, 64, 80 px**. Bo **6 px** cho control, **10 px** cho panel, **14 px** tối đa cho hero/ảnh lớn. Ưu tiên viền mảnh, dùng shadow cho flyout hoặc dialog cần tách lớp. Chuyển màu/opacities **120–180 ms** và bỏ chuyển động không thiết yếu với reduced motion.

Store container tối đa **1320 px**, gutter **16/24/32 px**. Catalog ưu tiên hai cột ở mobile khi tên, giá và CTA vẫn đọc được, ba cột ở tablet, bốn cột từ desktop. Các trang giỏ, review và chi tiết đăng nhập dùng một cột trên mobile. Từ **1024 px** dùng phần nội dung và cột tóm tắt khoảng **320–360 px** nếu có đủ chỗ. Breakpoint thiết kế **640, 768, 1024, 1280, 1440 px**. Ở **1920 px**, giữ giới hạn độ rộng nội dung và dành phần dư cho lề.

Admin dùng sidebar khoảng **232–248 px** trên desktop, menu đóng mở ở tablet/mobile, cùng vùng dữ liệu có thể thu nhỏ. Bảng chỉ cuộn ngang trong container có nhãn và giữ hành động quan trọng tiếp cận được bằng bàn phím. Control chính nhắm vùng chạm **44×44 px**. Các mục nhỏ hơn phải được đánh giá theo ngoại lệ và khoảng cách của WCAG 2.2 AA. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)

## Hợp đồng component

- **Button, link và icon.** Primary cho một hành động chính trong vùng, secondary cho lựa chọn cùng ngữ cảnh, destructive cho xóa. Dùng link để điều hướng và button để thực thi. Có hover, focus, pressed, disabled và loading khi tương ứng. Icon-only có tên truy cập.
- **Form và search.** Label thật, hint và lỗi liên kết qua `aria-describedby`, invalid state, giữ dữ liệu người dùng nhập, autocomplete phù hợp. Tái dùng input/select/checkbox/radio gốc khi đủ chức năng. Search có nút tìm kiếm và trạng thái không có kết quả.
- **Catalog.** Product card giữ ảnh đúng tỉ lệ, tên, giá, trạng thái và nút lưu. Giữ cùng hệ thống cho wishlist. Category card dùng khi có dữ liệu phù hợp. Filter mobile chuyển cùng state sang drawer với số kết quả, áp dụng và xóa bộ lọc. Giữ Show more hoặc phân trang đang có theo từng surface.
- **Feedback.** Skeleton có bố cục gần với dữ liệu, `aria-busy` hoặc thông báo trạng thái phù hợp. Empty state nêu nguyên nhân và hành động tiếp theo. Lỗi hiển thị cạnh trường hoặc khu vực liên quan. Toast dành cho xác nhận ngắn, tránh thông báo trùng.
- **Navigation và tabs.** Site nav và breadcrumb có nhãn, mục hiện tại và skip link. Chỉ triển khai tabs khi đổi panel thật, đồng bộ keyboard, focus và ARIA. Checkout giữ liên kết trở về bước đã hoàn tất.
- **Dropdown, drawer, modal và tooltip.** Dùng hành vi gốc hoặc mẫu đã được kiểm chứng. Dialog có tên, quản lý focus, Escape và trả focus về trigger. Tooltip bổ trợ cho label, không giữ thông tin duy nhất.
- **Admin table và status.** Tiêu đề cột có scope, số tiền căn theo trục số, trạng thái có text, sort được công bố khi thật sự áp dụng. Có trạng thái loading, empty và error. Xác nhận xóa nêu tên đối tượng và giữ thao tác hủy dễ tìm.

## Cách duy trì khi triển khai

Khai báo CSS custom properties theo vai trò. Hai build CRA có build context độc lập, nên khối `--phone-*` hiện được giữ đồng nhất trong `Frontend/customer/src/Modern.css` và `Frontend/admin/src/Modern.css`. Khi đổi token, cập nhật cả hai khối và đối chiếu nội dung trước khi build. Các alias `--shop-*` và `--admin-*` chỉ ánh xạ token đến vai trò theo surface. Dùng lại component trong từng app và thống nhất giao diện giữa hai app bằng hợp đồng trên. Mỗi thay đổi token hoặc component cần một màn hình dùng thực tế và kiểm tra trạng thái liên quan.
