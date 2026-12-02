# Easy Marketing Website (easymarketingus.com)

Website chính thức của **Easy Marketing** — triển khai dạng web tĩnh trên **GitHub + Cloudflare Pages**.

## Tính năng chính
- Song ngữ **Tiếng Việt (`/`)** và **Tiếng Anh (`/en/`)** với liên kết chuyển đổi và thẻ SEO `hreflang`.
- **Blog chuẩn SEO (`/blog/` và `/en/blog/`)** đồng bộ hoàn toàn với giao diện Liquid Glass trang chủ, giữ nguyên URL bài viết cũ từ WordPress.
- Dẫn khách hàng nhắn tin trực tiếp qua **Facebook Messenger** (`https://m.me/easymarketingus`).
- Tự động tạo `sitemap-index.xml`, `robots.txt` và chuyển hướng (`_redirects`) các đường dẫn cũ của WordPress.

## Cách thêm bài viết Blog mới
1. Tạo một file `.md` mới trong thư mục `src/content/blog/` (copy cấu trúc đầu file từ bài có sẵn).
2. Lưu ảnh bìa bài viết vào `public/assets/blog/`.
3. Đẩy code lên GitHub (`git add . && git commit -m "..." && git push`) — Cloudflare Pages sẽ tự động cập nhật website sau ~30 giây.
