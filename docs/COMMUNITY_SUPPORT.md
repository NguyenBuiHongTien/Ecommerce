# Community và Support

## Đường dẫn

- Storefront `/community` hiển thị thảo luận công khai, hỗ trợ lọc theo chủ đề và tìm theo tiêu đề. `/community/:id` mở nội dung và luồng phản hồi.
- Storefront `/support` có hướng dẫn tra cứu đơn, kiểm tra thanh toán, chọn thiết bị và hàng đợi yêu cầu cá nhân. `/support/:id` mở ticket và lịch sử trả lời riêng tư.
- Admin `/help-desk` có hai hàng đợi, lọc trạng thái, phân trang, nút làm mới và khung hội thoại. Mọi thao tác phía Admin tiếp tục qua middleware JWT và phân quyền Admin.

## Community

1. Khách chưa đăng nhập có thể tìm, lọc và đọc thảo luận ở trạng thái công khai.
2. Thành viên chọn chủ đề, nhập tiêu đề và nội dung để đăng. Server lấy tên từ tài khoản hiện tại. Sau khi gửi thành công, trình duyệt mở chi tiết bài.
3. Thành viên đã đăng nhập có thể trả lời khi bài ở trạng thái **Open**. Bài và bình luận hiển thị dạng văn bản, với hướng dẫn không đăng thông tin cá nhân hay đơn hàng.
4. Admin có thể khóa phản hồi (**Locked**), ẩn bài (**Hidden**) hoặc mở lại (**Open**). Bài khóa vẫn đọc được công khai. Bài ẩn không xuất hiện ở danh sách hoặc đường dẫn công khai, nhưng Admin vẫn có thể xem để kiểm duyệt.

## Support

1. Khách xem hướng dẫn tự phục vụ hoặc đăng nhập để gửi yêu cầu. Form có lý do, tiêu đề, nội dung và đơn hàng tùy chọn. Khi gắn đơn, server kiểm tra đơn thuộc người gửi.
2. Ticket mới ở trạng thái **Open**. Khách theo dõi qua danh sách riêng và có thể mở lại bằng đường dẫn sau đăng nhập.
3. Admin xem ticket trong Help desk. Khi Admin trả lời, ticket chuyển thành **Awaiting customer**. Khách vẫn đọc được toàn bộ lịch sử và có thể gửi thêm thông tin.
4. Khách trả lời đưa ticket về **Open**. Admin đánh dấu **Resolved** khi đã xử lý. Nếu vấn đề tiếp diễn, khách gửi phản hồi mới trên ticket đã giải quyết hoặc Admin bấm mở lại.
5. Luồng phản hồi và chuyển trạng thái cùng một thao tác cập nhật. Server kiểm tra quyền trên từng ticket và giới hạn 100 tin nhắn mỗi hội thoại. Khi đạt giới hạn, người gửi nhận thông báo xung đột.

## API bổ sung

- Community công khai: `GET /api/community`, `GET /api/community/:id`. Thành viên: `POST /api/community`, `POST /api/community/:id/messages`.
- Kiểm duyệt Admin: `GET /api/community/manage`, `GET /api/community/manage/:id`, `PATCH /api/community/manage/:id`.
- Bài viết dạng tạp chí: Admin dùng `PATCH /api/community/manage/:id/article` để cập nhật đoạn mở đầu (`body`), ảnh bìa (`cover`) và 1–8 mục (`sections`, mỗi mục có `heading` và `body`). Ảnh bìa nhận một trong các mã `everyday-phone`, `data-transfer`, `large-screen`. API này giữ đường dẫn, tiêu đề, trạng thái và bình luận hiện có. Trang chi tiết hiển thị nội dung theo từng mục, danh sách Community hiển thị ảnh thu nhỏ.
- Support chủ sở hữu: `GET /api/support`, `POST /api/support`, `GET /api/support/:id`, `POST /api/support/:id/messages`. Admin có thể đọc và trả lời mọi ticket, xem hàng đợi qua `GET /api/support/manage` và đổi trạng thái qua `PATCH /api/support/:id/status`.
- Danh sách dùng `page` và trả `items`, `hasMore`. Community công khai nhận `topic`, `q`. Hai hàng đợi Admin nhận `status`. Giới hạn mỗi trang là 15.
- Các route riêng tư và quản trị trả `Cache-Control: no-store`. Khách không sở hữu ticket nhận `404` khi truy cập đường dẫn ticket.

Các màn hình dùng cùng tài khoản và API hiện tại. Hai collection MongoDB mới lưu nội dung riêng. Tính năng sử dụng thông báo trạng thái trong web. Email, chat trực tiếp và tệp đính kèm nằm ngoài luồng hiện tại.
