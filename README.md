# Kể Chuyện Trước Khi Ngủ (Chuyện Ru Ngủ Cho Bé)

Ứng dụng kể chuyện trước khi ngủ ấm áp, dịu mắt và chạy hoàn toàn offline cho trẻ từ **2–8 tuổi**.

## Tính năng nổi bật

- **85 câu chuyện ru ngủ chọn lọc cho trẻ mầm non (2–6 tuổi)** thuộc **7 thể loại** (*Cổ tích Việt Nam*, *Nề nếp & Tự lập*, *Cảm xúc & Tình bạn*, *Bầu trời & Giấc mơ*, *Bạn nhỏ thiên nhiên*, *Cổ tích dịu dàng*, *Yêu thương gia đình*), kèm ảnh minh họa AI (FLUX) cho từng trang, giọng đọc **VieNeu-TTS offline** và câu hỏi thì thầm gắn kết ba mẹ – bé.
- **Giọng đọc tiếng Việt & Tự kể hết truyện:** ưu tiên giọng đọc **VieNeu-TTS offline** (MP3 đóng gói sẵn) kèm dự phòng Web Speech API với 3 mức tốc độ (*Chậm dịu*, *Vừa phải*, *Tự nhiên*).
- **Hộp nhạc ru & Âm thanh thư giãn 100% offline (Web Audio API):** Hộp nhạc ru ngủ, Mưa rơi nhẹ, Sóng biển êm.
- **Hẹn giờ tự động tắt (Sleep Timer):** 5 / 10 / 15 / 30 phút, tự động nhỏ dần và tắt nhạc + giọng đọc.
- **Chế độ Đèn Ngủ dịu mắt:** giảm ánh sáng xanh khi đọc truyện trong phòng tối.
- **In truyện cho bố mẹ đọc cùng bé (Ctrl+P hoặc nút 🖨️ In):** in truyện ra giấy khổ A4/A5 để bố mẹ đọc cùng bé trên giấy, không cần nhìn màn hình. Bản in phỏng theo cách in của **Truyện Tranh Cổ Tích**: trang giấy trắng, ảnh minh họa tràn hết chiều ngang trang (mọi ảnh cùng tỉ lệ 16:9), chữ kể in ngay bên dưới bằng font **Andika** dành cho trẻ em, màu nâu đậm, chữ cái đầu lớn màu đỏ (drop cap). Có **4 kiểu in**: **1 tờ A4 ngang — cả truyện tranh** (mặc định: cả truyện gọn trong 1 tờ A4 ngang, lưới tối đa **2 cột × 3 hàng = 6 khung/tờ**, bìa + các tranh + trang cuối, **chữ kể in đè lên tranh**; truyện dài hơn 6 khung tự chia sang tờ A4 tiếp theo), **1 tờ A4 đứng — cả truyện tranh** (lưới **1 cột × 2 hàng = 2 khung/tờ**),, **2 trang A5/tờ** — ghép 2 trang A5 cạnh nhau trên **1 tờ A4 ngang** rồi cắt đôi (2-up) — và **gấp A4 thành sách A5 (booklet)** (in 2 mặt, lật cạnh ngắn, gấp đôi tờ A4). Bản in có trang bìa, đánh số trang `Trang 1/M` và lời chúc ngủ ngon ở cuối. Truyện chữ "mẹ đọc cho bé" (không ảnh, văn bản dài) được tự động chia thành các trang A5 vừa đọc mà không mất chữ.
- **Đồng bộ tiến độ:** lưu danh sách truyện đã nghe & yêu thích vào `localStorage` (`ke-chuyen-truoc-khi-ngu-v1`) để đồng bộ với **Siêu App Bé Học**.

## Chạy thử trên máy tính

```bash
node serve.mjs
# Mở http://127.0.0.1:5181/
```

## Tạo lại ảnh minh họa

```bash
node scripts/generate-story-images-ai.mjs
```

Script dùng DeepSeek để viết prompt tiếng Anh theo từng trang và FLUX-1-schnell qua DeepInfra để tạo ảnh. Ảnh lưu trong `assets/images/`; nếu thiếu ảnh, ứng dụng tự quay về tranh SVG cũ.
