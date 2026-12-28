# QA — v0.2.0
- Node syntax passed data.js and main.js.
- All HTML local image/page references validated. All four theme configurations plus unknown-theme fallback checked for valid date/date-time, 3 scenes, and existing image files.
- Static inspection: no fetch/XMLHttpRequest/telemetry/localStorage/sessionStorage in application JS; editor image object URLs are local, size/type/pixel limits, 6-addition cap; RSVP form starts disabled until JS handlers are bound.
- Responsive CSS and mobile-only portrait cover; scroll-linked transform/opacity with requestAnimationFrame, sticky scenes, reduced-motion and static fallback. Image inventory ~1 MB WebP total.
- Live browser QA not verified for this revision: preview browser unavailable. Physical-device testing on iOS Safari, Android Chrome, Zalo/Messenger and FPS/Core Web Vitals remains a release gate. No claim of measured 60FPS.
- Previous prototype desktop RSVP and envelope tested; repeat interactive end-to-end testing on next real-device/browser session.

## v0.3.0 (2026-12-26)
`node scripts/build.mjs && node scripts/test.mjs` passes local integration suite: owner auth and CSRF, create 4 template choices, unique IDs, media isolation and validation, draft/version/publish snapshot, XSS encoding, RSVP/idempotency, unpublish/archive and asset response. Test uses an in-memory SQLite/D1 and R2 stand-in, not actual guest data. JavaScript syntax checks passed. Chromium executable in environment is missing; actual browser/physical mobile QA remains outstanding.

## v0.4.0
Local integration suite additionally verifies two separate identities, customer route login/ownership, admin global list and support editing, rejection of cross-customer draft/media/publish operations, act-as-admin query does not grant privilege, self-service basic fields, optional wedding data and malicious map URL rejection, expiry override rejection, published snapshot and unpublish. Existing v0.3 tests still pass. Browser UI/live preview and real multi-account access are not yet verified in the hosted private environment. User requested keeping owner-only pilot.

## Release candidate 1
Automated synthetic tests cover both migrations, authentication and origin checks, data ownership, templates, media, XSS, optimistic draft versioning, publication, RSVP, archive and expiration, admin support, template change, profile isolation, server-derived pricing, sandbox orders, idempotent activation/cancellation and payload bounds. D1 and R2 are simulated in Node 24, not production storage services.
Live local browser smoke test: gallery (9 choices), TM03 selected, create invitation with synthetic data, edit with live preview, save draft and verify persisted title in orders, create Cinematic order, simulate payment, verify activated status and admin dashboard (one test order, simulated value 399,000 VND). This is not a real payment. Physical Android/iOS and production load/penetration tests are still required.

## RC5 · 2026-12-27

Chạy node scripts/build.mjs rồi node scripts/test.mjs. Bộ thử dùng SQLite trong bộ nhớ và kho ảnh mô phỏng. Kiểm tra 17 cấu hình giữa giao diện và máy chủ, liên kết tạo/xem, ảnh mặc định, lưu và đọc lại bản nháp, kiểu chữ cũ và mới, mẫu xem trước, tệp WOFF2 và các thông báo giấy phép.
Đã đối chiếu cmap của 14 tệp WOFF2 mới với 146 chữ cái và biến thể dấu tiếng Việt dạng NFC. Bộ thử gồm đ, Đ và 12 nguyên âm, mỗi nguyên âm có sáu thanh với cả dạng hoa và thường. Đây là kiểm tra có ký tự. Chất lượng đặt dấu cần đánh giá trực quan.
Đã xem bản dựng thử trong Chrome với khung rộng 320, 390, 430 px. Kiểm tra thủ công bộ lọc, bìa, tên hai họ, thanh trên, nút loa, hoạt động tự cuộn sau mở thiệp. Cần kiểm tra thực tế trên iOS Safari, Android Chrome, Zalo và Messenger, nhất là với ảnh có khuôn mặt sát mép và tên dài.
Đã tạo bản nháp cục bộ trong Studio ở khung 390 px, mở Tùy chọn, thử so sánh phông và đổi Corinthia sang Great Vibes. Giao diện báo đã lưu. Đã xem bìa TM10 ở 1160 × 760. Không dùng bản ghi khách hàng thật.

## RC6
Node checks include upload type, owner isolation, rights, partial playback and revocation. Chrome preview opened all 17 templates across 320, 390 and 430 px frames and reported the playing state. Checked the RSVP checkbox on a locally published synthetic TM10 at 320 px. Real mobile hardware, embedded browsers, external account onboarding and full-length reviews of all transitions remain unverified.
