# Thanh Mai Wedding Platform — v0.3.0
Owner-only private pilot. The former static v0.2.0 demo is retained; the new Studio is at /admin. No payment, external guest access or commercial processing yet.
## Working flows
- Create invitation from TM01 wedding, TM04 birthday, TM05 housewarming or TM06 baby. Manage customer label, titles, date/time, venue, address, text and section visibility. Up to 10 independently configurable story scenes; fade, slide, zoom, wipe or direct cut. Native scroll and reduced-motion support.
- Upload JPEG/PNG/WebP to private R2 after rights acknowledgement; browser compression strips ordinary EXIF metadata; choose desktop/mobile cover, portrait, story photos, 1–24 album photos; 60 files per invitation, 3 MB maximum per uploaded object.
- Saved drafts and independent published snapshots in D1. Random slug /w/:slug, stable on republish; expiration in Vietnam time, hide, archive (read-only, not reversible in this pilot). Draft preview and media owner-only. Published media authorized by current snapshot.
- RSVP stored in D1 only for published invitation with RSVP enabled; guests acknowledge purpose, request keys prevent accidental duplicate submission, invitation-level rate limit, admin view and CSV export (latest 500 responses). No public guest list.
- Identity: Sites trusted authenticated user ID/email, ADMIN_EMAIL secret configured via platform; no password or client-side identity. All admin API routes require authenticated owner; same origin for mutations; noindex, CSP, no-cache for customer data.
## Build and verification
Node.js 24: npm run build && npm test. Build produces a single Cloudflare Worker under dist/server/index.js; deployment uses manifest D1/R2 and Drizzle migration. Tests use in-memory SQLite/R2 stand-ins, not live production data.
## Handover
The PRD's proposed Next.js/TypeScript/PostgreSQL stack is not yet the implementation. This pilot uses only browser-native JS and Cloudflare Worker/D1/R2 supported by the current hosting environment. The SQL schema and versioned config model can be migrated. For commercial release: check security, data deletion/retention and consent policies, actual mobile Safari/Android performance, backup/restore, account ownership/transfer, domain, commercial rights and privacy notices. No real customer data until those steps are approved. Archive is not deletion. Production asset retention cleanup is not implemented.

## v0.4.0 — self-service customer Studio
- Landing primary CTA and template-card actions lead to /create; /studio lists the signed-in customer's own invitations. New invitation requires selected template, title, date, time and venue. Customers enter their own text, photos, RSVP options and scenes instead of contacting the admin to create a record.
- Customer API uses the trusted, stable Sites identity ID; separate /api/customer/ path enforces ownership for draft, media, change, publish and RSVP list. Admin API continues to require ADMIN_EMAIL and now supervises all customer invitations. The admin can support edits without changing the original owner ID.
- Editor has a same-origin embedded live preview updated from unsaved input via postMessage; the full-page preview uses the saved draft. Mobile has a dedicated Edit / Preview switch. Wedding data supports optional bride/groom names, respective families, ceremony time/place, and validated Google Maps navigation links.
- During the private pilot a customer can create up to 10 invitations and publish directly without payment, with the existing 180-day default expiration managed by admin. No public access change, payment/order checkout or custom account/password provider. The platform login uses ChatGPT sign-in while pilot hosting is private; before commercial launch establish a supported customer authentication mechanism and formal consent, payment, abuse/retention and transfer policies.
- No schema change needed; existing records retained, new optional fields stored in versioned JSON. Admin can manage all customer records, customer-visible API never exposes other owners. 

## v1.0.0-rc.1 — release candidate, private pilot
Nine template choices in four event categories, three layout presets and seven color palettes. Changing template within the same event category preserves the existing event content and photos. Template variants reuse the project's illustrative assets; they are not nine entirely independent animation engines.
Customers can edit a display/contact profile at /account, order a proposed package at /orders and simulate activation. /admin/orders shows order status and accounts with invitations. Payment is strictly simulated; the server chooses prices and activation duration. All plans currently share pilot features, differing only in minimum validity (180/365/730 days). Existing free publishing remains available during private testing; no billing enforcement, payment gateway, banking credentials or real revenue.
Authentication remains the hosting provider's trusted ChatGPT identity; no independent signup, password reset or customer access outside the private Site.
Run locally with Node 24: npm test, npm run build, npm run dev. The development server uses loopback, SQLite and a local media directory, with synthetic identity; set TM_DEV_ROLE=customer for customer role. .local-data is ignored and must not be deployed or distributed. See HANDOVER.md.

## RC2
Studio and admin support optional family, ceremony, reception, timetable, attire, guest salutation and typography fields in existing versioned JSON. No schema migration. Lunar dates are manual. Guest salutation applies to the entire invitation. Only the local static demo contains sample family data. Private wishes remain tied to RSVP. Test with npm run build then npm test.

## RC3 — Thiệp theo chủ đề
Trang chủ có 4 chủ đề và 9 đường dẫn xem trước. Mỗi mẫu có bìa, thứ tự nội dung và chuyển cảnh đầu riêng. Các mẫu sử dụng chung trình dựng thiệp và hỗ trợ giảm chuyển động.
- Tùy chọn → Kiểu chữ tiêu đề → Viết tay. Font được phục vụ nội bộ.
- Âm lịch lễ và tiệc theo UTC+7 trong khoảng 2020–2099. Để trống ô ngày âm để tự tính. Nội dung nhập tay được ưu tiên. Dữ liệu tháng tạo sẵn bằng scripts/lunar.cjs với astronomy-engine 2.1.19, không cần cài thư viện này để chạy web.
- Ảnh → QR mừng cưới. Tải ảnh do ngân hàng cấp, chọn ảnh riêng của mỗi người và kiểm tra mã trên bản xem trước. Khi đổi hoặc bỏ mã, cần xuất bản lại. Không đưa QR vào album nếu chỉ muốn hiện trong mục mừng cưới. Demo chỉ chứa QR văn bản.
- Tùy chọn → Sổ lưu bút. Thiệp cũ chưa bật cần lưu và xuất bản lại. Khách mời → Làm mới → Duyệt hiển thị / Ẩn lời chúc. Chỉ hiển thị tối đa 100 lời chúc đã duyệt. Phản hồi RSVP vẫn riêng tư. Migration 0002 thêm bảng và chỉ mục mới. Không xóa dữ liệu khi hạ phiên bản.

## RC5 · Bản dùng thử riêng tư

- Thư viện có 17 mẫu, gồm 5 thiệp cưới, 4 sinh nhật, 4 tân gia và 4 thôi nôi. Mỗi mã có thiết kế bìa, cách hiện ngày và thứ tự nội dung riêng, dùng chung bộ dựng thiệp.
- Trong Tùy chọn, chọn Kiểu chữ tiêu đề hoặc mở So sánh các kiểu chữ để thử tên trên thiệp. Có 12 lựa chọn mới và 4 kiểu tương thích với dữ liệu cũ. Mẫu mới khởi tạo bằng phông của chính mẫu đó. Đổi thiết kế cùng chủ đề giữ ảnh và nội dung đã nhập, áp dụng kiểu chữ của thiết kế mới.
- Bấm Mở thiệp để phát nhạc và cuộn. Chạm vào nội dung hoặc cuộn tay để dừng. Biểu tượng loa ở góc dưới điều khiển riêng nhạc. Nếu trình duyệt chặn âm thanh, chạm lại vào loa. Bỏ qua hiệu ứng sẽ mở yên lặng. Tùy chọn giảm chuyển động ngăn tự cuộn.
- Ảnh bìa dọc cho điện thoại được ưu tiên. Nên đặt chủ thể ở giữa và dùng ảnh tỉ lệ gần 2:3. Album mở toàn ảnh khi chạm. Ảnh ngang trong album chiếm một hàng.
- RC5 dùng cấu trúc dữ liệu hiện có. Không có bước di chuyển cơ sở dữ liệu. Giữ thư mục web/fonts và các giấy phép đi kèm khi chuyển giao. Cập nhật tham số phiên bản trên liên kết CSS khi sửa các tệp nằm trong web/fonts.

## RC6 · 27/12/2026

- /register creates a Thanh Mai display profile for an authenticated ChatGPT identity. /login uses the hosting provider's session. Private Site restrictions remain in force. Neither page stores passwords or grants Site access.
- Tùy chọn → Nhạc nền supports four local tracks, automatic per-template selection, silence and user MP3 files (8 MiB per track, up to five uploads per invitation). Save and publish to update the guest-facing version. Files remain attached to the invitation even if no longer selected. Unpublish to revoke guest access. Changes reuse the existing media table. No schema change.
- 17 art directions in main.js and fonts/scene.css compose separate opening, story, gallery and closing transitions over shared invitation sections. Motion and sound are initiated by a deliberate open gesture. The reduced-motion and skip paths remain available.
