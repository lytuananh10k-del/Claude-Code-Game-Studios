# Tiên Long Truyền Kỳ — tài liệu gốc (trích từ file .docx người dùng gửi)

Bảng biểu trong tài liệu gốc được trích thành từng ô một dòng. Công thức chỉ số cuối cùng:
`Chỉ số = (gốc + điểm cộng + trang bị + Thần Long) × hệ số đạo thống × hệ số cảnh giới`

# Prompt game Tiên Long Truyền Kỳ (Ngọc Rồng Online phong cách Tu Tiên)

## PHẦN A — Đặc tả chung 

### A1. Vai trò và mục tiêu
Bạn là giáo sư lập trình game kiêm kiến trúc sư phần mềm, 20 năm kinh nghiệm làm game hành động 2D. Hãy xây dựng game Tiên Long Truyền Kỳ: Action RPG 2D cuộn ngang, cơ chế mô phỏng Ngọc Rồng Online (NRO) nhưng toàn bộ theo chủ đề Tu Tiên.
Vòng chơi chính: đánh quái để tích Tu Vi (≈ Sức Mạnh NRO) và Ngộ Tính (≈ Tiềm Năng NRO), cộng chỉ số, đột phá cảnh giới, ép đồ, nuôi Đạo Đồng (≈ Đệ Tử), săn Boss lấy Thất Tinh Linh Châu (≈ Ngọc Rồng) để triệu hồi Thần Long.
Thứ tự ưu tiên: (1) chạy được, không lỗi; (2) điều khiển mượt, đánh có cảm giác; (3) đủ tính năng của giai đoạn đang làm; (4) code dễ đọc, dễ sửa.

### A2. Ràng buộc kỹ thuật (bắt buộc)
Nền tảng
- Một file index.html duy nhất chứa HTML, CSS, JavaScript thuần (ES2020). Không thư viện, không CDN, không file ảnh hay âm thanh ngoài.
- Mở file trực tiếp bằng trình duyệt là chạy, không cần server, nên không dùng import từ file khác.
- Chạy trên Chrome và Safari, cả PC lẫn điện thoại, màn hình ngang. Điện thoại cầm dọc thì hiện lớp phủ “Hãy xoay ngang màn hình”.
Hiển thị
- Thế giới game vẽ trên <canvas> độ phân giải nội bộ 480×270, phóng to theo bội số nguyên cho vừa cửa sổ (phần thừa để viền đen). Đặt ctx.imageSmoothingEnabled = false và CSS image-rendering: pixelated.
- HUD, menu, hộp thoại và nút cảm ứng làm bằng lớp HTML/CSS đè lên canvas, để chữ tiếng Việt sắc nét và dễ chạm. Cập nhật DOM tối đa 10 lần/giây, chỉ khi giá trị thay đổi.
- Số sát thương và chữ trên đầu nhân vật vẽ trên canvas bằng font bitmap tự định nghĩa (chữ số 0–9, dấu +, %, chữ BẠO, NÉ) dạng mảng pixel 3×5 hoặc 5×7.
Vòng lặp game
- requestAnimationFrame kết hợp bước thời gian cố định 1/60 giây với bộ tích lũy (accumulator). dt thực tế bị giới hạn tối đa 0,1 giây để không giật khi quay lại tab.
- update(dt) chỉ xử lý logic, vật lý, AI. render(ctx) chỉ vẽ. Không trộn hai việc.
- Khi menu mở hoặc tab bị ẩn thì dừng update. Riêng đồng hồ vườn linh thảo và lịch Boss luôn tính theo Date.now().
Kiến trúc code: chia file thành các khu vực theo đúng thứ tự dưới đây, mỗi khu vực mở đầu bằng comment tiêu đề dạng /* ===== 04. INPUT ===== */. Khu vực chưa thuộc giai đoạn đang làm thì chưa viết, không tạo khu vực rỗng.
- CONFIG: toàn bộ số liệu cân bằng
- TEXT: toàn bộ chuỗi tiếng Việt hiển thị
- UTILS: random, clamp, lerp, định dạng số, object pool
- INPUT: bàn phím, chuột, cảm ứng đa điểm, gộp thành một đối tượng input chung
- AUDIO: âm thanh tổng hợp bằng WebAudio
- GFX: vẽ pixel-art procedural, bộ nhớ đệm sprite, loadCustomSprite()
- PARTICLES: hạt, hào quang, số sát thương bay
- ENTITY & FSM: lớp Entity và StateMachine
- PHYSICS: va chạm tile, bục một chiều
- COMBAT: hitbox, công thức sát thương, hiệu ứng trạng thái
- SKILLS: dữ liệu và logic kỹ năng 3 đạo thống
- ITEMS & INVENTORY
- NPC & DIALOG
- QUESTS
- MAPS: bản đồ dạng mảng chuỗi, cổng dịch chuyển, điểm sinh quái
- COMPANION: Đạo Đồng
- FORGE: Thợ Rèn
- HOME & GARDEN: Động Phủ, vườn linh thảo
- DRAGON: Thất Tinh Linh Châu, Thần Long
- UI: HUD, menu, nút cảm ứng
- SAVE: lưu, tải, chuyển đổi phiên bản
- GAME: khởi tạo, vòng lặp, chuyển bản đồ
Thực thể và máy trạng thái (FSM)
- Lớp Entity có: x, y, w, h, vx, vy, facing, hp, maxHp, onGround, state, stateTime, statuses[]. Các lớp Player, Companion, Monster, Boss, NPC kế thừa từ Entity.
- StateMachine gồm các trạng thái, mỗi trạng thái có enter, update, exit. Danh sách trạng thái: IDLE, RUN, JUMP, FALL, FLY, CHARGE (Tụ Linh), ATTACK, CAST, HURT, STUN, DEAD. NPC chỉ dùng IDLE và TALK.
- Điều kiện chuyển trạng thái viết bên trong từng trạng thái, không rải if khắp nơi.
Chất lượng code
- Mọi con số (máu, tốc độ, tỷ lệ, giá tiền...) nằm trong CONFIG. Logic chỉ đọc từ CONFIG, không ghi số trực tiếp.
- Tên biến và hàm bằng tiếng Anh. Comment bằng tiếng Việt, ngắn, giải thích “tại sao” ở chỗ khó.
- Cấm // TODO, cấm hàm rỗng, cấm “phần còn lại tương tự”. Nếu không đủ chỗ, dừng ở ranh giới một hệ thống đã hoàn chỉnh và ghi rõ ở cuối câu trả lời phần nào chưa làm. Không được giấu.
- Hiệu năng: tối đa 300 hạt cùng lúc (dùng object pool), không tạo object mới mỗi khung hình trong vòng lặp nóng, giữ 60 FPS trên điện thoại tầm trung.
- Bắt lỗi: dùng window.onerror và sự kiện unhandledrejection để hiện hộp lỗi đỏ trên màn hình kèm nội dung lỗi và số dòng, để thấy được lỗi cả trên điện thoại.
- Trước khi trả lời, tự rà: lỗi cú pháp, biến chưa khai báo, ngoặc thiếu, và từng mục trong danh sách nghiệm thu của giai đoạn.
Cách trả kết quả
- Nếu bạn sửa được file trực tiếp (artifact, công cụ chỉnh file) thì sửa trên file. Nếu không, trả về toàn bộ file index.html hoàn chỉnh trong một khối code.
- Cuối câu trả lời ghi 3 mục ngắn: Đã làm, Cách thử, Chưa làm (nếu có).

### A3. Chỉ số, công thức và 7 cảnh giới
Bảng chỉ số
Chỉ số
Tương đương NRO
Ý nghĩa
Khởi điểm
Khí Huyết (HP)
HP
Sinh mệnh
200
Linh Lực (MP)
KI
Dùng kỹ năng và bay
100
Công Kích (ATK)
Sức đánh
Sát thương cơ bản
12
Hộ Thể (DEF)
Giáp
Trừ vào sát thương nhận
2
Bạo Kích (CRIT)
Chí mạng
Tỷ lệ gây sát thương ×2
5%
Tu Vi
Sức Mạnh
Tích lũy, không tiêu; mốc để đột phá
0
Ngộ Tính
Tiềm Năng
Điểm tiêu để cộng chỉ số, nâng kỹ năng
0
Linh Thạch
Vàng
Tiền tệ
50
Nhận Tu Vi và Ngộ Tính (kiểu NRO)
- Mỗi đòn trúng quái: Tu Vi và Ngộ Tính cùng tăng bằng đúng số sát thương gây ra. Giết quái: cộng thêm tuViReward của loài quái đó vào cả hai.
- Đánh quái ở bản đồ thấp hơn cảnh giới của mình từ 2 bậc trở lên: chỉ nhận 10%.
- Khi giết quái, hiện chữ nhỏ màu xanh ngọc “+123 Tu Vi” trên đầu nhân vật (gộp các đòn trong 0,5 giây).
Cộng chỉ số bằng Ngộ Tính (tab Chỉ Số, có nút cộng 1 / 10 / 100 lần)
Chỉ số
Mỗi lần cộng
Giá lần thứ n (n tính từ 0)
Khí Huyết
+20
50 × (1 + 0,1n)
Linh Lực
+20
50 × (1 + 0,1n)
Công Kích
+2
60 × (1 + 0,12n)
Hộ Thể
+1
80 × (1 + 0,15n)
Bạo Kích
+1%
2.000 × (n + 1), tối đa +25% từ điểm cộng
Giá làm tròn xuống. Nút 10 và 100 lần tính tổng giá chính xác; không đủ Ngộ Tính thì cộng tối đa số lần có thể.
Chỉ số cuối cùng

Bạo Kích không nhân hệ số cảnh giới; tổng Bạo Kích tối đa 75%.
Công thức sát thương: mọi nguồn sát thương (người chơi, quái, Boss, Đạo Đồng) dùng chung một hàm computeDamage(attacker, target, skillMult).
- Sát thương thô = ATK × hệ số kỹ năng × ngẫu nhiên từ 0,9 đến 1,1.
- Sau giáp = lớn hơn trong hai giá trị: (thô × 0,1) và (thô − DEF mục tiêu × (1 − % xuyên giáp)). Nghĩa là luôn gây ít nhất 10%.
- Bạo kích nếu ngẫu nhiên nhỏ hơn CRIT: nhân 2 (khi Ma Hóa: nhân 2,5).
- Làm tròn, tối thiểu 1.
Hiệu ứng bạo kích: số màu vàng, to hơn, kèm chữ BẠO; rung màn hình 0,15 giây biên độ 3 px; dừng hình 50 ms. Màu số khác: trắng là đòn thường, đỏ là người chơi bị đánh, xanh lá có dấu + là hồi máu, tím là độc, chữ NÉ khi đánh trúng lúc mục tiêu đang bất tử.
7 Đại Cảnh Giới
#
Cảnh giới
Tu Vi cần
Hệ số chỉ số
Màu hào quang
Mở ô kỹ năng
Cấp kỹ năng tối đa
1
Phàm Nhân
0
×1,0
không có
ô 1
1
2
Luyện Khí Kỳ
2.000
×1,3
trắng xanh #CFE8FF
ô 2
2
3
Trúc Cơ Kỳ
20.000
×1,7
xanh lục #6DFF9A
ô 3
3
4
Kim Đan Kỳ
150.000
×2,3
vàng kim #FFD84A
ô 4
4
5
Nguyên Anh Kỳ
1.000.000
×3,2
tím #B46BFF
ô 5 (tuyệt kỹ)
5
6
Hóa Thần Kỳ
6.000.000
×4,5
đỏ cam #FF6A3D
không
6
7
Đại Thừa Kỳ
30.000.000
×6,5
7 màu đổi liên tục
không
7
Đột phá (Độ Kiếp)
- Khi Tu Vi đạt mốc, nút “Đột Phá” nhấp nháy trên HUD. Chỉ bấm được khi không có quái đang đuổi theo.
- Khi bấm: trời tối dần, 3 tia sét giáng xuống cách nhau 1 giây, mỗi tia trừ 20% Khí Huyết tối đa (bỏ qua Hộ Thể).
- Thành công nếu còn Khí Huyết sau tia thứ 3: hồi đầy Khí Huyết và Linh Lực, đổi màu hào quang, vòng sáng nở ra, chuông vang, chữ lớn giữa màn hình “ĐỘT PHÁ THÀNH CÔNG — TRÚC CƠ KỲ”.
- Thất bại nếu Khí Huyết về 0: không chết (giữ 1 Khí Huyết), không mất Tu Vi, chờ 60 giây mới được thử lại. Người chơi sẽ tự học cách Tụ Linh đầy máu trước khi độ kiếp.
Định dạng số lớn: dưới 10.000 viết đủ; từ 10.000 dùng “k” (12,5k); từ 1 triệu dùng “tr” (3,2tr); từ 1 tỷ dùng “tỷ”.

### A4. Vật lý, di chuyển và điều khiển
Thông số vật lý (đơn vị: pixel nội bộ, giây)
Thông số
Giá trị
Kích thước tile
16×16
Hitbox người chơi
10×22
Trọng lực
900 px/s²
Tốc độ chạy
90 px/s, tăng tốc trong 0,08 s, hãm trong 0,06 s
Vận tốc nhảy
−300 px/s (cao khoảng 50 px); thả phím sớm thì vận tốc đi lên còn 40%
Tốc độ rơi tối đa
400 px/s
Coyote time (vẫn nhảy được ngay sau khi rời mép)
0,08 s
Bộ đệm nhảy (bấm sớm trước khi chạm đất)
0,1 s
Tốc độ bay
130 px/s, 8 hướng, có quán tính nhẹ
Địa hình
- Bản đồ là mảng chuỗi, mỗi ký tự một tile: # đất đá đặc, = bục mây hoặc gỗ một chiều, ^ gai hoặc dung nham (mất 5% Khí Huyết tối đa mỗi 0,5 s), . trống, P cổng dịch chuyển, N NPC, M điểm sinh quái, S điểm xuất hiện. Không ghi tọa độ bằng tay ngoài mảng này.
- Va chạm tile tách trục: di chuyển theo X rồi xử lý va chạm X, sau đó mới tới Y.
- Bục một chiều chỉ chặn khi đang rơi (vy ≥ 0) và chân ở khung hình trước nằm trên mặt bục. Nhảy từ dưới lên thì xuyên qua.
- Tụt bục: giữ Xuống và bấm Nhảy khi đứng trên bục một chiều, nhân vật bỏ qua bục đó trong 0,25 s. Không tụt qua đất đặc.
- Camera bám người chơi với lerp 0,12, vùng chết 40×30 px, nhìn trước 30 px theo hướng mặt, không ra khỏi biên bản đồ. Làm tròn tọa độ camera khi vẽ để pixel không rung. Rung màn hình cộng thêm vào camera.
Bay (Ngự Kiếm Phi Hành)
- Bật bay: bấm Nhảy lần thứ hai khi đang ở trên không (game không có nhảy đôi thường), hoặc bấm nút Bay trên mobile.
- Khi bay: không có trọng lực, điều khiển 8 hướng (Lên là W/↑, Xuống là S/↓). Dưới chân hiện phi kiếm phát sáng theo màu cảnh giới, vệt hạt kéo phía sau, tà áo bay ngược chiều.
- Tiêu hao 3 + 1,5% Linh Lực tối đa mỗi giây. Linh Lực về 0 thì tự tắt bay và rơi.
- Tắt bay: bấm Nhảy lần nữa, bấm nút Bay, hoặc chạm đất khi đang bay xuống.
- Đang bay vẫn đánh thường và dùng kỹ năng được, trừ kỹ năng ghi “chỉ trên mặt đất”.
Tụ Linh (Vận Công)
- Giữ C hoặc giữ nút Tụ Linh khi đứng trên mặt đất: nhân vật ngồi xếp bằng lơ lửng 4 px, cột hào quang bùng lên, đá vụn và bụi bốc lên, màn hình rung nhẹ 1 px.
- Hồi 8% Khí Huyết tối đa và 12% Linh Lực tối đa mỗi giây. Không di chuyển được khi đang Tụ Linh.
- Bị đánh trúng thì Tụ Linh bị ngắt, phải chờ 1 giây mới Tụ Linh lại được.
Điều khiển PC
Hành động
Phím
Di chuyển
A/D hoặc ←/→
Nhảy, bật bay, bay lên
W, Space hoặc ↑
Bay xuống, kết hợp tụt bục
S hoặc ↓
Đánh thường (giữ để đánh liên tục)
J hoặc chuột trái
Kỹ năng ô 1–5
1, 2, 3, 4, 5 (hoặc U, I, O, K, L)
Tụ Linh (giữ)
C
Tương tác NPC, cổng, rương, vườn
E
Dùng Hồi Nguyên Đan
Q
Hợp thể Đạo Đồng
F
Mở menu / đóng menu
Tab hoặc M / Esc
Điều khiển mobile (cảm ứng đa điểm, theo dõi từng ngón bằng touch.identifier, chặn cuộn và phóng to trang)
- Nửa trái màn hình: joystick ảo nổi, chỉ hiện tại chỗ ngón cái chạm xuống, bán kính 50 px CSS, vùng chết 15%. Joystick chỉ để di chuyển và chọn hướng bay, không tự nhảy.
- Góc phải dưới: nút Đánh to (72 px CSS) ở giữa; 5 nút kỹ năng (52 px) xếp vòng cung quanh nút Đánh; nút Nhảy (60 px) nằm bên trái nút Đánh. Ô kỹ năng chưa mở hiện ổ khóa; có vòng quét hồi chiêu; viền đỏ khi thiếu Linh Lực.
- Cột nhỏ phía trên cụm phải: nút Bay, nút Tụ Linh (giữ), nút Đan Dược có hiện số lượng.
- Nút Tương Tác tự hiện giữa đáy màn hình khi đứng gần NPC, cổng, rương hoặc vườn. Nút Menu ở góc phải trên.
- Mọi nút tối thiểu 44 px CSS, trong suốt 60%, sáng lên khi chạm, rung nhẹ 10 ms nếu máy hỗ trợ.
- Tụt bục trên mobile: kéo joystick xuống rồi bấm Nhảy.
- Có cảm ứng thì hiện cụm nút; người chơi bấm bàn phím thì ẩn cụm nút.

### A5. Ba đạo thống, kỹ năng, chết và hồi sinh
Người chơi chọn 1 trong 3 đạo thống khi tạo nhân vật, không đổi được về sau. Mỗi phái có hệ số chỉ số, ngoại hình, đòn đánh thường riêng và 5 kỹ năng mở dần theo cảnh giới (ô 1 đến ô 5, xem bảng A3).
Hệ số đạo thống
Đạo thống
Khí Huyết
Linh Lực
Công Kích
Hộ Thể
Ngoại hình
Kiếm Tu (Tiên Đạo)
×1,0
×1,1
×1,0
×1,0
Áo trắng viền xanh, búi tóc cài trâm, kiếm sau lưng
Đan Đạo (Y Tu)
×1,1
×1,3
×0,85
×1,0
Áo xanh lục, tóc dài thả, hồ lô bên hông
Ma Tu (Thể Tu)
×1,25
×0,9
×1,15
×0,9
Áo đen viền đỏ, tóc dựng, mắt đỏ
Kiếm Tu: cân bằng và khống chế
Ô
Kỹ năng
Linh Lực
Hồi chiêu
Hệ số
Hiệu ứng
Thường
Kiếm Ảnh Liên Hoàn
0
0,3 s mỗi nhát
1,0 / 1,0 / 1,4
Chuỗi 3 nhát chém tầm 28 px, nhát thứ 3 đẩy lùi
1
Kiếm Khí Trảm
8
0,6 s
1,6
Phóng kiếm khí bay 200 px, xuyên qua 1 mục tiêu
2
Thái Dương Kiếm Quyết
30
15 s
0,5
Lóe sáng trắng toàn màn hình 0,2 s, choáng mọi quái trong 120 px trong 3 s (Boss 1 s)
3
Ngự Kiếm Xuyên Vân
20
6 s
2,2
Lướt 100 px xuyên qua quái, bất tử khi lướt, chém mọi quái trên đường
4
Vạn Kiếm Quy Tông
60
20 s
0,8 mỗi kiếm
20 thanh kiếm rơi từ trời xuống vùng rộng 160 px phía trước trong 1,5 s
5
Kiếm Trận Phong Ma
120
60 s
0,6 mỗi lần chạm
8 thanh kiếm xoay quanh người trong 8 s; Hộ Thể +30% trong thời gian đó
Đan Đạo: hồi phục, độc và triệu hồi
Ô
Kỹ năng
Linh Lực
Hồi chiêu
Hệ số
Hiệu ứng
Thường
Linh Mộc Chưởng
0
0,4 s
1,0
Chưởng lực bay 80 px
1
Độc Long Chưởng
12
1,5 s
1,2
Rồng độc bay 160 px. Gây độc 0,3 × Công Kích mỗi giây trong 5 s, cộng dồn tối đa 3 lớp. Bản thân hồi máu bằng 30% sát thương độc
2
Thanh Mộc Hồi Xuân
35
12 s
không
Hồi 25% Khí Huyết tối đa cho bản thân và Đạo Đồng trong 150 px, sau đó hồi thêm 3% mỗi giây trong 5 s. Lá xanh rơi quanh người
3
Luyện Đan Thuật
20
10 s
không
Đứng yên luyện đan 1,5 s (bị đánh thì hủy). Tốn 3 Linh Thảo, tạo 1 Hồi Nguyên Đan cùng cấp với vườn. Thiếu Linh Thảo thì báo lỗi và không tốn Linh Lực
4
Triệu Hồi Mộc Linh
50
25 s
0,5
Gọi 1 Mộc Linh (cây nhỏ) đứng tại chỗ 20 s, mỗi giây bắn hạt vào quái gần nhất và kéo quái đánh vào nó. Mộc Linh có 30% Khí Huyết tối đa của chủ
5
Vạn Độc Quy Nguyên
100
45 s
×2
Kích nổ mọi lớp độc trên quái trong màn hình: gây ngay phần sát thương độc còn lại nhân 2, rồi lây 1 lớp độc sang quái trong 60 px
Ma Tu: bạo phát và biến hình
Ô
Kỹ năng
Linh Lực
Hồi chiêu
Hệ số
Hiệu ứng
Thường
Ma Quyền
0
0,25 s mỗi đòn
1,1 / 1,1 / 1,5
Chuỗi 3 đấm tầm 22 px, đòn thứ 3 hất tung
1
Huyết Sát Trảm
10
2 s
2,0
Lướt chém 60 px, hồi Khí Huyết bằng 20% sát thương gây ra
2
Ma Khí Bộc Phát
25
8 s
1,8
Chỉ trên mặt đất. Đập đất tạo sóng xung kích bán kính 70 px, hất tung quái
3
Ma Hóa (Pháp Tướng Thiên Địa)
30 để bật
20 s tính từ lúc tắt
không
Bật hoặc tắt. Khi bật: Công Kích ×2, Bạo Kích +20 điểm phần trăm, sát thương bạo ×2,5, thân to 1,5 lần, mọc cánh ma khí đỏ đen. Tốn 6% Linh Lực tối đa mỗi giây, tự tắt khi Linh Lực dưới 5%. Không Tụ Linh được khi đang Ma Hóa
4
Ma Ảnh Truy Hồn
30
10 s
2,5
Dịch chuyển ra sau lưng quái gần nhất trong 150 px và chém
5
Tự Bạo Nguyên Anh
toàn bộ
120 s
xem bên phải
Hỏi xác nhận trước khi dùng. Tụ lực 2 s (phát sáng, không bị ngắt) rồi nổ bán kính 200 px. Sát thương = (Khí Huyết hiện tại + Linh Lực hiện tại) × 3, nhân thêm 1,5 với Boss, bỏ qua Hộ Thể. Sau đó người chơi chết, không bị phạt Linh Thạch
Nâng cấp kỹ năng (tab Kỹ Năng)
- Mỗi kỹ năng có cấp 1 đến 7; cấp tối đa bị giới hạn theo cảnh giới (bảng A3).
- Giá lên từ cấp L lên L+1 = 500 × 3^(L−1) Ngộ Tính.
- Mỗi cấp: hệ số sát thương và hồi máu +15%, hồi chiêu −3%, thời gian hiệu ứng +5%.
Hiệu ứng trạng thái (dùng chung cho người chơi và quái)
- Choáng: không hành động được, sao vàng xoay trên đầu. Hết choáng thì miễn choáng 3 s (Boss 10 s).
- Độc: mất máu mỗi giây, thân ánh tím, hiện số tím.
- Đẩy lùi và hất tung: đặt vận tốc tức thời; Boss và quái nặng (Thạch Khôi) miễn nhiễm.
- Bất tử: khi lướt và 2 s sau khi hồi sinh; nhân vật nhấp nháy.
- Mỗi hiệu ứng trên người chơi có icon nhỏ dưới thanh máu ở HUD.
Chết và hồi sinh
- Khí Huyết về 0: chuyển sang DEAD, nhân vật ngã xuống, màn hình xám dần, hiện hộp thoại “Ngươi đã trọng thương!” với 2 lựa chọn:
- Về Động Phủ: hồi sinh đầy Khí Huyết và Linh Lực tại Động Phủ. Trước Giai đoạn 4 thì hồi sinh tại điểm S của bản đồ đầu tiên.
- Hồi sinh tại chỗ: tốn Linh Thạch bằng 50 × số thứ tự cảnh giới; không đủ thì nút mờ đi.
- Phạt: mất 10% Linh Thạch đang mang (trừ khi chết vì Tự Bạo Nguyên Anh). Không mất Tu Vi, không mất đồ.
- Sau khi hồi sinh: bất tử 2 s.

### A6. Bản đồ, quái vật và Boss
Bản đồ (cao 17 tile, tức 1 màn hình, trừ khi ghi khác)
Bản đồ
Rộng (tile)
Cảnh giới đề nghị
Đặc điểm
Nối với
Động Phủ
30
mọi cảnh giới
Hang đá treo đèn lồng; Vườn Linh Thảo, Rương Trữ Vật, bồ đoàn; không có quái
Thanh Vân Thôn
Thanh Vân Thôn
60
mọi cảnh giới
Nhà mái cong, cây đào; 4 NPC; không có quái
Động Phủ, Rừng Yêu Thú
Rừng Yêu Thú
120
Phàm Nhân – Luyện Khí
Rừng xanh, vài bục thấp
Thôn, Vạn Kiếm Sơn
Vạn Kiếm Sơn
150, cao 34 tile (2 màn hình, camera cuộn dọc)
Trúc Cơ – Kim Đan
Núi xám xanh, kiếm khổng lồ cắm trên đỉnh, nhiều tầng bục mây
Rừng, Huyết Ma Cốc
Huyết Ma Cốc
150
Nguyên Anh trở lên
Trời đỏ, hố dung nham, xương thú; đấu trường Boss ở cuối bản đồ
Vạn Kiếm Sơn
- Cổng dịch chuyển (Trận Pháp) ở hai đầu bản đồ, hình vòng tròn phát sáng xoay. Đứng vào và bấm E (mobile: nút Tương Tác): màn hình mờ trắng 0,3 s, sang bản đồ kế, xuất hiện cạnh cổng tương ứng.
- Lần đầu vào một bản đồ, tên bản đồ hiện chữ lớn giữa màn hình 2 s.
- Hậu cảnh 3 lớp parallax (tốc độ 0,2 / 0,5 / 0,8) vẽ procedural theo chủ đề từng bản đồ.
Quái vật
Bản đồ
Quái
Khí Huyết
Công Kích
Hộ Thể
Tu Vi khi giết
Linh Thạch
Hành vi
Rừng
Thỏ Yêu
60
8
0
20
2–5
Nhảy lò cò, chỉ đánh lại khi bị đánh
Rừng
Lang Yêu
140
15
3
45
4–8
Chủ động, lao tới cắn
Rừng
Hồ Ly Tinh
220
20
4
70
6–12
Giữ khoảng cách 100 px, bắn hỏa cầu chậm
Rừng, tinh anh
Hắc Lang Vương
2.500
40
10
1.000
80–120
To gấp đôi, lao tới, tru gọi 2 Lang Yêu; 5 phút xuất hiện lại
Vạn Kiếm Sơn
Kiếm Hồn
1.800
120
30
900
30–50
Bay lơ lửng, phóng kiếm thẳng
Vạn Kiếm Sơn
Thạch Khôi
4.000
150
90
1.600
40–70
Chậm, Hộ Thể cao, miễn đẩy lùi, đấm đất
Vạn Kiếm Sơn
Phong Ưng
1.400
140
20
1.000
30–50
Bay, lượn vòng rồi bổ nhào
Vạn Kiếm Sơn, tinh anh
Kiếm Linh Trưởng Lão
30.000
300
80
15.000
500–800
Gọi 5 kiếm bay đuổi theo người chơi; 8 phút xuất hiện lại
Huyết Ma Cốc
Huyết Ma Binh
15.000
700
200
8.000
150–250
Cầm giáo, đâm 2 nhát liên tiếp
Huyết Ma Cốc
Cốt Long
22.000
850
260
11.000
200–300
Bay thấp, phun lửa hình nón
Huyết Ma Cốc, tinh anh
Ma Tướng
200.000
1.500
400
120.000
2.000–3.000
Dưới 50% máu thì tăng tốc 30%; 10 phút xuất hiện lại
Mục tiêu cân bằng (ưu tiên hơn số trong bảng): người chơi đúng cảnh giới đề nghị, cộng điểm bình thường, hạ quái thường trong 4–8 đòn đánh thường; mỗi đòn quái thường lấy 3–6% Khí Huyết người chơi; tinh anh mất 20–40 giây; Boss mất 2–4 phút. Nếu số trong bảng lệch mục tiêu này thì chỉnh trong CONFIG và ghi lại đã chỉnh gì.
AI quái (máy trạng thái)
- PATROL: đi qua lại quanh điểm sinh trong phạm vi 60 px, dừng ngẫu nhiên 1–2 s.
- CHASE: quái chủ động đuổi khi người chơi hoặc Đạo Đồng vào trong 100 px; quái bị động chỉ đuổi sau khi bị đánh. Quái mặt đất biết nhảy lên bục khi mục tiêu ở cao hơn; quái bay thì bay thẳng tới.
- WINDUP rồi ATTACK: trước mỗi đòn có báo hiệu 0,4 s (nhấp nháy đỏ, tư thế lấy đà) để người chơi kịp né. Nghỉ 1–1,5 s giữa các đòn.
- HURT: chớp trắng 0,1 s, bị đẩy lùi nhẹ, bị ngắt đòn đang lấy đà (trừ Boss).
- LEASH: rời điểm sinh quá 250 px thì quay về, hồi đầy máu, không nhận sát thương trên đường về.
- DEAD: mờ dần 0,4 s, nổ hạt theo màu quái, rơi đồ. Hồi sinh sau 8 s tại điểm sinh.
- Mỗi bản đồ tối đa 12 quái thường cùng lúc. Thanh máu nhỏ và tên quái hiện trên đầu khi bị đánh, ẩn sau 3 s.
Rơi đồ
- Linh Thạch rơi thành đồng tiền nảy 2 lần, tự bay về người chơi khi trong 40 px, tự nhặt khi chạm.
- Vật phẩm rơi thành túi nhỏ phát sáng theo màu phẩm chất, tự nhặt khi chạm. Hành trang đầy thì báo “Hành trang đầy” và để đồ lại trên đất. Đồ trên đất biến mất sau 60 s, nhấp nháy 5 s cuối.
- Tỷ lệ rơi cơ bản: Linh Thảo 25% (Rừng Yêu Thú); trang bị 6% với quái thường, 60% với tinh anh; Luyện Khí Thạch 10%; Linh Thạch Khảm 2% (từ Vạn Kiếm Sơn trở đi).
- Thông báo nhặt đồ hiện ở góc trái dưới, mỗi dòng 2 s, tối đa 4 dòng.
Boss Thượng Cổ Yêu Vương (Huyết Ma Cốc, đề nghị Hóa Thần Kỳ)
- Xuất hiện mỗi 15 phút thời gian thực tại đấu trường cuối Huyết Ma Cốc. Lịch tính bằng Date.now() và lưu trong save. Trước 60 s hiện thông báo toàn game “Thượng Cổ Yêu Vương sắp xuất thế!”. Ở Huyết Ma Cốc, HUD hiện đếm ngược.
- Hình dạng: yêu thú khổng lồ 64×64 px, sừng đỏ, mắt vàng, đuôi ba nhánh, hào quang đen đỏ.
- Chỉ số: Khí Huyết 1.500.000, Công Kích 2.500, Hộ Thể 600. Thanh máu lớn kèm tên ở đỉnh màn hình.
- Giai đoạn 1 (100–60% máu): vồ móng vùng 60 px trước mặt; lao húc ngang cả đấu trường, báo hiệu bằng vệt đỏ dưới đất 0,8 s.
- Giai đoạn 2 (60–30%): gọi 4 Huyết Ma Binh; mưa hỏa cầu, chỗ sắp rơi có vòng đỏ cảnh báo trước 1 s.
- Giai đoạn 3 (dưới 30%): cuồng nộ, Công Kích +50%; bay lên rồi giáng xuống chỗ người chơi (bóng đổ báo hiệu 1 s), sóng chấn động lan sang hai bên (nhảy để né).
- Miễn đẩy lùi; bị choáng tối đa 1 s rồi miễn choáng 10 s. Mỗi lần chuyển giai đoạn: gầm lên, rung màn hình 0,5 s.
- Phần thưởng: 1.500.000 Tu Vi, 20.000 Linh Thạch, chắc chắn 1 Thất Tinh Linh Châu (ưu tiên viên còn thiếu), 1 trang bị phẩm Tiên.

### A7. Vật phẩm, hành trang, NPC và Thợ Rèn
Phẩm chất (màu tên và viền ô)
Phẩm
Màu
Hệ số chỉ số gốc
Tỷ lệ khi rơi
Phàm
trắng
×1,0
60%
Linh
xanh lá
×1,3
28%
Bảo
xanh dương
×1,7
10%
Tiên
tím
×2,3
2%
Thần
cam, viền lấp lánh
×3,2
chỉ từ Thần Long
Quái tinh anh rơi đồ cao hơn một bậc phẩm.
Trang bị 5 ô
Ô
Tên
Dòng chính
Dòng phụ ngẫu nhiên
Vũ khí
Phi Kiếm
Công Kích
Bạo Kích hoặc xuyên giáp
Áo
Đạo Bào
Khí Huyết, Hộ Thể
Hồi Khí Huyết mỗi giây
Găng
Hộ Uyển
Công Kích, Bạo Kích
Tốc độ đánh +%
Giày
Vân Hài
Hộ Thể
Tốc độ chạy +% (tối đa +20%) hoặc giảm tiêu hao bay
Bùa / Nhẫn
Pháp Bảo
Linh Lực
Hồi Linh Lực mỗi giây hoặc hút máu
- Phẩm Phàm và Linh có 1 dòng phụ; từ phẩm Bảo có 2 dòng phụ.
- Chỉ số gốc theo bậc bản đồ: Rừng ×1, Vạn Kiếm Sơn ×8, Huyết Ma Cốc ×40, dao động ngẫu nhiên ±20%. Ví dụ Phi Kiếm phẩm Phàm ở Rừng: Công Kích 6.
- Trang bị có yêu cầu cảnh giới; chưa đủ thì không mặc được và dòng yêu cầu hiện màu đỏ.
- Đổi trang bị thì hình nhân vật đổi theo: màu Phi Kiếm sau lưng và viền áo theo phẩm chất.
- Dữ liệu một món: {uid, baseId, slot, rarity, reqRealm, stats, plus, sockets, maxSockets}. Mỗi món có uid duy nhất để không bị nhân bản khi lưu.
Hành trang
- 40 ô (lưới 8×5); Rương Trữ Vật 60 ô. Vật phẩm tiêu hao chồng tối đa 99.
- Chạm hoặc click vào ô thì hiện bảng chi tiết: tên màu theo phẩm, chỉ số, cấp cường hóa, lỗ khảm, so sánh với món đang mặc (xanh là tăng, đỏ là giảm), các nút Trang bị / Tháo / Dùng / Bán / Vứt.
- Vứt hoặc bán món từ phẩm Bảo trở lên phải xác nhận. Nút Sắp xếp: theo loại rồi theo phẩm.
Vật phẩm tiêu hao và nguyên liệu
Vật phẩm
Công dụng
Nguồn
Giá mua / bán lại (Linh Thạch)
Hồi Nguyên Đan cấp n
Hồi ngay (15 + 5n)% Khí Huyết và Linh Lực; hồi chiêu chung 5 s
Vườn Linh Thảo, Luyện Đan Thuật
không bán trong tiệm / 5
Đại Hoàn Đan
Hồi 60% Khí Huyết
Lão Đan Sư
300 / 30
Linh Thảo
Nguyên liệu Luyện Đan Thuật
Quái Rừng Yêu Thú, Lão Đan Sư
20 / 2
Luyện Khí Thạch
Nguyên liệu cường hóa
Quái, Thợ Rèn
150 / 15
Bùa Bảo Hộ
Giữ cấp khi cường hóa thất bại
Thợ Rèn
2.000 / 200
Huyết Tinh
Khảm: hút máu 2% sát thương
Quái từ Vạn Kiếm Sơn
không bán trong tiệm / 500
Phá Giáp Tinh
Khảm: xuyên giáp 5%
Quái từ Vạn Kiếm Sơn
không bán trong tiệm / 500
Linh Tuyền Tinh
Khảm: hồi 1% Linh Lực tối đa mỗi giây
Quái từ Vạn Kiếm Sơn
không bán trong tiệm / 500
Bạo Tinh
Khảm: Bạo Kích +2%
Quái từ Vạn Kiếm Sơn
không bán trong tiệm / 500
Thất Tinh Linh Châu 1–7 sao
Đủ 7 viên thì gọi Thần Long
Boss, tinh anh
không bán, không vứt được
Phím Q (hoặc nút Đan Dược) dùng Hồi Nguyên Đan cấp cao nhất đang có.
NPC tại Thanh Vân Thôn: đứng gần và bấm E. Hộp thoại kiểu NRO: chân dung vẽ procedural, tên NPC, lời thoại hiện từng chữ (chạm để hiện hết), danh sách lựa chọn bên dưới.
- Trưởng Lão Thanh Vân: nhận và trả nhiệm vụ chính tuyến, giao Đạo Đồng.
- Lão Đan Sư: mua bán đan dược và Linh Thảo, thu mua đồ thừa của người chơi.
- Thợ Rèn Âu Dương: Cường Hóa, Đục Lỗ, Khảm, Tháo Ngọc; bán Luyện Khí Thạch và Bùa Bảo Hộ.
- Thủ Vệ Trận Pháp: dịch chuyển nhanh tới bản đồ đã mở, 20 Linh Thạch mỗi lần.
- Bảng Cáo Thị (vật thể): nhiệm vụ hằng ngày.
- Dấu “!” vàng trên đầu NPC có nhiệm vụ mới; dấu “?” vàng khi có nhiệm vụ chờ trả.
Thợ Rèn: Cường Hóa từ +1 đến +12
- Mỗi cấp cộng 8% chỉ số gốc của món (cấp +12 là +96%). Từ +7 món đồ có vệt sáng, +10 có hạt lấp lánh, +12 có hào quang khi mặc trên người.
- Chi phí để lên cấp k: Luyện Khí Thạch = làm tròn lên (k ÷ 2) + 1; Linh Thạch = 100 × k² × bậc phẩm (Phàm = 1, Linh = 2, Bảo = 3, Tiên = 4, Thần = 5).
Lên cấp
Tỷ lệ thành công
Khi thất bại
+1
100%
giữ cấp
+2
95%
giữ cấp
+3
90%
giữ cấp
+4
80%
giữ cấp
+5
70%
giữ cấp
+6
60%
giữ cấp
+7
50%
tụt 1 cấp (Bùa Bảo Hộ giữ cấp)
+8
40%
tụt 1 cấp (Bùa Bảo Hộ giữ cấp)
+9
30%
tụt 1 cấp (Bùa Bảo Hộ giữ cấp)
+10
20%
tụt 1 cấp (Bùa Bảo Hộ giữ cấp)
+11
12%
tụt 1 cấp (Bùa Bảo Hộ giữ cấp)
+12
7%
tụt 1 cấp (Bùa Bảo Hộ giữ cấp)
- Không bao giờ phá hủy món đồ. Bùa Bảo Hộ chỉ bị tiêu khi người chơi tích chọn “Dùng Bùa Bảo Hộ”.
- Giao diện: ô đặt đồ, chỉ số trước và sau, tỷ lệ, chi phí, ô tích Bùa Bảo Hộ, nút “Cường Hóa”. Hiệu ứng: búa đập 3 lần tóe lửa; thành công lóe vàng kèm chữ “THÀNH CÔNG +7”; thất bại khói xám kèm chữ “THẤT BẠI”.
- Lưu game ngay sau mỗi lần cường hóa, để tải lại trang không đổi được kết quả.
Đục lỗ và khảm
- Mỗi món tối đa 3 lỗ. Đục lỗ thứ 1, 2, 3 tốn lần lượt 500 / 2.000 / 8.000 Linh Thạch × bậc phẩm, luôn thành công.
- Khảm: chọn Linh Thạch Khảm đặt vào lỗ trống. Tháo ra tốn 200 Linh Thạch, viên khảm trả về hành trang.
- Hiệu ứng khảm cộng dồn và hiện trong bảng chỉ số. Giới hạn: hút máu tối đa 15%, xuyên giáp tối đa 40%.

### A8. Đạo Đồng, Động Phủ và Thất Tinh Linh Châu
Đạo Đồng (≈ Đệ Tử NRO)
- Nhận từ Trưởng Lão sau nhiệm vụ “Hạ Hắc Lang Vương”. Đạo Đồng thuộc ngẫu nhiên 1 trong 3 đạo thống, có tên ngẫu nhiên (Tiểu Phong, Tiểu Vân, Tiểu Hỏa...) và đổi tên được.
- Ngoại hình: cùng kiểu vẽ với người chơi nhưng nhỏ hơn (12×18 px), mặc áo theo đạo thống của mình.
- Chỉ số riêng, khởi đầu bằng 50% chỉ số gốc của người chơi. Tự nhận Tu Vi và Ngộ Tính từ sát thương nó gây ra; tự cộng Ngộ Tính theo tỷ lệ 30% Khí Huyết, 20% Linh Lực, 35% Công Kích, 15% Hộ Thể. Tự đột phá khi đủ Tu Vi, không cần độ kiếp.
- Dùng đánh thường và kỹ năng ô 1, ô 2 của đạo thống mình (ô 2 mở khi Đạo Đồng đạt Luyện Khí).
- 4 chế độ, đổi trong tab Đạo Đồng hoặc nút nhanh trên HUD:
- Đi Theo: bám sau lưng chủ 30 px, bay khi chủ bay.
- Tấn Công: tìm quái gần nhất trong 200 px quanh chủ, bay tới đánh.
- Bảo Vệ: chỉ đánh quái đang đánh chủ.
- Ở Nhà: ở lại Động Phủ, không đi theo.
- Cách chủ quá 300 px hoặc chủ sang bản đồ khác: dịch chuyển tức thời tới cạnh chủ kèm vòng sáng.
- Tự nhặt Linh Thạch và vật phẩm trong 80 px quanh nó, đưa vào hành trang của chủ.
- Khí Huyết về 0 thì biến mất, 30 s sau xuất hiện lại cạnh chủ.
- Hợp Thể (phím F hoặc nút), mở khi Đạo Đồng đạt Trúc Cơ: Đạo Đồng hóa ánh sáng bay vào người chủ trong 1 s. Trong 60 s, chủ nhận thêm 50% Khí Huyết, Linh Lực, Công Kích, Hộ Thể của Đạo Đồng, thân có viền vàng và hào quang trộn màu hai bên. Hồi chiêu 5 phút.
Động Phủ
- Bản đồ nhà riêng, nơi hồi sinh mặc định. Có bồ đoàn: ngồi lên (E) thì Tụ Linh nhanh gấp đôi.
- Rương Trữ Vật 60 ô: bấm E mở giao diện 2 cột (hành trang và rương), chạm một món để chuyển qua lại.
Vườn Linh Thảo (≈ Cây Đậu Thần)
Cấp vườn
Quả tối đa
Thời gian ra 1 quả
Quả là Hồi Nguyên Đan
Giá nâng lên cấp này (Linh Thạch)
Thời gian nâng cấp
1
5
60 s
cấp 1, hồi 20%
có sẵn
có sẵn
2
6
90 s
cấp 2, hồi 25%
1.000
2 phút
3
7
120 s
cấp 3, hồi 30%
3.000
4 phút
4
8
150 s
cấp 4, hồi 35%
9.000
6 phút
5
9
180 s
cấp 5, hồi 40%
27.000
8 phút
6
10
210 s
cấp 6, hồi 45%
81.000
10 phút
7
12
240 s
cấp 7, hồi 50%
243.000
12 phút
- Cây vẽ procedural: thân cong, tán lá, quả phát sáng hiện đúng số quả đang có. Cấp càng cao cây càng to, lá đổi màu.
- Tính theo thời gian thực kể cả khi tắt game: lưu mốc lastTick; khi tải game, cộng số quả theo thời gian đã trôi, không vượt tối đa.
- Bấm E cạnh cây mở menu: Hái Quả (toàn bộ vào hành trang), Nâng Cấp (hiện giá và thời gian), Xem Thông Tin.
- Trong lúc nâng cấp, cây không ra quả và hiện đồng hồ đếm ngược; có nút “Hoàn thành ngay” tốn 10 Linh Thạch mỗi giây còn lại.
Thất Tinh Linh Châu (≈ Ngọc Rồng)
- 7 viên từ 1 sao đến 7 sao, vẽ thành quả cầu cam có đúng số ngôi sao đỏ. Mỗi loại chỉ giữ được 1 viên; nhặt viên trùng thì tự đổi thành 2.000 Linh Thạch.
- Nguồn: quái tinh anh 10% rơi 1 viên 4–7 sao còn thiếu; Boss chắc chắn rơi 1 viên còn thiếu bất kỳ.
- Tab Hành Trang có dải 7 ô Linh Châu riêng, viên chưa có thì để mờ.
Triệu hồi Thiên Đạo Thần Long
- Đủ 7 viên thì hiện nút “Triệu Hồi Thần Long” trong tab Hành Trang; chỉ dùng được ở bản đồ không có quái.
- Cảnh triệu hồi khoảng 6 s (lần đầu không bỏ qua được): trời tối sầm, mây đen cuộn, sấm chớp; 7 viên bay lên xếp vòng tròn và phát sáng; Thần Long vàng khổng lồ trồi lên, thân uốn lượn vẽ bằng chuỗi đốt theo đường sin, mắt đỏ, râu bay.
- Hộp thoại “Ta là Thiên Đạo Thần Long. Ngươi được một điều ước.” với 3 lựa chọn:
- Vĩnh viễn tăng 10% Khí Huyết, Linh Lực, Công Kích, Hộ Thể (cộng dồn tối đa 5 lần).
- Nhận 1 Pháp Bảo phẩm Thần, chỉ số theo cảnh giới hiện tại.
- Đột phá ngay lên cảnh giới kế tiếp, bỏ qua mốc Tu Vi và độ kiếp (mờ đi nếu đã là Đại Thừa).
- Sau khi ước: Thần Long bay lên trời, 7 viên tỏa ra 7 hướng và biến mất khỏi hành trang, trời sáng lại. Lưu game ngay.

### A9. Nhiệm vụ, giao diện, lưu game, đồ họa và âm thanh
Nhiệm vụ chính tuyến (nhận và trả ở Trưởng Lão)
#
Nhiệm vụ
Phần thưởng
1
Hạ 5 Thỏ Yêu
200 Linh Thạch, 500 Tu Vi
2
Mang 5 Linh Thảo cho Lão Đan Sư
3 Hồi Nguyên Đan cấp 1
3
Cường hóa một trang bị bất kỳ lên +2
3 Luyện Khí Thạch
4
Đột phá Luyện Khí Kỳ
Phi Kiếm phẩm Linh
5
Hạ 10 Lang Yêu và 5 Hồ Ly Tinh
1.000 Linh Thạch, 1 Bùa Bảo Hộ
6
Hạ Hắc Lang Vương
Đạo Đồng
7
Tới Vạn Kiếm Sơn, hạ 15 Kiếm Hồn
5.000 Linh Thạch, Đạo Bào phẩm Bảo
8
Đột phá Kim Đan Kỳ
3 Linh Thạch Khảm ngẫu nhiên
9
Tới Huyết Ma Cốc, hạ 1 Ma Tướng
50.000 Linh Thạch, Pháp Bảo phẩm Tiên
10
Hạ Thượng Cổ Yêu Vương
Danh hiệu “Trảm Yêu” hiện dưới tên
11
Gom đủ 7 Linh Châu và triệu hồi Thần Long
Danh hiệu “Thiên Mệnh Chi Tử”
- Khung theo dõi nhiệm vụ nhỏ ở bên phải HUD, ghi mục tiêu và tiến độ (3/5). Khi mục tiêu ở bản đồ khác, hiện mũi tên nhỏ ở mép màn hình chỉ hướng cổng cần đi.
- Hoàn thành: âm thanh, chữ “Hoàn thành nhiệm vụ!”, dấu “?” hiện trên đầu Trưởng Lão.
- Nhiệm vụ hằng ngày ở Bảng Cáo Thị: 3 nhiệm vụ ngẫu nhiên dạng “Hạ X quái Y” theo cảnh giới hiện tại, thưởng Linh Thạch và Luyện Khí Thạch, làm mới khi sang ngày mới theo giờ máy.
HUD
- Góc trái trên: khung chân dung 32×32 vẽ procedural, viền màu cảnh giới. Thanh Khí Huyết (đỏ) và Linh Lực (xanh dương) có số “1.234/2.000”; khi tụt có lớp trắng chạy trễ phía sau. Dòng Cảnh Giới (chữ màu theo cảnh giới), thanh vàng mảnh thể hiện Tu Vi tới mốc kế, số Linh Thạch kèm icon. Ngay dưới: thanh máu mini của Đạo Đồng và các icon hiệu ứng.
- Góc phải trên: tên bản đồ, dải bản đồ thu nhỏ (chấm người chơi, cổng, Boss), nút Menu, đếm ngược Boss khi ở Huyết Ma Cốc.
- Dưới cùng (chỉ trên PC): thanh 5 kỹ năng có số phím, vòng quét hồi chiêu, viền đỏ khi thiếu Linh Lực.
- Thông báo ngắn hiện giữa phía trên màn hình; thông báo nhặt đồ ở góc trái dưới.
Menu (Tab/M hoặc nút Menu; game tạm dừng khi mở; trên mobile chiếm toàn màn hình, hàng tab cuộn ngang được)
- Hành Trang: hình nhân vật với 5 ô trang bị, lưới 40 ô, dải 7 Linh Châu, bảng chi tiết món đồ.
- Chỉ Số: chỉ số cuối cùng (kèm phần đến từ trang bị, Thần Long, khảm), Ngộ Tính hiện có, nút cộng 1 / 10 / 100.
- Kỹ Năng: 5 kỹ năng với icon procedural, mô tả, cấp, giá nâng; ô chưa mở ghi cảnh giới cần đạt.
- Đạo Đồng: chỉ số, cảnh giới, chế độ, nút Hợp Thể, đổi tên.
- Nhiệm Vụ: chính tuyến hiện tại, hằng ngày, đã hoàn thành.
- Bản Đồ: danh sách bản đồ đã mở, dịch chuyển nhanh 20 Linh Thạch (không dùng được khi có quái đang đuổi).
- Hệ Thống: Lưu ngay, Xuất mã lưu, Nhập mã lưu, Xóa dữ liệu, bật tắt âm thanh, hiện FPS.
Màn hình bắt đầu và tạo nhân vật
- Màn hình tiêu đề: tên game chữ lớn ánh kim, nền núi và mây trôi, nút “Tiếp Tục” (chỉ khi có save) và “Tạo Mới”.
- Tạo nhân vật: nhập tên (tối đa 12 ký tự, có dấu); chọn 1 trong 3 đạo thống với hình xem trước đang chạy và đánh, mô tả 2 dòng, hệ số chỉ số; chọn 1 trong 3 màu phụ cho áo.
- Xuất phát ở Thanh Vân Thôn trước mặt Trưởng Lão (trước Giai đoạn 3 thì xuất phát ở Rừng Yêu Thú).
- Lần đầu vào game có hướng dẫn ngắn từng bước (di chuyển, nhảy, đánh, bay, Tụ Linh), hiện đúng phím hoặc nút theo thiết bị.
Lưu game
- Khóa localStorage: tienlong_save. Dữ liệu gồm: version, savedAt, người chơi (tên, đạo thống, màu áo, cảnh giới, Tu Vi, Ngộ Tính, Linh Thạch, số lần đã cộng từng chỉ số, Khí Huyết, Linh Lực, cấp kỹ năng, bản đồ, tọa độ, danh hiệu, số lần ước Thần Long), hành trang, trang bị, rương, Linh Châu, nhiệm vụ, nhiệm vụ hằng ngày, Đạo Đồng, vườn (level, fruits, lastTick, upgradeEndsAt), lịch Boss và tinh anh, cài đặt, trạng thái hướng dẫn.
- Tự lưu mỗi 10 s, khi đổi bản đồ, sau cường hóa, mua bán, ước Thần Long, khi tab bị ẩn (visibilitychange) và trước khi đóng trang. Mỗi lần lưu hiện icon cuộn giấy nhỏ ở góc phải dưới trong 1 s.
- Tải game trong try/catch; kiểm tra từng trường, trường thiếu thì dùng giá trị mặc định. version cũ hơn thì chạy hàm migrate(save). Save hỏng thì chép sang khóa tienlong_save_broken, báo cho người chơi và cho tạo mới.
- Xuất mã lưu: chuỗi base64 của JSON (mã hóa UTF-8 bằng TextEncoder vì tên có dấu) hiện trong ô văn bản để sao chép. Nhập mã lưu: dán chuỗi, kiểm tra hợp lệ rồi tải.
- Xóa dữ liệu: hỏi xác nhận 2 lần (“Toàn bộ tiến trình sẽ mất vĩnh viễn”).
Đồ họa procedural
- Nhân vật 16×24 px ghép từ các bộ phận: đầu, tóc (theo đạo thống), thân áo, hai tay, hai chân, tà áo. Mỗi bộ phận là một hàm vẽ pixel với bảng màu 3 sắc độ (sáng, chính, tối) và viền tối 1 px.
- Hoạt ảnh: IDLE 2 khung (thở), RUN 6 khung (tay chân đánh xen kẽ, tóc nảy), JUMP và FALL mỗi loại 1 khung, FLY 2 khung (nghiêng người, tà áo bay ngược theo sóng sin), CHARGE ngồi xếp bằng, ATTACK 3 khung theo chuỗi đòn, CAST 2 khung (giơ tay, bắt ấn quyết), HURT 1 khung chớp trắng, DEAD 3 khung ngã.
- Vẽ trước mọi khung vào canvas phụ lúc khởi động (bộ nhớ đệm theo khóa loại_trạng thái_khung_màu); lúc chơi chỉ drawImage. Lật hướng bằng scale(-1, 1).
- Hào quang: 2–3 lớp ngọn lửa bao quanh thân, nhấp nháy theo nhiễu, màu theo cảnh giới, vẽ với globalCompositeOperation = "lighter".
- Hiệu ứng kỹ năng: kiếm khí hình lưỡi liềm sáng có vệt đuôi, chưởng lực, rồng độc (đầu + chuỗi đốt), mưa kiếm, sóng xung kích (vòng tròn nở), tia sét độ kiếp (đường gấp khúc phân nhánh ngẫu nhiên).
- Mỗi loài quái có hàm vẽ riêng với 2–4 khung chuyển động. Tile: đất viền cỏ, đá, mây (bục một chiều, viền trắng mềm), gỗ.
- Hàm móc loadCustomSprite(key, url, frameW, frameH, animations): nạp spritesheet PNG; nạp thành công thì thực thể có key đó vẽ bằng spritesheet, nạp lỗi hoặc chưa gọi thì dùng hình procedural. Ghi cách dùng bằng comment ở đầu khu vực GFX.
Âm thanh (WebAudio, không dùng file; chỉ khởi tạo sau lần chạm hoặc bấm phím đầu tiên)
- Hiệu ứng tổng hợp từ oscillator và nhiễu: chém, trúng đòn, bạo kích, nhặt Linh Thạch (tiếng “ting”), đột phá (hợp âm chuông), sét, nổ, mở menu, báo lỗi (thiếu Linh Lực).
- Nhạc nền đơn giản: vòng lặp thang ngũ cung, âm sắc giống sáo, nhịp khác nhau theo bản đồ; âm lượng nhỏ, tắt riêng được.
Chế độ gỡ lỗi: mở khi URL có ?debug=1, hoặc chạm 5 lần liên tiếp vào tên bản đồ trên HUD. Bảng nhỏ gồm: hiện FPS, hiện hitbox, +10.000 Tu Vi, +10.000 Ngộ Tính, +100.000 Linh Thạch, gọi Boss ngay, nhận đủ 7 Linh Châu, dịch chuyển tới bản đồ bất kỳ, bật tắt bất tử.

## PHẦN B — Lệnh từng giai đoạn
Mỗi lần chỉ dán một giai đoạn, ngay sau Phần A. Danh sách nghiệm thu vừa để AI tự rà vừa để bạn tích khi chơi thử.

### Giai đoạn 1 — Nền móng chơi được
Lệnh: Dựa trên Phần A, thực hiện GIAI ĐOẠN 1: tạo file index.html mới, chơi được ngay. Phạm vi:
- Toàn bộ A2 và A4.
- A3: bảng chỉ số, nhận Tu Vi và Ngộ Tính, công thức sát thương, định dạng số lớn. Người chơi ở Phàm Nhân, chưa có cộng điểm và đột phá.
- A5: hệ số đạo thống, đánh thường và kỹ năng ô 1 của cả 3 phái, đẩy lùi, chết và hồi sinh (hồi sinh tại điểm S).
- A6: bản đồ Rừng Yêu Thú với Thỏ Yêu, Lang Yêu, Hồ Ly Tinh; AI quái đầy đủ; rơi Linh Thạch và Linh Thảo. Tạm thời quái rơi Hồi Nguyên Đan cấp 1 tỷ lệ 8% (sẽ bỏ ở Giai đoạn 4).
- A7: cấu trúc hành trang 40 ô và vật phẩm tiêu hao; phím Q.
- A9: HUD (trừ phần Đạo Đồng, nhiệm vụ, Boss); menu chỉ có tab Hành Trang và Hệ Thống; màn hình bắt đầu, tạo nhân vật, hướng dẫn lần đầu; lưu game đầy đủ; đồ họa procedural cho nhân vật 3 phái, quái Rừng, tile, hậu cảnh Rừng; âm thanh cơ bản; chế độ gỡ lỗi.
- Chưa làm: cảnh giới, trang bị, NPC, bản đồ khác, Đạo Đồng, Boss.
Nghiệm thu Giai đoạn 1
- ☐ Mở file, Console (F12) không có lỗi đỏ.
- ☐ Tạo nhân vật với cả 3 đạo thống, ngoại hình khác nhau.
- ☐ Chạy, nhảy, nhảy xuyên bục từ dưới lên, Xuống + Nhảy để tụt bục.
- ☐ Nhảy lần 2 trên không thì bay 8 hướng; Linh Lực giảm khi bay; hết Linh Lực thì rơi.
- ☐ Giữ C để Tụ Linh: có hào quang, đá bay, hồi nhanh; bị đánh thì ngắt.
- ☐ Đánh quái có số sát thương bay lên; bạo kích có số vàng, chữ BẠO, rung màn hình.
- ☐ Quái có báo hiệu trước khi đánh; Thỏ Yêu không đánh trước, Lang Yêu chủ động.
- ☐ Giết quái thì Tu Vi và Ngộ Tính tăng trên HUD; Linh Thạch rơi và tự bay về.
- ☐ Linh Thảo vào Hành Trang; Q dùng Hồi Nguyên Đan.
- ☐ Chết thì hiện bảng hồi sinh và mất 10% Linh Thạch.
- ☐ Tải lại trang: nhân vật, vị trí, Linh Thạch, túi đồ còn nguyên.
- ☐ Điện thoại cầm ngang: joystick và các nút dùng được cùng lúc bằng hai tay.
- ☐ 60 FPS khi có 12 quái và nhiều hiệu ứng (xem FPS trong chế độ gỡ lỗi).

### Giai đoạn 2 — Cảnh giới và đạo thống
Lệnh: Dựa trên Phần A và file index.html hiện tại, thực hiện GIAI ĐOẠN 2. Giữ nguyên mọi hệ thống đã chạy đúng; chỉ thêm hoặc sửa theo phạm vi dưới đây.
- A3 đầy đủ: tab Chỉ Số cộng điểm, 7 cảnh giới, độ kiếp, màu hào quang, mở ô kỹ năng.
- A5 đầy đủ: kỹ năng ô 2 đến ô 5 của cả 3 phái, tab Kỹ Năng nâng cấp, mọi hiệu ứng trạng thái. Luyện Đan Thuật tạo Hồi Nguyên Đan cấp 1 (chưa có vườn).
- A6: thêm tinh anh Hắc Lang Vương vào Rừng Yêu Thú.
Nghiệm thu Giai đoạn 2
- ☐ Cộng điểm 1 / 10 / 100 lần đúng giá, giá tăng dần.
- ☐ Đủ 2.000 Tu Vi thì hiện nút Đột Phá; độ kiếp 3 tia sét; thành công đổi hào quang và mở ô 2; thất bại chờ 60 s.
- ☐ Dùng chế độ gỡ lỗi lên tới Đại Thừa: mỗi cảnh giới đúng màu và đúng ô mở.
- ☐ Đủ 15 kỹ năng chạy đúng mô tả, đúng hồi chiêu và Linh Lực.
- ☐ Thái Dương Kiếm Quyết làm choáng 3 s, có sao vàng trên đầu quái.
- ☐ Độc Long Chưởng cộng dồn 3 lớp, số tím; Vạn Độc Quy Nguyên kích nổ đúng.
- ☐ Ma Hóa: thân to ra, mọc cánh, Linh Lực tụt dần, tự tắt khi cạn.
- ☐ Tự Bạo Nguyên Anh: hỏi xác nhận, nổ lớn, người chơi chết, không mất Linh Thạch.
- ☐ Nâng kỹ năng bị chặn đúng cấp tối đa theo cảnh giới.
- ☐ Hắc Lang Vương xuất hiện, gọi sói, 5 phút sau xuất hiện lại.
- ☐ Tất cả được lưu và tải lại đúng.

### Giai đoạn 3 — Làng, NPC, trang bị và Thợ Rèn
Lệnh: Dựa trên Phần A và file index.html hiện tại, thực hiện GIAI ĐOẠN 3. Giữ nguyên mọi hệ thống đã chạy đúng; chỉ thêm hoặc sửa theo phạm vi dưới đây.
- Bản đồ Thanh Vân Thôn nối với Rừng Yêu Thú qua cổng dịch chuyển; nhân vật mới xuất phát ở Thôn.
- Hệ thống hộp thoại NPC và 4 NPC (chưa đặt Bảng Cáo Thị).
- Toàn bộ A7: phẩm chất, 5 ô trang bị, rơi trang bị, hành trang đầy đủ, cửa hàng, Cường Hóa, Đục Lỗ, Khảm.
- A9: hệ thống nhiệm vụ, nhiệm vụ 1–5, khung theo dõi, mũi tên chỉ đường, tab Nhiệm Vụ, tab Bản Đồ.
- Thêm vào chế độ gỡ lỗi: nhận mỗi loại Linh Thạch Khảm 3 viên, nhận 1 trang bị ngẫu nhiên mỗi phẩm.
Nghiệm thu Giai đoạn 3
- ☐ Đi qua cổng giữa Thôn và Rừng, xuất hiện đúng cạnh cổng bên kia.
- ☐ Nói chuyện được với từng NPC; dấu ! và ? hiện đúng lúc.
- ☐ Làm xong nhiệm vụ 1–5, nhận đúng thưởng; khung theo dõi và mũi tên chỉ đúng hướng.
- ☐ Quái rơi trang bị đúng màu phẩm; mặc vào thì chỉ số và hình nhân vật đổi.
- ☐ Bảng chi tiết so sánh xanh đỏ với món đang mặc.
- ☐ Mua bán ở Lão Đan Sư đúng giá; hành trang đầy thì có báo.
- ☐ Cường hóa tới +12: tỷ lệ hiển thị đúng; từ +7 thất bại thì tụt cấp; Bùa Bảo Hộ giữ được cấp.
- ☐ Tải lại trang ngay sau khi cường hóa vẫn giữ kết quả.
- ☐ Đục 3 lỗ, khảm, tháo ngọc; hiệu ứng khảm hiện trong tab Chỉ Số.
- ☐ Không món đồ nào bị nhân bản sau khi lưu và tải lại.

### Giai đoạn 4 — Động Phủ, Vườn Linh Thảo, Đạo Đồng
Lệnh: Dựa trên Phần A và file index.html hiện tại, thực hiện GIAI ĐOẠN 4. Giữ nguyên mọi hệ thống đã chạy đúng; chỉ thêm hoặc sửa theo phạm vi dưới đây.
- Bản đồ Động Phủ nối với Thanh Vân Thôn; bồ đoàn; Rương Trữ Vật; lựa chọn hồi sinh “Về Động Phủ”.
- Vườn Linh Thảo đủ 7 cấp, tính theo thời gian thực kể cả khi tắt game. Bỏ tỷ lệ rơi Hồi Nguyên Đan tạm thời của Giai đoạn 1; Luyện Đan Thuật giờ tạo đan cùng cấp với vườn.
- Đạo Đồng đầy đủ theo A8, nhiệm vụ 6, tab Đạo Đồng, Hợp Thể, thanh máu mini trên HUD.
Nghiệm thu Giai đoạn 4
- ☐ Vườn ra quả theo thời gian; tắt game 5 phút rồi mở lại thấy số quả tăng đúng.
- ☐ Nâng cấp vườn có đếm ngược; “Hoàn thành ngay” tính đúng giá.
- ☐ Rương chuyển đồ qua lại và lưu đúng.
- ☐ Chết và chọn Về Động Phủ thì hồi sinh ở nhà.
- ☐ Hạ Hắc Lang Vương, trả nhiệm vụ, nhận Đạo Đồng.
- ☐ Đạo Đồng chạy đủ 4 chế độ, tự nhặt đồ, theo chủ khi qua cổng.
- ☐ Đạo Đồng tự tăng Tu Vi và đột phá; chết thì 30 s sau quay lại.
- ☐ Hợp Thể tăng chỉ số chủ trong 60 s, có viền vàng, hồi chiêu 5 phút.

### Giai đoạn 5 — Bản đồ cao cấp, Boss, Linh Châu và Thần Long
Lệnh: Dựa trên Phần A và file index.html hiện tại, thực hiện GIAI ĐOẠN 5. Giữ nguyên mọi hệ thống đã chạy đúng; chỉ thêm hoặc sửa theo phạm vi dưới đây.
- Bản đồ Vạn Kiếm Sơn (cao 2 màn hình, camera cuộn dọc) và Huyết Ma Cốc (dung nham), kèm quái và tinh anh của hai bản đồ; Linh Thạch Khảm bắt đầu rơi.
- Boss Thượng Cổ Yêu Vương đủ 3 giai đoạn, lịch 15 phút, thông báo trước 60 s.
- Thất Tinh Linh Châu, cảnh triệu hồi Thần Long, 3 điều ước.
- Nhiệm vụ 7–11, danh hiệu, Bảng Cáo Thị với nhiệm vụ hằng ngày.
Nghiệm thu Giai đoạn 5
- ☐ Bay lên tầng trên Vạn Kiếm Sơn, camera cuộn dọc mượt.
- ☐ Dung nham trừ máu đúng nhịp.
- ☐ Boss có đếm ngược, thông báo trước 60 s, 3 giai đoạn đều có báo hiệu và né được.
- ☐ Hạ Boss nhận viên Linh Châu còn thiếu; nhặt viên trùng thì đổi thành Linh Thạch.
- ☐ Đủ 7 viên (dùng chế độ gỡ lỗi): cảnh Thần Long chạy trọn vẹn; mỗi điều ước đúng tác dụng; Linh Châu biến mất sau khi ước.
- ☐ Ước tăng chỉ số tối đa 5 lần; ước đột phá bị mờ khi đã Đại Thừa.
- ☐ Nhiệm vụ hằng ngày làm mới khi qua ngày (đổi giờ máy để thử).
- ☐ Tải lại trang giữa lúc chờ Boss, đếm ngược vẫn đúng.

### Giai đoạn 6 — Cân bằng và đánh bóng
Lệnh: Dựa trên Phần A và file index.html hiện tại, thực hiện GIAI ĐOẠN 6. Không thêm tính năng mới; chỉ cân bằng, sửa lỗi và làm mượt.
- Cân bằng: thêm vào chế độ gỡ lỗi hàm mô phỏng tính số đòn hạ quái, thời gian hạ tinh anh và Boss, thời gian lên từng cảnh giới với chỉ số giả định. Chỉnh CONFIG cho khớp “Mục tiêu cân bằng” ở A6, rồi ghi bảng các số đã đổi.
- Cảm giác đánh: dừng hình, rung màn hình, hạt và âm thanh cho mỗi hành động; chuyển cảnh mượt.
- Mobile: kiểm tra bố cục ở 3 kích thước 667×375, 844×390 và 1280×720; không nút nào đè nhau; chừa vùng tai thỏ bằng env(safe-area-inset-*).
- Hiệu năng: đo thời gian update và render mỗi khung trong chế độ gỡ lỗi, tối ưu chỗ chậm nhất.
- Rà lỗi: đọc lại toàn bộ luồng từ tạo nhân vật tới nhiệm vụ 11, liệt kê và sửa mọi lỗi tìm thấy.
Nghiệm thu Giai đoạn 6
- ☐ Lên Luyện Khí mất khoảng 5–10 phút chơi bình thường.
- ☐ Không có lỗi trong Console sau 30 phút chơi.
- ☐ Giữ 60 FPS trên điện thoại khi đánh Boss.
- ☐ Nút cảm ứng không đè nhau ở cả 3 kích thước màn hình.
- 
