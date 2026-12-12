KOAX KEY SYSTEM — WEBSITE GITHUB PAGES
======================================

CẤU TRÚC WEBSITE
----------------
index.html       Trang tạo FREE key.
gate.html        Trang trung gian xác minh FREE key.
script.html      Trang nhận FREE key bằng Flow ID dùng một lần.
create-page.js   Logic tạo FREE key.
gate-page.js     Logic tạo Flow.
key-page.js      Logic nhận key sau khi Flow hợp lệ.
koax-api.js      Cầu nối JSONP tới Apps Script.
koax-config.js   URL API và tùy chọn link redirect.
koax-style.css  Giao diện.

TRIỂN KHAI
----------
1. Upload toàn bộ file trong Website/ lên cùng thư mục GitHub Pages.
2. Mở Website/koax-config.js và kiểm tra API_BASE đang là URL Apps Script /exec đúng.
3. Nếu sử dụng Link4M/LootLabs, đặt BYPASS_URL là short URL HTTPS và đặt destination cuối cùng về gate.html. Nếu không dùng, để placeholder hoặc chuỗi rỗng để chuyển thẳng đến gate.html.
4. Website tạo FREE key 24 giờ. FREE key được ghi vào sheet Keys và Gate dùng Flow ID 900 giây (15 phút), một lần để cấp key.
5. Khi sửa Code.gs, triển khai Apps Script bằng Deploy > Manage deployments > Edit > New version > Deploy.

FREE VÀ PRE
-----------
- Trang website này tiếp tục chỉ tạo FREE key.
- PRE key được tạo từ menu KOAX Admin trong Google Sheet, không tạo qua endpoint public.
- Admin phải cấu hình ADMIN_EMAILS trong Code.gs trước khi tạo PRE.
- Hai userscript FREE/PRE và GitHub Raw main script được tách riêng.

Xem README_VI_v6_5.txt ở thư mục gốc của ZIP để biết hướng dẫn đầy đủ về tạo PRE key, thời hạn, cấu hình GitHub Raw, cài hai loader và lưu ý bảo mật.
