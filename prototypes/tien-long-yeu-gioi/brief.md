<!-- PROTOTYPE - NOT FOR PRODUCTION -->
# Tiên Long Truyền Kỳ: nâng cấp đồ họa kỹ năng (Yêu Giới)

Game gốc là file `yeu-gioi.html` của người chơi. File này được chép nguyên vào commit `c5b3a63`, sau đó mới sửa.

## Yêu cầu
- Vẽ lại kỹ năng theo lối thủy mặc, lấy Lưỡng Nghi Kiếm Vực làm chuẩn.
- Thêm 5 kỹ năng cho mỗi tông môn.
- Làm 4 bước, mỗi bước chờ người chơi duyệt.

## Bước 1: vẽ lại 15 kỹ năng cũ (xong, chờ duyệt)
- Section mới `THỦY MẶC: HIỆU ỨNG KỸ NĂNG`, đặt ngay sau Lưỡng Nghi Kiếm Vực.
- **Màu:** Kiếm Tu lam ngọc, Đan Đạo lục, Ma Tu đỏ đen. Mỗi hệ có nền mực tối, màu chính, màu nhạt và ánh trắng.
- **Tranh vẽ sẵn:** 16 tấm mỗi hệ, gồm vết chém, mực loang, chấm mực, đốm sáng, trận đồ, phi kiếm, vệt cọ, mặt trời, lá, đầu rồng độc, đỉnh đan, Mộc Linh, pháp tướng, Nguyên Anh, cột lửa và nền mực.
  - Mỗi khung vẽ sẵn một tấm khi đang chơi.
  - Lúc thi triển chỉ xoay, dời và làm mờ.
- **Lớp vẽ:** `tmVe(0)` vẽ sau địa hình, trước người và quái. `tmVe(1)` vẽ sau người và quái.
  - Trận đồ, vành sáng, kiếm trận và xoáy mực chia nửa trước và nửa sau người.
- **Nhịp chiêu:** chấm mực tụ vào, khai chiêu, đánh, rồi tan thành mực loang.
- **Giữ nguyên:**
  - Tên, sát thương, tầm, hồi chiêu và Linh Lực, tức là `C.skills` và `T.skills`.
  - Lưỡng Nghi Kiếm Vực, map, nhân vật, quái, nhiệm vụ và bản lưu.
  - Mọi dòng bị bỏ khỏi game gốc chỉ là dòng vẽ: `wave`, `emit`, `burst`, cánh ma, kiếm xoay và cây Mộc Linh cũ.
- **Chớp trắng:**
  - Thái Dương Kiếm Quyết không còn chớp trắng.
  - Tự Bạo Nguyên Anh chớp một lần, ngắn hơn (0,12 giây thay vì 0,25).
- **Máy yếu:** khi dưới 45 khung/giây, số hạt mực giảm một nửa và bỏ lớp mực phụ.

## Đã kiểm tra (Playwright)
- Cả 15 chiêu đều chụp được, quay phải và quay trái, không lỗi.
- Đổi map giữa chiêu ở màn ngang và màn dọc: không lỗi, không còn hình của map cũ.
- Lưỡng Nghi Kiếm Vực vẫn chạy hết 10,2 giây.
- Tốc độ trên máy thử không có card đồ họa:
  - Chiêu nặng nhất khoảng 40 khung/giây.
  - Lưỡng Nghi Kiếm Vực có sẵn chỉ 27–37 khung/giây trên cùng máy.
- Ảnh lưu ở `evidence/buoc1-*`.

## Bước tiếp theo (chưa làm)
2. Nút đổi thanh "Hệ phái" / "Tông môn" và 5 chiêu Kiếm Tông.
3. Đan Tông và Trận Tông.
4. Ma Tông và Thú Tông.
