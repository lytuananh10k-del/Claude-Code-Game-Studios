# Game Brief: Tiên Long Truyền Kỳ

## In your words
"Hãy làm từ đầu đến cuối và tự quyết định tất cả không hỏi lại" — kèm tài liệu
"Prompt game Tiên Long Truyền Kỳ (Ngọc Rồng Online phong cách Tu Tiên)": Action RPG 2D cuộn
ngang, cơ chế mô phỏng Ngọc Rồng Online nhưng toàn bộ theo chủ đề Tu Tiên; một file index.html
duy nhất, HTML/CSS/JS thuần, canvas 480×270 pixel-art phóng to theo bội số nguyên, HUD bằng
HTML; chạy trên Chrome và Safari, PC lẫn điện thoại màn hình ngang. Đầy đủ Phần A (A1–A9) và
6 giai đoạn của Phần B. Bản đầy đủ của tài liệu: `prototypes/tien-long-truyen-ky/spec.md`.

After play: "Hãy làm bản màn hình dọc"

**Pitch:** Đánh quái tích Tu Vi, cộng điểm bằng Ngộ Tính, độ kiếp qua 7 đại cảnh giới, ép đồ, nuôi Đạo Đồng, săn Boss lấy đủ 7 Thất Tinh Linh Châu để triệu hồi Thiên Đạo Thần Long.

**Genre:** Action RPG 2D cuộn ngang, cày cấp kiểu MMO một người chơi.

**Controls:** A/D hoặc ←/→ chạy · W/Space/↑ nhảy, nhảy lần 2 trên không để bay · J/chuột trái đánh · 1–5 (U I O K L) kỹ năng · giữ C Tụ Linh · E tương tác · Q đan dược · F hợp thể · Tab/M menu. Điện thoại ngang: joystick nổi bên trái, cụm nút bên phải. Điện thoại dọc: khung game ở trên, bàn điều khiển bên dưới — joystick nửa trái, hàng 5 kỹ năng, Bay/Tụ Linh/Đan, Nhảy và Đánh góc phải dưới.

**Question:** Vòng cày Tu Vi → cộng điểm → độ kiếp có cuốn hút trong một file HTML, trên cả PC và điện thoại?

**Hooks:** Số sát thương chính là Tu Vi và Ngộ Tính; độ kiếp bằng 3 tia sét; Ngự Kiếm phi hành; Thần Long ban điều ước.

**Intent:** payoff builds *(inferred (strong))*

## Look and references
- Look: pixel-art 480×270 procedural, phương Đông tu tiên; nhân vật 16×24 ghép bộ phận, bảng màu 3 sắc độ, viền tối 1 px; hào quang theo màu cảnh giới vẽ chế độ "lighter"; hậu cảnh 3 lớp parallax theo chủ đề từng bản đồ; số sát thương bằng font bitmap 3×5. Chi tiết đặc trưng: phi kiếm phát sáng dưới chân khi bay. Every figure drawn, no emoji, no plain circles.
- References: Ngọc Rồng Online (vòng cày Sức Mạnh/Tiềm Năng, Đệ Tử, cây đậu thần, ngọc rồng — chỉ lấy cơ chế, không lấy tên, nhân vật, hình ảnh).
- View: 2D · Camera: cuộn ngang bám người chơi, vùng chết 40×30, nhìn trước 30 px (màn dọc 56 px); Vạn Kiếm Sơn cuộn dọc.
- Màn dọc: khung hẹp 240–320 × 200–270 px logic, vẫn phóng to số nguyên; nhiệm vụ, hướng dẫn, nút Đột Phá và Đạo Đồng dời xuống dải dưới khung.

## First minute
Màn hình tiêu đề ánh kim → tạo nhân vật (tên, 1 trong 3 đạo thống, màu áo) → xuất hiện ở Thanh Vân Thôn trước Trưởng Lão; thẻ hướng dẫn dạy lần lượt di chuyển, nhảy, đánh, bay, Tụ Linh bằng đúng phím hoặc nút của thiết bị → nhận nhiệm vụ "Hạ 5 Thỏ Yêu" → qua cổng trận pháp sang Rừng Yêu Thú, chém con Thỏ đầu tiên, số sát thương bay lên và thanh Tu Vi nhích lên.

## Challenge
Thỏ Yêu không đánh trước; Lang Yêu chủ động lao cắn từ phút thứ 2–3; Hồ Ly Tinh bắn hỏa cầu giữ khoảng cách. Độ kiếp thất bại nếu không Tụ Linh trước. Chết mất 10% Linh Thạch đang mang. Về sau: tinh anh 20–40 giây, Boss 3 giai đoạn 2–4 phút.

## Core loop
- Đánh quái → mỗi đòn cộng Tu Vi và Ngộ Tính bằng sát thương.
- Tiêu Ngộ Tính cộng chỉ số và nâng kỹ năng → đánh mạnh hơn, Tu Vi nhanh hơn.
- Đủ Tu Vi → độ kiếp lên cảnh giới mới → mở kỹ năng, mở bản đồ mạnh hơn.
- Linh Thạch và đồ rơi → ép đồ ở Thợ Rèn; tinh anh và Boss rơi Linh Châu → Thần Long.

## Goal & fail state
- Mục tiêu: hoàn thành 11 nhiệm vụ chính tuyến, hạ Thượng Cổ Yêu Vương, gom 7 Linh Châu gọi Thần Long, tu tới Đại Thừa Kỳ.
- Thất bại mềm: trọng thương thì về Động Phủ hoặc hồi sinh tại chỗ, mất 10% Linh Thạch; không mất Tu Vi, không mất đồ.

## Features
- [x] Nền móng: vòng lặp bước cố định, vật lý tile, bục một chiều, bay, Tụ Linh, điều khiển PC + cảm ứng
- [x] 3 đạo thống, đánh thường + 15 kỹ năng, hiệu ứng trạng thái, 7 cảnh giới và độ kiếp
- [x] 5 bản đồ, 11 loại quái + 3 tinh anh + Boss 3 giai đoạn, AI máy trạng thái
- [x] Trang bị 5 ô, 5 phẩm, Thợ Rèn cường hóa +12, đục lỗ, khảm
- [x] Làng, 4 NPC, hộp thoại, 11 nhiệm vụ chính tuyến, nhiệm vụ hằng ngày
- [x] Động Phủ, Vườn Linh Thảo thời gian thực, Rương Trữ Vật, Đạo Đồng 4 chế độ + Hợp Thể
- [x] Thất Tinh Linh Châu, cảnh triệu hồi Thần Long, 3 điều ước
- [x] Lưu game, xuất/nhập mã, chế độ gỡ lỗi kèm mô phỏng cân bằng
- [x] Màn hình dọc: khung game sát trên, bàn điều khiển cảm ứng bên dưới, tự đổi khi xoay máy; màn ngang giữ nguyên

## Keep
-

## Avoid
- Tên, nhân vật, hình ảnh và giao diện của Ngọc Rồng Online hay Dragon Ball *(inferred (strong))*
- Thư viện, CDN, file ảnh hay âm thanh ngoài; nhiều file

## Out of scope
- Chơi mạng thật nhiều người: không có máy chủ, thế giới chạy cục bộ một người chơi

## Build order
1. Toàn bộ 6 giai đoạn của Phần B trong một lần dựng, một file index.html.

---
**Kill condition:** nếu sau 2 vòng chỉnh, đánh quái vẫn không có cảm giác.

**Who it's for / what they feel:** người chơi Việt mê game cày kiểu NRO và truyện tu tiên; cảm giác mạnh dần lên từng cảnh giới.

**Games you love / don't:** Ngọc Rồng Online (vòng cày, đệ tử, cây đậu, ngọc rồng).
