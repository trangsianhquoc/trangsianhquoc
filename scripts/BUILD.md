# Hồ sơ GitHub của trangsianhquoc

Sửa lời chào, các mốc thời gian, công cụ và liên kết trong [profile.config.mjs](../profile.config.mjs). Để đổi chân dung, thay [capybara.webp](../assets/terminal/capybara.webp) bằng một ảnh WebP vuông. Phần chữ ma trận dùng bộ ký tự A–Z và dấu gạch ngang.

Dùng Node.js 22 trở lên tại thư mục gốc. Không cần cài thư viện npm.

- `node scripts/render.mjs` dựng lại README và các tệp SVG từ dữ liệu đã lưu.
- `node scripts/render.mjs --refresh` dùng curl đọc lịch đóng góp công khai trên GitHub rồi dựng lại. Nếu dữ liệu trả về không hợp lệ, chương trình giữ nguyên bản trước.

Biểu đồ bên trái hiển thị tối đa bốn ngày có đóng góp gần nhất. Biểu đồ bên phải đo tỷ lệ dung lượng của JavaScript, biểu tượng SVG nguồn, CSS và Markdown của README. Phép đo loại trừ ảnh chân dung và các tệp sinh ra tự động. Lịch hoạt động ghi ngày đầu và cuối của lần lấy dữ liệu.

Các tệp trong `assets/terminal/` chạy bằng CSS trong SVG. GitHub chọn bản phù hợp với màn hình và giao diện. Phần đuôi `#still` tắt chuyển động. Các nút Facebook và GitHub dùng liên kết thật trong README.

Biểu tượng trong [icons](icons) lấy từ [Simple Icons v15](https://github.com/simple-icons/simple-icons/tree/15.0.0) theo [CC0](https://github.com/simple-icons/simple-icons/blob/15.0.0/LICENSE.md). Các nhãn hiệu thuộc chủ sở hữu tương ứng.
