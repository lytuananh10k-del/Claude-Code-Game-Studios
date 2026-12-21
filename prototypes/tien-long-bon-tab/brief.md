<!-- PROTOTYPE - NOT FOR PRODUCTION -->
# Tiên Long Truyền Kỳ: bản bốn tab, 100 map

- **Nguồn:** `index.html` là file người dùng gửi (v1.1.0). Bản gốc nằm ở commit `bc707b2` và tag cục bộ `baseline/tien-long-bon-tab`.
- **Tài liệu thay đổi:** `prompt-100-map.md`. Khối DỮ LIỆU trong đó được chép nguyên vào code, mục `02b`.
- **Cách chạy:** mở `index.html` trong trình duyệt. Chơi được không cần mạng. Thêm `?debug=1` vào đường dẫn để mở tab Gỡ lỗi. Tab này có thêm nút "Nhân vật full cấp".

## Đã làm theo tài liệu

- **Bản đồ:** 100 map, gồm 13 map thường, 56 map quái, 10 map tông môn và 21 tầng phó bản. Các map nối nhau bằng cột trái, phải và cửa. Chạm mép map thì sang map kế. Cửa ở giữa map thì bấm nút tương tác. Cổng ghi tên map đến và cảnh giới đề nghị.
- **Tiểu cảnh giới:** 28 bậc `L`, tính từ Tu Vi. Hệ số chỉ số theo `HE_SO[L]`.
- **Tu Vi:** chỉ nhận khi hạ quái. Người chơi và Đạo Đồng đều nhận đủ. Hơn map từ 8 bậc trở lên thì chỉ nhận 10%.
- **Quái:** 28 loài thường và 28 dạng thành tinh, vẽ theo 9 khuôn thân. Cách đánh theo cột `kieu`. Thành tinh hồi sinh sau 60 giây, giờ hồi sinh lưu theo map.
- **Phó bản:** 7 phó bản, mỗi phó bản 3 tầng. Giới hạn 10 phút và 3 lượt mỗi ngày.
- **Tông môn:** 5 tông môn, mỗi tông có Sơn Môn và Nội Môn.
- **Khu:** 5 khu cho mỗi map quái. Đổi khu phải chờ 10 giây.
- **Bản đồ thế giới:** dịch chuyển nhanh từ bản đồ thế giới.
- **Sửa lỗi mục 9:** sửa đủ các lỗi liệt kê trong mục 9 của tài liệu.

## Kiểm tra

- **Lối ra:** đi hết 198 lối ra theo cả hai chiều.
- **Quái:** mọi quái đứng trên mặt đất. Mọi loài đều ra đòn.
- **Lưu:** lưu và tải lại. Tải lại trang giữa phó bản thì về trấn.
- **Bản lưu cũ:** mở bản lưu của bản gốc. Chỉ số nhân vật full giống hệt bản gốc.
- **Lỗi:** không có lỗi nào trong console.
- **Ảnh chụp:** nằm trong `evidence/`.
