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

Combo cố định theo ID subtitle, voice, ffmpeg. Giảm 25% trên đúng ba sản phẩm này khi cả ba có trong giỏ; sản phẩm khác tính giá thường. Giữ nguyên ID trong Excel. Nếu một trong ba bị ẩn hoặc thiếu, combo không hiển thị và không áp dụng giảm giá. Giá mẫu chưa chính thức. Thanh toán và license chưa tích hợp.

## Khắc phục hydration warning (ColorZilla)

`app/layout.tsx` sử dụng `suppressHydrationWarning` trên thẻ `body` để bỏ qua cảnh báo do extension thêm thuộc tính `cz-shortcut-listen`. Đây không phải cách sửa các lỗi hydration khác. Để xác nhận nguyên nhân, tắt ColorZilla hoặc thử cửa sổ ẩn danh không bật extension. Nếu cần, dừng dev server, xóa thư mục `.next` và chạy lại `npm run dev`.

## Đặt hàng qua Telegram
- Tạo bot bằng @BotFather, thêm bot vào nhóm riêng và cho phép gửi tin nhắn.
- Sao chép `.env.example` thành `.env.local`, nhập TELEGRAM_BOT_TOKEN và TELEGRAM_CHAT_ID (ID nhóm thường âm). Không dùng NEXT_PUBLIC_ cho token.
- Gửi một lệnh /start@ten_bot trong nhóm rồi gọi getUpdates của bot để xem message.chat.id (nếu bot đang dùng webhook, dùng dữ liệu webhook thay thế). Không chia sẻ token hoặc URL chứa token.
- npm install rồi npm run dev. Chọn sản phẩm, Thanh toán, nhập form và gửi thử.
- API tính giá từ JSON phía server, giảm 25% trên đúng ba sản phẩm combo khi đủ cả ba. Chỉ báo thành công khi Telegram xác nhận. Không thu tiền, không cấp license, không lưu đơn vào database.
- Trước khi public cần bổ sung rate limiting/CAPTCHA, cơ chế chống gửi trùng phù hợp với yêu cầu không lưu thông tin đơn hàng để hạn chế spam và trùng đơn khi mạng lỗi. Nhóm nhận đơn phải riêng tư, giới hạn người truy cập thông tin khách.

## Stateless checkout / Vercel
- Không ghi đơn hàng hoặc thông tin khách vào file, database, localStorage, sessionStorage hoặc log ứng dụng. API chỉ xử lý trong bộ nhớ và gửi Telegram; phản hồi không cache, chỉ chứa trạng thái và mã đơn.
- Khi thành công, reset form và giỏ hàng; mã đơn chỉ hiện tạm tới khi đóng thông báo. Khi thất bại, giữ form để khách xử lý; nếu kết quả gửi không rõ, liên hệ cửa hàng trước khi thử lại để tránh trùng đơn. Đóng form sẽ xóa thông tin liên hệ.
- GitHub chỉ chứa source và catalog. Vercel Project Settings > Environment Variables: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID; chọn Production rồi redeploy. Không dùng static export. Build command npm run build, install npm install. Node 22 LTS khuyến nghị.
- Không bật logging request body hay analytics thu thập form. Trình duyệt, Telegram và hạ tầng có chính sách lưu giữ riêng; không cam kết xóa vật lý mọi dấu vết.
- Chưa có CAPTCHA/rate limit phân tán hoặc chống trùng đơn bền vững.

## Nhận diện
Logo đen trắng: public/logo.svg; favicon: app/icon.svg (Next.js tự nhận). Nút sản phẩm thêm vào giỏ hàng, combo thêm ba ID cố định và giữ các sản phẩm đã chọn.

## FAQ và kiểm tra checkout
- Sửa `path-db/faq.xlsx`, sheet `FAQ`, giữ nguyên tiêu đề `question`, `answer`, `active`, `sort`. TRUE hiển thị, FALSE ẩn; sort tăng dần. Có thể bỏ trống active (TRUE) và sort (thứ tự dòng).
- `npm run db:sync` chuyển cả hai file Excel sang JSON. `npm run dev` và `npm run build` tự đồng bộ. Push Excel và JSON lên GitHub để Vercel build lại.
- Giá combo và chiết khấu 25% không đổi, chỉ bỏ câu quảng cáo trên landing page.
- Checkout kiểm tra tên chữ Latin, Gmail (6–30 ký tự phần tài khoản, không alias +), số 10 chữ số theo dải đầu số Viettel/MobiFone/VinaPhone; ghi chú tối đa 300 ký tự. Không xác minh danh tính hay nhà mạng thực tế.
- Không CAPTCHA; honeypot, giới hạn payload, kiểm tra origin và khóa submit chỉ hạn chế spam cơ bản, không thay thế rate limiting phân tán. Không lưu đơn hàng hoặc thông tin khách vào file/database. Hai biến Telegram giữ nguyên.
