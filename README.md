# LocalTools — Next.js 15

## Chạy dự án

Node.js 20+: `npm install`, `npm run dev`.

## Quản lý sản phẩm

Mở `path-db/products.xlsx`, sheet `Products`. Giữ nguyên tên cột.
- id: mã duy nhất; name: tên; desc: mô tả.
- price: số nguyên VND, không nhập ký hiệu tiền.
- icon: captions, audio, film; giá trị khác dùng icon giỏ hàng.
- features: các tính năng cách nhau bằng dấu |.
- active: TRUE/FALSE hoặc 1/0; sort: thứ tự tăng dần.

Lưu Excel rồi chạy `npm run db:sync`. Next dev sẽ nhận thay đổi JSON; nếu cần hãy tải lại trang. Script cũng chạy trước `npm run dev` và `npm run build`. Production cần build và triển khai lại. Không sửa JSON thủ công. Không có watcher Excel liên tục.

Combo demo giảm 25% khi chọn toàn bộ sản phẩm đang hiển thị (từ hai sản phẩm). Giá mẫu chưa chính thức. Thanh toán và license chưa tích hợp.

## Khắc phục hydration warning (ColorZilla)

`app/layout.tsx` sử dụng `suppressHydrationWarning` trên thẻ `body` để bỏ qua cảnh báo do extension thêm thuộc tính `cz-shortcut-listen`. Đây không phải cách sửa các lỗi hydration khác. Để xác nhận nguyên nhân, tắt ColorZilla hoặc thử cửa sổ ẩn danh không bật extension. Nếu cần, dừng dev server, xóa thư mục `.next` và chạy lại `npm run dev`.
