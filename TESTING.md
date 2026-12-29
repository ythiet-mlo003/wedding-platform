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

## RC6 · Kiểm thử tối ưu mobile · 2026-12-29

Bản đối chứng là RC6 tại `4e2be84`. Dùng Chrome với khung nội dung 360×740, 390×844, 430×932 và desktop 1280×860. Đây là kiểm thử bằng khung trình duyệt. Chỉ dùng dữ liệu mẫu và bản ghi giả lập trong môi trường cục bộ.

| Nhóm | Đã kiểm tra |
| --- | --- |
| A · Trang chủ, bộ lọc và thẻ | CTA hiện ở 360px và đo được 44px. Năm chip cao 44px và nằm trên cùng một hàng ở ba khổ. Chọn Thôi nôi ở 360px hiện đúng bốn mẫu. Kiểm tra tên, ngày trên thẻ và độ tràn ngang. |
| B · Thanh và bìa thiệp | 51 lượt đo gồm đủ 17 mẫu ở ba khổ. Khoảng dưới nút Bỏ qua hiệu ứng là 26–49px, dưới 10% chiều cao khung. Nút mở, bỏ qua và chỉnh hiệu ứng đều cao ít nhất 44px. Tên trên các bìa mẫu nằm trong khung. Thanh thiệp có tên Thanh Mai, cách cụm nút ít nhất 7px. Đã bật/tắt hiệu ứng trên TM01. Đối chiếu bố cục và ảnh bìa RC6 ở 1280px. |
| C · Studio | Đã chụp Studio ở bốn khổ. Header 390px cao 60px, hai tên trên thẻ trang trí nằm trong khung. Mở/đóng menu, mở hộp tạo thiệp và tạo một bản ghi giả ở 390px. Đã thử nút Xem trước/Chỉnh sửa và xác nhận tab dùng `position:sticky`. |
| D · Bìa và nhạc | 17/17 ảnh WebP là 800×1200, từ 61.122 đến 77.924 byte. Hai cấu hình khớp nhau. Đã đối chiếu URL ảnh hiển thị trong 51 lượt đo. TM01 desktop dùng bìa đúng bản RC6. Ba khổ đều có `preload="none"` và audio chưa có `src` trước thao tác mở. Bấm mở TM01, thấy trạng thái đang phát, bấm loa để tắt và quan sát trang giữ vị trí đầu thiệp. Mô phỏng một lần `NotAllowedError`: có hướng dẫn chạm lại, lượt chạm kế tiếp phát được. Bốn MP3 là 80.000 bit/giây theo FFprobe. |
| E · Album, lightbox, RSVP và lưu bút | Khung album mobile giữ tỷ lệ do CSS ấn định khi ảnh còn tải. Ảnh album đặt `loading="lazy"`. Kiểm tra nút ảnh trước/sau và vị trí đầu lưới trước/sau khi đóng, chênh 0px ở cả ba khổ. Tiêu điểm trả về ô đã mở. Hai chiều vuốt thử bằng sự kiện chạm tổng hợp trong Chrome. Đã gửi cả hai form demo ở ba khổ, thử lỗi lưu bút ở 390px và gửi thành công cả hai form ở 390px trên một thiệp giả đã xuất bản cục bộ. Thu khung 390×844 còn 390×514 khi textarea đang nhập; trường 16px và nút gửi 44px đều ở trong vùng nhìn. |
| F · Open Graph và màu trình duyệt | Suite kiểm tra metadata của sáu trang HTML, URL ảnh tuyệt đối truy cập được, giá trị động từ bản xuất bản, thoát ký tự HTML và metadata tĩnh của bản nháp. Ảnh chụp trong bộ QA là bản dựng thông tin từ HTML Worker trả về. Kiểm tra `theme-color` của TM01 khớp màu chủ đạo `#651324` trong DOM. |

Ảnh đối chiếu desktop 1280px cho trang chủ, thư viện, bìa, Studio, album, RSVP và lưu bút. So sánh bố cục và kiểu hiển thị; con trỏ kiểm thử và các khung hình của hiệu ứng xuất hiện có thể khác giữa hai ảnh.

| MP3 | RC6 (byte) | Bản nén (byte) |
| --- | ---: | ---: |
| `bien.mp3` | 384.670 | 320.566 |
| `loi-hen.mp3` | 505.094 | 360.795 |
| `tra.mp3` | 384.670 | 320.566 |
| `vui.mp3` | 384.670 | 320.566 |

Một số ảnh bìa gốc có dung lượng dưới 60 KB. Bản mobile chuẩn hóa về 800×1200 và dải kích thước yêu cầu, vì vậy một số bản xuất lớn hơn tệp gốc tương ứng. Tệp ảnh desktop được giữ nguyên.

### Thứ tự CSS và ghi đè

- Giữ thứ tự `styles.css` → `fonts/edition.css` → `fonts/scene.css`. Bỏ `display:none` của CTA ở breakpoint 380px trong `styles.css`; `scene.css` áp kích thước CTA, menu và nút thẻ ở mobile.
- `edition.css` đặt một hàng lọc, chữ thẻ, lưới thanh thiệp, chiều cao bìa theo `100svh` và khung ảnh album ở ≤760px. `scene.css` giữ hiệu ứng riêng, đảm bảo nút mở, lightbox và form tối thiểu 44px. Rule `aspect-ratio:auto` cho ảnh ngang của lớp scene áp dụng trên desktop.
- `studio.css` thay rule header mobile xuống dòng bằng một hàng và menu phụ ở ≤720px. Các rule nút Studio chỉ áp dụng trong giao diện khách hàng.
- Bốn CSS có sửa được tham chiếu bằng `?v=7-mobile`: `styles.css`, `studio.css`, `fonts/edition.css` và `fonts/scene.css`.

### Giới hạn xác minh

Chưa kiểm thử trên điện thoại vật lý, Safari iOS, Chrome Android, bàn phím ảo thật, mạng 4G thật hoặc trình duyệt nhúng Zalo/Messenger. Chưa xác nhận thẻ chia sẻ và màu thanh trình duyệt ngoài ứng dụng. Site giữ chế độ riêng tư nên không kiểm tra crawler Zalo/Facebook trên website đang chạy. Kịch bản chặn autoplay và vuốt được mô phỏng trong Chrome; không dùng kết quả đó thay cho thiết bị thật.

## Post-RC6 customer accounts and orders

Local Chromium frames with synthetic data only. Checked login at 360 px, collection at 390 px and registration at 430 px. Hỷ sắc son and Lời hẹn bên biển each had a 166 × 44 px action 8 px below the title. Created a Hỷ sắc son draft and checked all seven Wedding Playlist titles in Settings. Audio for these titles was not supplied.

Node tests cover registration, password login, session revocation, authorization, manual approval and SQLite migration with existing orders. No live migrations, payment, physical phone, in-app browser, hosted cookie or password CPU verification. No browser end-to-end credential submission.
