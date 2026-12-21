# PROMPT: HỆ THỐNG 100 MAP VÀ QUÁI THEO CẢNH GIỚI

Bạn là lập trình viên game 2D Canvas kiêm họa sĩ pixel art.
Hãy làm lại hệ thống map và quái trong file HTML đính kèm theo đúng tài liệu này.
Chép nguyên khối DỮ LIỆU ở cuối vào code. Không tự đổi id, tên, chỉ số hay đường nối.
Thiết kế gốc, chủ đề tu tiên. Không dùng map, quái, nhân vật của game/anime có sẵn.

## 1. Tổng quan 100 map

| Loại | Số map | Nội dung |
|---|---|---|
| Map thường | 13 | Động Phủ, 7 trấn, 5 map Thiên Long Thành. An toàn, có NPC |
| Map quái | 56 | 2 map cho mỗi tiểu cảnh giới, mạnh dần theo đường đi |
| Map tông môn | 10 | 5 tông môn, mỗi tông môn có Sơn Môn và Nội Môn |
| Map phó bản | 21 | 7 phó bản, mỗi phó bản 3 tầng |

- Có 7 vùng ứng với 7 đại cảnh giới. Mỗi vùng: 1 trấn → 8 map quái → trấn của vùng sau.
- Giữ id 0–4 của map cũ. Map mới dùng id 5–99.

## 2. Tiểu cảnh giới

- Mỗi đại cảnh giới có 4 bậc: Sơ Kỳ, Trung Kỳ, Hậu Kỳ, Viên Mãn. Tổng cộng 28 bậc, `L` từ 0 đến 27.
- `L = đại cảnh giới × 4 + bậc nhỏ`. Tính bậc nhỏ từ Tu Vi theo `MOC_TU_VI`, không cần lưu riêng.
- Lên bậc nhỏ thì tự động, có hiệu ứng ngắn. Lên đại cảnh giới vẫn phải Đột Phá như cũ. Chưa Đột Phá thì dừng ở Viên Mãn.
- Thay `C.factor` theo đại cảnh giới bằng `HE_SO[L]` để lên bậc nhỏ nào cũng mạnh thêm.
- Hiện đủ tên, ví dụ "Trúc Cơ · Trung Kỳ", ở HUD, bảng Chỉ Số và bản đồ. Áp dụng cho cả Đạo Đồng.
- Tu Vi và Ngộ Tính chỉ nhận khi hạ quái, đúng bằng cột tu vi trong `CHI_SO_QUAI`. Bỏ phần cộng theo sát thương trong `harm()`, vì phần này làm lên cấp quá nhanh so với 100 map. Người chơi và Đạo Đồng đều nhận đủ, dù ai ra đòn cuối.
- Hơn map từ 8 bậc trở lên thì chỉ nhận 10% Tu Vi.

## 3. Quái thường và quái thành tinh

- Mỗi bậc có 1 loài quái thường và 1 dạng thành tinh của chính loài đó. Tổng cộng 28 quái thường và 28 quái thành tinh, xem bảng `QUAI`.
- Map quái thứ nhất của bậc `L` (`tinh = 0`): 8 quái thường bậc `L` và 4 quái thường bậc `L − 1`. Riêng `L = 0` dùng 12 quái bậc 0.
- Map quái thứ hai (`tinh = 1`): 7 quái thường bậc `L`, 3 quái thường bậc `L − 1`, 2 quái thành tinh bậc `L`. Riêng `L = 0` dùng 10 quái thường và 2 thành tinh.
- Rải quái đều theo chiều dài map, cách cổng ít nhất 8 ô. Quái thành tinh đứng ở nửa cuối map.
- Quái thành tinh: thân hình to gấp 1,4 lần, tên màu vàng, có hào quang, hồi sinh sau 60 giây. Lưu giờ hồi sinh theo map để ra vào map không làm quái hiện lại sớm.
- Quái thành tinh rơi đồ tỉ lệ cao hơn: trang bị 35%, Luyện Khí Thạch 50%, ngọc 10% (ngọc chỉ rơi từ `L = 8`).
- Bậc đồ rơi: `L` 0–7 là 0, `L` 8–15 là 1, `L` 16–27 là 2.
- Giữ Hắc Lang Vương (id 3) ở map 2, Kiếm Linh Trưởng Lão (id 7) ở map 3, Ma Tướng (id 10) và Yêu Vương (id 11) ở map 4. Đây là tinh anh và boss mạnh hơn map. Giữ chỉ số cũ, chỉ đổi cột tu vi: id 3 là 250, id 7 là 5.000, id 10 là 120.000, id 11 là 400.000.

### Cách đánh, cột `kieu`

| Kiểu | Hành vi | Làm giống quái cũ |
|---|---|---|
| can | Đánh gần | id 8 |
| lao | Lấy đà rồi lao tới | id 1 |
| ban | Bắn đạn từ xa | id 2 |
| bay | Bay lượn rồi bổ nhào | id 6 |
| nang | Chậm, đập đất diện rộng | id 5 |
| chum | Phun 5 tia | id 9 |

Riêng Thỏ Yêu giữ kiểu nhảy và không chủ động đánh. Đổi các chỗ xét theo id quái (`monsterAttack`, `C.air`, `Monster`) sang xét theo `kieu`.

### Hình vẽ, cột `khuon`

- Vẽ bằng code theo 9 khuôn thân: thu, chim, ran, trung, cay, da, hon, binh, rong. Mỗi loài đổi màu, đầu, đuôi, sừng, vũ khí để nhìn là phân biệt được.
- Dạng thành tinh đứng hai chân, nửa người nửa yêu, mặc y phục, nhưng vẫn giữ đặc điểm của loài.
- Khối to, viền đậm 1px, 3–4 tông màu, cùng phong cách map Thanh Vân Thôn.
- Chỉ vẽ sẵn quái của map hiện tại. Không vẽ sẵn toàn bộ trong `warm()`.

## 4. Đường đi giữa các map

- Dùng cột `trai`, `phai`, `cua` trong `MAPS`. Giá trị −1 là không có lối ra. Bỏ cách tính id − 1 / id + 1.
- Chạm mép có lối ra thì tự sang map, xuất hiện cạnh cổng tương ứng, cách 28px. Khóa chuyển map 0,5 giây để không bị bật ngược lại.
- Cửa nằm giữa map: đứng gần rồi bấm nút tương tác. Trấn có cửa vào phó bản và tông môn.
- Cổng có biển tên map đến và cảnh giới đề nghị.
- Kém map quái quá 2 bậc thì không vào được, báo "Cần đạt …". Map thường và tông môn luôn vào được.
- Mỗi trấn có Thủ Vệ Trận Pháp để dịch chuyển, 20 Linh Thạch, chỉ tới map đã từng đến và không tới phó bản.

## 5. Phó bản

- Vào từ trấn của vùng, cần đạt Trung Kỳ của vùng đó (`L ≥ vùng × 4 + 1`).
- Tầng 1: 10 quái thường. Tầng 2: 8 quái thường và 2 thành tinh. Tầng Cuối: boss trong bảng `BOSS`. Quái mỗi tầng lấy theo cột `L` của map đó.
- Hạ hết quái mới mở cổng sang tầng sau. Giới hạn 10 phút, có đồng hồ đếm ngược.
- Mỗi phó bản 3 lượt mỗi ngày. Thắng boss mới trừ lượt.
- Thưởng boss: 1 trang bị phẩm Bảo trở lên, 5 Luyện Khí Thạch, 1 ngọc (từ vùng 3), Linh Thạch theo bảng.
- Trọng thương, hết giờ, thoát hoặc tải lại trang thì về trấn, không mất Linh Thạch.

## 6. Tông môn

- Đan Tông, Kiếm Tông, Trận Tông, Ma Tông, Thú Tông. Mỗi tông môn có công trình, màu sắc và cờ hiệu riêng.
- Sơn Môn: cổng lớn, đệ tử gác cổng. Nội Môn: đại điện, Chưởng Môn, bồ đoàn Tụ Linh.
- Hiện tại Chưởng Môn chỉ trò chuyện. Chưa làm hệ thống gia nhập tông môn.

## 7. Khu và bản đồ thế giới

- Mỗi map quái có 5 khu, đổi khu trong menu, chờ 10 giây. Giờ hồi sinh của quái thành tinh, tinh anh và boss dùng chung cho cả 5 khu.
- Bản đồ thế giới: màn hình đầu hiện 7 vùng, Thiên Long Thành ở giữa và 5 tông môn ở rìa ngoài. Chạm một vùng để xem các map bên trong.
- Hiện vị trí của tôi, map nhiệm vụ, map chưa mở. Chạm một map để xem cảnh giới, loại quái, nút dịch chuyển.
- Mũi tên nhiệm vụ chỉ lối ra kế tiếp trên đường ngắn nhất theo đường nối.
- `questMap()` trả về map gần nhất có loại quái cần hạ.

## 8. Địa hình và hình nền

- Không viết tay từng map. Viết hàm tạo `rows` theo `rng(id)` để map nào cũng cố định, không đổi giữa các lần vào.
- Map quái dài 90–140 ô. Map thường, tông môn, phó bản dài 45–80 ô. Cao 17 ô. Mỗi vùng có một map quái cao 34 ô.
- Mọi bục phải nhảy tới được (nhảy cao khoảng 3 ô). Mọi quái phải đứng trên mặt đất, trừ quái bay.
- Giữ địa hình map 0–4, chỉ thêm cửa và thay danh sách quái theo bảng.
- Mỗi vùng một bộ cảnh nền riêng theo ghi chú trong `MAPS`. Các map cùng vùng đổi thời gian trong ngày, vật trang trí và công trình chính để không bị giống nhau.
- Nền chỉ giữ trong cache cho map hiện tại và map vừa rời, để điện thoại không hết bộ nhớ.

## 9. Lỗi phải sửa khi thêm map và quái

- `valid()` đang giới hạn map ở 4 và bỏ trường lạ. Mở giới hạn theo số map, khai báo mọi trường mới trong `fresh()`.
- `C.music` thiếu map mới sẽ phát nhạc dồn dập mỗi khung hình. Đặt nhạc theo vùng.
- `skies`, `kinds`, `npcOrder`, `C.mapRealms`, `T.maps` và chữ trong `mapTab()` phải thay bằng dữ liệu mới.
- `kill()` đang tính bậc đồ là `map.id - 2`. Thay bằng bậc đồ theo `L`.
- `callDragon()` đang xét `map.id > 1`. Thay bằng xét loại map.
- NPC có id từ 4 trở lên đang bị coi là đồ vật. Tách loại NPC.
- Cỏ mặt đất đang vẽ theo độ cao cố định. Thay bằng xét ô phía trên có trống không.
- `daily()` đang chọn quái theo id cố định. Chọn 3 loài quanh bậc hiện tại của người chơi.
- `C.bench` và `C.original` chỉ có 12 quái, nên tab Mô phỏng sẽ lỗi. Bổ sung hoặc bỏ tab này.
- Linh Thảo đang chỉ rơi ở map 2. Cho rơi ở mọi map quái của vùng 1 để làm được nhiệm vụ thứ hai.
- Nhiệm vụ đầu đang thưởng 500 Tu Vi, đủ nhảy gần hai bậc. Giảm còn 100, sửa cả chữ trong `T.rewards`.
- Đổi tên hiển thị quái id 2 thành "Hồ Yêu", kể cả trong nhiệm vụ.
- Nếu file có hàm `ascended()`: nhân vật mới đang bắt đầu ở Đại Thừa Kỳ. Cho nhân vật mới bắt đầu từ Phàm Nhân Sơ Kỳ bằng `fresh()`, và chuyển nhân vật full cấp thành một nút trong tab Gỡ lỗi. Giữ khóa lưu hiện tại.

## 10. Giữ nguyên

- Kỹ năng, công thức sát thương, vật lý, trang bị, cường hóa, vườn, Đạo Đồng, 11 nhiệm vụ chính và nút bấm, trừ những chỗ đã nêu ở trên.
- Một file HTML, không ảnh ngoài, không thư viện, chạy mượt trên điện thoại.

## 11. Cách làm

Làm từng bước. Mỗi bước gửi file HTML hoàn chỉnh rồi chờ tôi duyệt.

1. Dữ liệu, đường đi, tiểu cảnh giới, các lỗi ở mục 9, Động Phủ và vùng 1 (trừ phó bản).
2. Thiên Long Thành, vùng 2, vùng 3, Đan Tông, Kiếm Tông.
3. Vùng 4 đến vùng 7, Trận Tông, Ma Tông, Thú Tông.
4. 7 phó bản, khu, bản đồ thế giới.

Mỗi bước phải tự kiểm tra: đi hết mọi lối ra cả hai chiều, quái đứng đúng chỗ, lưu rồi tải lại, mở bản lưu cũ, không có lỗi.
Bước chưa làm tới thì chặn cổng và ghi "Sắp mở".

## DỮ LIỆU

```js
// Tu Vi cần để đạt từng bậc L = 0..27
const MOC_TU_VI = [
  0, 220, 560, 1100, // Phàm Nhân
  2000, 3900, 7100, 12000, // Luyện Khí
  20000, 34000, 57000, 92000, // Trúc Cơ
  150000, 240000, 390000, 620000, // Kim Đan
  1000000, 1500000, 2400000, 3800000, // Nguyên Anh
  6000000, 9000000, 13500000, 20500000, // Hóa Thần
  30000000, 44000000, 66000000, 100000000, // Đại Thừa
];
// Hệ số chỉ số theo bậc L
const HE_SO = [
  1, 1.075, 1.15, 1.225,
  1.3, 1.4, 1.5, 1.6,
  1.7, 1.85, 2, 2.15,
  2.3, 2.525, 2.75, 2.975,
  3.2, 3.525, 3.85, 4.175,
  4.5, 5, 5.5, 6,
  6.5, 7, 7.5, 8,
];
// [L, id quái thường, tên, id thành tinh, tên thành tinh, khuon, kieu]
const QUAI = [
  [0, 0, 'Thỏ Yêu', 12, 'Nguyệt Thỏ Tinh', 'thu', 'can'], // Phàm Nhân Sơ Kỳ
  [1, 1, 'Lang Yêu', 13, 'Thanh Lang Tinh', 'thu', 'lao'], // Phàm Nhân Trung Kỳ
  [2, 2, 'Hồ Yêu', 14, 'Hồ Ly Tinh', 'thu', 'ban'], // Phàm Nhân Hậu Kỳ
  [3, 15, 'Hùng Yêu', 16, 'Hắc Hùng Tinh', 'thu', 'nang'], // Phàm Nhân Viên Mãn
  [4, 17, 'Xà Yêu', 18, 'Thanh Xà Tinh', 'ran', 'ban'], // Luyện Khí Sơ Kỳ
  [5, 19, 'Quy Yêu', 20, 'Huyền Quy Tinh', 'thu', 'nang'], // Luyện Khí Trung Kỳ
  [6, 21, 'Điệp Yêu', 22, 'Hoa Điệp Tinh', 'chim', 'bay'], // Luyện Khí Hậu Kỳ
  [7, 23, 'Ngư Yêu', 24, 'Kim Lý Tinh', 'ran', 'lao'], // Luyện Khí Viên Mãn
  [8, 4, 'Kiếm Hồn', 25, 'Cổ Kiếm Tinh', 'hon', 'ban'], // Trúc Cơ Sơ Kỳ
  [9, 6, 'Phong Ưng', 26, 'Kim Ưng Tinh', 'chim', 'bay'], // Trúc Cơ Trung Kỳ
  [10, 5, 'Thạch Khôi', 27, 'Thạch Nhân Tinh', 'da', 'nang'], // Trúc Cơ Hậu Kỳ
  [11, 28, 'Viên Yêu', 29, 'Bạch Viên Tinh', 'thu', 'lao'], // Trúc Cơ Viên Mãn
  [12, 30, 'Hạt Yêu', 31, 'Kim Hạt Tinh', 'trung', 'can'], // Kim Đan Sơ Kỳ
  [13, 32, 'Sa Trùng', 33, 'Sa Trùng Tinh', 'ran', 'lao'], // Kim Đan Trung Kỳ
  [14, 34, 'Tích Dịch Yêu', 35, 'Hỏa Tích Tinh', 'thu', 'chum'], // Kim Đan Hậu Kỳ
  [15, 36, 'Cổ Thi Binh', 37, 'Thi Vương Tinh', 'binh', 'can'], // Kim Đan Viên Mãn
  [16, 8, 'Huyết Ma Binh', 38, 'Huyết Ma Tinh', 'binh', 'can'], // Nguyên Anh Sơ Kỳ
  [17, 39, 'Bức Yêu', 40, 'Huyết Bức Tinh', 'chim', 'bay'], // Nguyên Anh Trung Kỳ
  [18, 41, 'Viêm Ngưu Yêu', 42, 'Viêm Ngưu Tinh', 'thu', 'lao'], // Nguyên Anh Hậu Kỳ
  [19, 9, 'Cốt Long', 43, 'Cốt Long Tinh', 'rong', 'chum'], // Nguyên Anh Viên Mãn
  [20, 44, 'Tuyết Hổ Yêu', 45, 'Bạch Hổ Tinh', 'thu', 'lao'], // Hóa Thần Sơ Kỳ
  [21, 46, 'Băng Tằm', 47, 'Băng Tằm Tinh', 'trung', 'ban'], // Hóa Thần Trung Kỳ
  [22, 48, 'U Hồn', 49, 'Hàn Nữ Tinh', 'hon', 'ban'], // Hóa Thần Hậu Kỳ
  [23, 50, 'Băng Giao', 51, 'Băng Giao Tinh', 'rong', 'chum'], // Hóa Thần Viên Mãn
  [24, 52, 'Lôi Điểu', 53, 'Lôi Điểu Tinh', 'chim', 'bay'], // Đại Thừa Sơ Kỳ
  [25, 54, 'Thiên Giáp Binh', 55, 'Thiên Giáp Tinh', 'binh', 'nang'], // Đại Thừa Trung Kỳ
  [26, 56, 'Kỳ Lân Yêu', 57, 'Hỏa Kỳ Lân Tinh', 'thu', 'lao'], // Đại Thừa Hậu Kỳ
  [27, 58, 'Vân Long', 59, 'Vân Long Tinh', 'rong', 'chum'], // Đại Thừa Viên Mãn
];
// [vùng, id, tên, khuon]. Boss đứng ở Tầng Cuối.
const BOSS = [
  [0, 60, 'Thụ Yêu Vương', 'cay'],
  [1, 61, 'Hắc Giải Vương', 'trung'],
  [2, 62, 'Vạn Kiếm Ma', 'hon'],
  [3, 63, 'Sa Mạc Cổ Vương', 'binh'],
  [4, 64, 'Huyết Ngục Ma Quân', 'binh'],
  [5, 65, 'Hàn Băng Nữ Vương', 'hon'],
  [6, 66, 'Cửu Thiên Lôi Đế', 'rong'],
];
// id: [máu, công, thủ, tu vi, tiền tối thiểu, tiền tối đa, tầm đánh, tốc độ, hồi sinh (giây)]
// Cùng thứ tự cột với C.mobs. Id 3, 7, 10, 11 xem mục 3.
const CHI_SO_QUAI = {
  0: [60, 8, 0, 9, 2, 5, 35, 40, 8], // Thỏ Yêu
  12: [720, 10, 0, 72, 12, 30, 43, 48, 60], // Nguyệt Thỏ Tinh
  1: [140, 15, 3, 12, 2, 5, 45, 55, 8], // Lang Yêu
  13: [1700, 20, 4, 96, 12, 30, 53, 63, 60], // Thanh Lang Tinh
  2: [190, 29, 4, 18, 3, 6, 130, 38, 8], // Hồ Yêu
  14: [2300, 38, 5, 140, 18, 36, 138, 46, 60], // Hồ Ly Tinh
  15: [230, 37, 5, 28, 4, 8, 45, 28, 8], // Hùng Yêu
  16: [2800, 48, 6, 220, 24, 48, 53, 36, 60], // Hắc Hùng Tinh
  17: [320, 48, 6, 55, 5, 9, 130, 38, 8], // Xà Yêu
  18: [3800, 62, 7, 440, 30, 54, 138, 46, 60], // Thanh Xà Tinh
  19: [500, 70, 7, 86, 6, 11, 45, 28, 8], // Quy Yêu
  20: [6000, 91, 8, 690, 36, 66, 53, 36, 60], // Huyền Quy Tinh
  21: [670, 90, 9, 120, 7, 13, 70, 56, 8], // Điệp Yêu
  22: [8000, 120, 11, 960, 42, 78, 78, 64, 60], // Hoa Điệp Tinh
  23: [860, 120, 12, 190, 9, 16, 45, 55, 8], // Ngư Yêu
  24: [10000, 160, 14, 1500, 54, 96, 53, 63, 60], // Kim Lý Tinh
  4: [1500, 240, 22, 320, 10, 20, 130, 38, 8], // Kiếm Hồn
  25: [18000, 310, 26, 2600, 60, 120, 138, 46, 60], // Cổ Kiếm Tinh
  6: [2000, 300, 29, 490, 13, 24, 70, 56, 8], // Phong Ưng
  26: [24000, 390, 35, 3900, 78, 140, 78, 64, 60], // Kim Ưng Tinh
  5: [2900, 430, 41, 710, 16, 30, 45, 28, 8], // Thạch Khôi
  27: [35000, 560, 49, 5700, 96, 180, 53, 36, 60], // Thạch Nhân Tinh
  28: [3700, 550, 53, 1100, 19, 36, 45, 55, 8], // Viên Yêu
  29: [44000, 720, 64, 8800, 110, 220, 53, 63, 60], // Bạch Viên Tinh
  30: [4800, 690, 68, 1700, 24, 44, 35, 40, 8], // Hạt Yêu
  31: [58000, 900, 82, 14000, 140, 260, 43, 48, 60], // Kim Hạt Tinh
  32: [7400, 1000, 97, 2700, 29, 54, 45, 55, 8], // Sa Trùng
  33: [89000, 1300, 120, 22000, 170, 320, 53, 63, 60], // Sa Trùng Tinh
  34: [9700, 1300, 130, 3900, 36, 66, 95, 44, 8], // Tích Dịch Yêu
  35: [120000, 1700, 160, 31000, 220, 400, 103, 52, 60], // Hỏa Tích Tinh
  36: [13000, 1700, 170, 6200, 45, 81, 35, 40, 8], // Cổ Thi Binh
  37: [160000, 2200, 200, 50000, 270, 490, 43, 48, 60], // Thi Vương Tinh
  8: [19000, 2700, 260, 7900, 55, 100, 35, 40, 8], // Huyết Ma Binh
  38: [230000, 3500, 310, 63000, 330, 600, 43, 48, 60], // Huyết Ma Tinh
  39: [25000, 3400, 330, 14000, 68, 121, 70, 56, 8], // Bức Yêu
  40: [300000, 4400, 400, 110000, 410, 730, 78, 64, 60], // Huyết Bức Tinh
  41: [34000, 4400, 430, 20000, 83, 151, 45, 55, 8], // Viêm Ngưu Yêu
  42: [410000, 5700, 520, 160000, 500, 910, 53, 63, 60], // Viêm Ngưu Tinh
  9: [50000, 6000, 590, 31000, 100, 181, 95, 44, 8], // Cốt Long
  43: [600000, 7800, 710, 250000, 600, 1100, 103, 52, 60], // Cốt Long Tinh
  44: [65000, 7600, 760, 41000, 130, 231, 45, 55, 8], // Tuyết Hổ Yêu
  45: [780000, 9900, 910, 330000, 780, 1400, 53, 63, 60], // Bạch Hổ Tinh
  46: [85000, 9600, 990, 60000, 150, 281, 130, 38, 8], // Băng Tằm
  47: [1000000, 12000, 1200, 480000, 900, 1700, 138, 46, 60], // Băng Tằm Tinh
  48: [110000, 13000, 1300, 90000, 190, 341, 130, 38, 8], // U Hồn
  49: [1300000, 17000, 1600, 720000, 1100, 2000, 138, 46, 60], // Hàn Nữ Tinh
  50: [150000, 16000, 1700, 120000, 230, 421, 95, 44, 8], // Băng Giao
  51: [1800000, 21000, 2000, 960000, 1400, 2500, 103, 52, 60], // Băng Giao Tinh
  52: [200000, 22000, 2200, 170000, 290, 521, 70, 56, 8], // Lôi Điểu
  53: [2400000, 29000, 2600, 1400000, 1700, 3100, 78, 64, 60], // Lôi Điểu Tinh
  54: [260000, 27000, 2900, 260000, 350, 641, 45, 28, 8], // Thiên Giáp Binh
  55: [3100000, 35000, 3500, 2100000, 2100, 3800, 53, 36, 60], // Thiên Giáp Tinh
  56: [330000, 35000, 3700, 390000, 440, 781, 45, 55, 8], // Kỳ Lân Yêu
  57: [4000000, 46000, 4400, 3100000, 2600, 4700, 53, 63, 60], // Hỏa Kỳ Lân Tinh
  58: [460000, 47000, 4900, 560000, 540, 961, 95, 44, 8], // Vân Long
  59: [5500000, 61000, 5900, 4500000, 3200, 5800, 103, 52, 60], // Vân Long Tinh
  60: [11000, 44, 5, 450, 120, 240, 60, 60, 0], // Thụ Yêu Vương
  61: [40000, 140, 12, 3000, 280, 520, 60, 60, 0], // Hắc Giải Vương
  62: [170000, 640, 53, 18000, 640, 1200, 60, 60, 0], // Vạn Kiếm Ma
  63: [580000, 2000, 170, 98000, 1400, 2600, 60, 60, 0], // Sa Mạc Cổ Vương
  64: [2000000, 6600, 560, 500000, 3300, 6000, 60, 60, 0], // Huyết Ngục Ma Quân
  65: [6600000, 20000, 1700, 2200000, 7600, 14000, 60, 60, 0], // Hàn Băng Nữ Vương
  66: [20000000, 52000, 4800, 9800000, 18000, 31000, 60, 60, 0], // Cửu Thiên Lôi Đế
};
// [id, tên, loại, L, vùng, trai, phai, cua, tinh]
// loại: nha, thuong, quai, tongmon, phoban. vùng: 0..6 hoặc 'thanh'
const MAPS = [
  // Nhà
  [0, 'Động Phủ', 'nha', 0, 0, -1, 1, [], 0],
  // Vùng 1 · Phàm Nhân · đồng cỏ, rừng già
  [1, 'Thanh Vân Thôn', 'thuong', 0, 0, 0, 5, [12], 0],
  [5, 'Đồng Linh Thảo', 'quai', 0, 0, 1, 6, [], 0], // Phàm Nhân Sơ Kỳ
  [6, 'Bãi Thỏ Hoang', 'quai', 0, 0, 5, 7, [], 1], // Phàm Nhân Sơ Kỳ
  [7, 'Đồi Gió Xanh', 'quai', 1, 0, 6, 8, [], 0], // Phàm Nhân Trung Kỳ
  [8, 'Khe Sói', 'quai', 1, 0, 7, 9, [], 1], // Phàm Nhân Trung Kỳ
  [9, 'Bìa Rừng Cổ', 'quai', 2, 0, 8, 2, [], 0], // Phàm Nhân Hậu Kỳ
  [2, 'Rừng Yêu Thú', 'quai', 2, 0, 9, 10, [], 1], // Phàm Nhân Hậu Kỳ
  [10, 'Đèo Mật Ong', 'quai', 3, 0, 2, 11, [], 0], // Phàm Nhân Viên Mãn
  [11, 'Hang Gấu Đen', 'quai', 3, 0, 10, 15, [], 1], // Phàm Nhân Viên Mãn
  [12, 'Hang Thử Luyện Tầng 1', 'phoban', 1, 0, -1, 13, [1], 0], // Phàm Nhân Trung Kỳ
  [13, 'Hang Thử Luyện Tầng 2', 'phoban', 2, 0, 12, 14, [], 0], // Phàm Nhân Hậu Kỳ
  [14, 'Hang Thử Luyện Tầng Cuối', 'phoban', 3, 0, 13, -1, [], 0], // Phàm Nhân Viên Mãn
  // Thiên Long Thành
  [15, 'Cổng Thành', 'thuong', 4, 'thanh', 11, 20, [16], 0],
  [16, 'Quảng Trường Thiên Long', 'thuong', 4, 'thanh', 17, 18, [15, 19], 0],
  [17, 'Chợ Linh Bảo', 'thuong', 4, 'thanh', -1, 16, [], 0],
  [18, 'Võ Đài', 'thuong', 4, 'thanh', 16, -1, [], 0],
  [19, 'Tàng Kinh Các', 'thuong', 4, 'thanh', -1, -1, [16], 0],
  // Vùng 2 · Luyện Khí · sông nước, rừng trúc
  [20, 'Linh Khê Trấn', 'thuong', 4, 1, 15, 21, [29, 32], 0],
  [21, 'Rừng Trúc Biếc', 'quai', 4, 1, 20, 22, [], 0], // Luyện Khí Sơ Kỳ
  [22, 'Đầm Rắn Xanh', 'quai', 4, 1, 21, 23, [], 1], // Luyện Khí Sơ Kỳ
  [23, 'Bến Sương Mai', 'quai', 5, 1, 22, 24, [], 0], // Luyện Khí Trung Kỳ
  [24, 'Hồ Rùa Cổ', 'quai', 5, 1, 23, 25, [], 1], // Luyện Khí Trung Kỳ
  [25, 'Thung Lũng Hoa', 'quai', 6, 1, 24, 26, [], 0], // Luyện Khí Hậu Kỳ
  [26, 'Vườn Bướm Mê', 'quai', 6, 1, 25, 27, [], 1], // Luyện Khí Hậu Kỳ
  [27, 'Thác Bạc', 'quai', 7, 1, 26, 28, [], 0], // Luyện Khí Viên Mãn
  [28, 'Vực Cá Chép', 'quai', 7, 1, 27, 34, [], 1], // Luyện Khí Viên Mãn
  [29, 'Thủy Cung Chìm Tầng 1', 'phoban', 5, 1, -1, 30, [20], 0], // Luyện Khí Trung Kỳ
  [30, 'Thủy Cung Chìm Tầng 2', 'phoban', 6, 1, 29, 31, [], 0], // Luyện Khí Hậu Kỳ
  [31, 'Thủy Cung Chìm Tầng Cuối', 'phoban', 7, 1, 30, -1, [], 0], // Luyện Khí Viên Mãn
  [32, 'Đan Tông Sơn Môn', 'tongmon', 4, 1, -1, 33, [20], 0],
  [33, 'Đan Tông Nội Môn', 'tongmon', 4, 1, 32, -1, [], 0],
  // Vùng 3 · Trúc Cơ · núi cao, kiếm khổng lồ, biển mây
  [34, 'Kiếm Môn Trấn', 'thuong', 8, 2, 28, 35, [42, 45], 0],
  [35, 'Sườn Kiếm Gãy', 'quai', 8, 2, 34, 36, [], 0], // Trúc Cơ Sơ Kỳ
  [36, 'Mộ Kiếm', 'quai', 8, 2, 35, 37, [], 1], // Trúc Cơ Sơ Kỳ
  [37, 'Vách Ưng Sào', 'quai', 9, 2, 36, 3, [], 0], // Trúc Cơ Trung Kỳ
  [3, 'Vạn Kiếm Sơn', 'quai', 9, 2, 37, 38, [], 1], // Trúc Cơ Trung Kỳ
  [38, 'Đường Đá Treo', 'quai', 10, 2, 3, 39, [], 0], // Trúc Cơ Hậu Kỳ
  [39, 'Trận Địa Đá', 'quai', 10, 2, 38, 40, [], 1], // Trúc Cơ Hậu Kỳ
  [40, 'Rừng Thông Mây', 'quai', 11, 2, 39, 41, [], 0], // Trúc Cơ Viên Mãn
  [41, 'Đỉnh Vượn Trắng', 'quai', 11, 2, 40, 47, [], 1], // Trúc Cơ Viên Mãn
  [42, 'Tháp Kiếm Cổ Tầng 1', 'phoban', 9, 2, -1, 43, [34], 0], // Trúc Cơ Trung Kỳ
  [43, 'Tháp Kiếm Cổ Tầng 2', 'phoban', 10, 2, 42, 44, [], 0], // Trúc Cơ Hậu Kỳ
  [44, 'Tháp Kiếm Cổ Tầng Cuối', 'phoban', 11, 2, 43, -1, [], 0], // Trúc Cơ Viên Mãn
  [45, 'Kiếm Tông Sơn Môn', 'tongmon', 8, 2, -1, 46, [34], 0],
  [46, 'Kiếm Tông Nội Môn', 'tongmon', 8, 2, 45, -1, [], 0],
  // Vùng 4 · Kim Đan · sa mạc, phế tích
  [47, 'Ốc Đảo Trăng Khuyết', 'thuong', 12, 3, 41, 48, [56, 59], 0],
  [48, 'Cồn Cát Đỏ', 'quai', 12, 3, 47, 49, [], 0], // Kim Đan Sơ Kỳ
  [49, 'Hố Bọ Cạp', 'quai', 12, 3, 48, 50, [], 1], // Kim Đan Sơ Kỳ
  [50, 'Biển Cát Lún', 'quai', 13, 3, 49, 51, [], 0], // Kim Đan Trung Kỳ
  [51, 'Hang Sa Trùng', 'quai', 13, 3, 50, 52, [], 1], // Kim Đan Trung Kỳ
  [52, 'Khe Nắng Cháy', 'quai', 14, 3, 51, 53, [], 0], // Kim Đan Hậu Kỳ
  [53, 'Vách Đá Lửa', 'quai', 14, 3, 52, 54, [], 1], // Kim Đan Hậu Kỳ
  [54, 'Phế Thành Cát', 'quai', 15, 3, 53, 55, [], 0], // Kim Đan Viên Mãn
  [55, 'Lăng Mộ Cổ', 'quai', 15, 3, 54, 61, [], 1], // Kim Đan Viên Mãn
  [56, 'Lăng Vua Cát Tầng 1', 'phoban', 13, 3, -1, 57, [47], 0], // Kim Đan Trung Kỳ
  [57, 'Lăng Vua Cát Tầng 2', 'phoban', 14, 3, 56, 58, [], 0], // Kim Đan Hậu Kỳ
  [58, 'Lăng Vua Cát Tầng Cuối', 'phoban', 15, 3, 57, -1, [], 0], // Kim Đan Viên Mãn
  [59, 'Trận Tông Sơn Môn', 'tongmon', 12, 3, -1, 60, [47], 0],
  [60, 'Trận Tông Nội Môn', 'tongmon', 12, 3, 59, -1, [], 0],
  // Vùng 5 · Nguyên Anh · đất cháy, xương thú, dung nham
  [61, 'Trấn Ma Quan', 'thuong', 16, 4, 55, 62, [69, 72], 0],
  [62, 'Cánh Đồng Xương', 'quai', 16, 4, 61, 63, [], 0], // Nguyên Anh Sơ Kỳ
  [63, 'Doanh Trại Máu', 'quai', 16, 4, 62, 64, [], 1], // Nguyên Anh Sơ Kỳ
  [64, 'Hang Dơi Đỏ', 'quai', 17, 4, 63, 4, [], 0], // Nguyên Anh Trung Kỳ
  [4, 'Huyết Ma Cốc', 'quai', 17, 4, 64, 65, [], 1], // Nguyên Anh Trung Kỳ
  [65, 'Sông Dung Nham', 'quai', 18, 4, 4, 66, [], 0], // Nguyên Anh Hậu Kỳ
  [66, 'Bãi Trâu Lửa', 'quai', 18, 4, 65, 67, [], 1], // Nguyên Anh Hậu Kỳ
  [67, 'Nghĩa Địa Rồng', 'quai', 19, 4, 66, 68, [], 0], // Nguyên Anh Viên Mãn
  [68, 'Vực Cốt Long', 'quai', 19, 4, 67, 74, [], 1], // Nguyên Anh Viên Mãn
  [69, 'Huyết Ngục Tầng 1', 'phoban', 17, 4, -1, 70, [61], 0], // Nguyên Anh Trung Kỳ
  [70, 'Huyết Ngục Tầng 2', 'phoban', 18, 4, 69, 71, [], 0], // Nguyên Anh Hậu Kỳ
  [71, 'Huyết Ngục Tầng Cuối', 'phoban', 19, 4, 70, -1, [], 0], // Nguyên Anh Viên Mãn
  [72, 'Ma Tông Sơn Môn', 'tongmon', 16, 4, -1, 73, [61], 0],
  [73, 'Ma Tông Nội Môn', 'tongmon', 16, 4, 72, -1, [], 0],
  // Vùng 6 · Hóa Thần · tuyết, băng, cực quang
  [74, 'Băng Nguyệt Trấn', 'thuong', 20, 5, 68, 75, [83, 86], 0],
  [75, 'Thảo Nguyên Tuyết', 'quai', 20, 5, 74, 76, [], 0], // Hóa Thần Sơ Kỳ
  [76, 'Đồi Hổ Trắng', 'quai', 20, 5, 75, 77, [], 1], // Hóa Thần Sơ Kỳ
  [77, 'Rừng Tùng Băng', 'quai', 21, 5, 76, 78, [], 0], // Hóa Thần Trung Kỳ
  [78, 'Động Tơ Băng', 'quai', 21, 5, 77, 79, [], 1], // Hóa Thần Trung Kỳ
  [79, 'Hồ Gương Lạnh', 'quai', 22, 5, 78, 80, [], 0], // Hóa Thần Hậu Kỳ
  [80, 'Đền Hàn Phong', 'quai', 22, 5, 79, 81, [], 1], // Hóa Thần Hậu Kỳ
  [81, 'Vách Cực Quang', 'quai', 23, 5, 80, 82, [], 0], // Hóa Thần Viên Mãn
  [82, 'Vực Băng Giao', 'quai', 23, 5, 81, 88, [], 1], // Hóa Thần Viên Mãn
  [83, 'Cung Điện Băng Tầng 1', 'phoban', 21, 5, -1, 84, [74], 0], // Hóa Thần Trung Kỳ
  [84, 'Cung Điện Băng Tầng 2', 'phoban', 22, 5, 83, 85, [], 0], // Hóa Thần Hậu Kỳ
  [85, 'Cung Điện Băng Tầng Cuối', 'phoban', 23, 5, 84, -1, [], 0], // Hóa Thần Viên Mãn
  [86, 'Thú Tông Sơn Môn', 'tongmon', 20, 5, -1, 87, [74], 0],
  [87, 'Thú Tông Nội Môn', 'tongmon', 20, 5, 86, -1, [], 0],
  // Vùng 7 · Đại Thừa · cung điện trên mây, đào tiên
  [88, 'Vân Đỉnh Cung', 'thuong', 24, 6, 82, 89, [97], 0],
  [89, 'Cầu Mây', 'quai', 24, 6, 88, 90, [], 0], // Đại Thừa Sơ Kỳ
  [90, 'Tổ Lôi Điểu', 'quai', 24, 6, 89, 91, [], 1], // Đại Thừa Sơ Kỳ
  [91, 'Bậc Thang Trời', 'quai', 25, 6, 90, 92, [], 0], // Đại Thừa Trung Kỳ
  [92, 'Đài Thiên Binh', 'quai', 25, 6, 91, 93, [], 1], // Đại Thừa Trung Kỳ
  [93, 'Vườn Đào Tiên', 'quai', 26, 6, 92, 94, [], 0], // Đại Thừa Hậu Kỳ
  [94, 'Đồi Kỳ Lân', 'quai', 26, 6, 93, 95, [], 1], // Đại Thừa Hậu Kỳ
  [95, 'Biển Mây Tận Cùng', 'quai', 27, 6, 94, 96, [], 0], // Đại Thừa Viên Mãn
  [96, 'Thiên Môn', 'quai', 27, 6, 95, -1, [], 1], // Đại Thừa Viên Mãn
  [97, 'Cửu Thiên Lôi Đài Tầng 1', 'phoban', 25, 6, -1, 98, [88], 0], // Đại Thừa Trung Kỳ
  [98, 'Cửu Thiên Lôi Đài Tầng 2', 'phoban', 26, 6, 97, 99, [], 0], // Đại Thừa Hậu Kỳ
  [99, 'Cửu Thiên Lôi Đài Tầng Cuối', 'phoban', 27, 6, 98, -1, [], 0], // Đại Thừa Viên Mãn
];
```
