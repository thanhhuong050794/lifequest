# Quy tắc nghiệp vụ: Tùy biến ngoại hình nhân vật

Tài liệu này ghi lại yêu cầu từ đề bài “Đề 05 · Tăng gắn bó với nhân vật qua tùy biến hình ảnh” và định hướng giá trong [`biz.md`](../biz.md). Dùng làm căn cứ phân tích/triển khai tính năng; chưa hàm ý rằng các yêu cầu trong tài liệu đã được lập trình.

## Mục tiêu

Giúp người chơi gắn bó với nhân vật qua việc cá nhân hóa ngoại hình, đồng thời giữ cân bằng chiến đấu. Mỹ phẩm thể hiện bản sắc người chơi; không làm nhân vật mạnh hơn.

## Phạm vi bắt buộc

- Có catalog tối thiểu 3 mỹ phẩm, chẳng hạn khung, danh hiệu, giao diện hoặc trang phục.
- Có luồng mua bằng vàng; nếu thiết kế thêm soft currency thì phải thể hiện rõ luồng và quy tắc của đồng tiền đó.
- Cho xem trước mỹ phẩm và hiển thị mỹ phẩm đã trang bị trên trang Nhân vật. Bản demo cần có ít nhất một bộ trang phục nhân vật.
- Lưu quyền sở hữu vào tài khoản người chơi để trạng thái còn nguyên khi đăng nhập lại.
- Hỗ trợ tiếng Việt và tiếng Anh.
- Người chơi mua một món thì món đó được thêm vào sở hữu; trang Nhân vật cho trang bị món đã sở hữu hoặc đang có quyền dùng theo gói.

## Tiền tệ và định hướng giá

Các mốc dưới đây lấy từ [`biz.md`](../biz.md), không lấy theo giá của bản prototype cửa hàng:

| Loại mỹ phẩm | Đồng tiền | Khung giá định hướng |
| --- | --- | ---: |
| Mỹ phẩm phổ thông | Gold kiếm được trong game | 600–5.000 Gold |
| Mỹ phẩm premium | Ruby | 5–80 Ruby |

- Giá quần áo đã chốt riêng cho bộ sưu tập nhân vật: **Cơ bản: 600 Gold/bộ; Nổi bật: 2.000 Gold/bộ; Bản giới hạn: 5.000 Gold/bộ**. Cả ba nhóm quần áo đều mua bằng Gold; đây là mức cụ thể do chủ dự án chốt trong phạm vi khung giá của `biz.md`.
- Các bộ quần áo cũng có giá Ruby song song: **Cơ bản: 5 Ruby/bộ; Nổi bật: 40 Ruby/bộ; Bản giới hạn: 80 Ruby/bộ**. Đây là hai bảng giá độc lập, không phải tỷ lệ quy đổi.
- Định hướng trong `biz.md`: 1.000 đồng mua 1 Ruby; các gói dự kiến là 19.000 đồng/19 Ruby, 69.000 đồng/69 Ruby và 149.000 đồng/149 Ruby.
- Chỉ cho chọn các gói nạp định sẵn 19.000đ, 69.000đ hoặc 149.000đ; không có ô nhập số tiền tùy ý hay chức năng nạp một giá trị tự chọn.
- Ruby là soft currency trả phí trong mô hình, dùng cho mỹ phẩm premium khác theo khung 5–80 Ruby. Gold và Ruby là hai đồng tiền riêng biệt, không quy đổi qua lại và không có tỷ giá quy đổi.
- Giá cụ thể của các mỹ phẩm premium khác chưa được ấn định trong tài liệu này. Chọn giá trong khung theo độ hiếm, mức độ hoàn thiện và gói bán.
- Đề bài cho phép mô phỏng tiền tệ trả phí bằng cờ/flag và yêu cầu có phân tích giá; không yêu cầu tích hợp thanh toán thật.

## Bảng so sánh quyền lợi các gói

Bảng dưới đây ghi nhận quy tắc nghiệp vụ hiện tại. Quyền lợi khung frame là **quy tắc tạm thời để phân tích**, chưa triển khai tính năng frame.

| **Gói** | **Giá** | **Trang phục** | **Khung frame** | **Ruby** | **Thời hạn** |
|---|---|---|---|---:|---|
| **Miễn phí** | Miễn phí | Trang phục nguyên bản và 2 bộ Cơ bản ban đầu | 2 khung Cơ bản | Chưa chốt | Gói hiện tại mặc định |
| **LifeQuest Plus — 1 tháng** | 49.000đ | Mở toàn bộ trang phục Cơ bản và 3 bộ Nổi bật đầu nhóm | Mở toàn bộ frame Cơ bản và 3 frame Nổi bật | 25 | Trang phục/frame hết hạn sau 1 tháng; Ruby giữ vĩnh viễn |
| **LifeQuest Plus — 6 tháng** | 200.000đ | Mở toàn bộ trang phục Cơ bản, toàn bộ Nổi bật và 3 bộ Bản giới hạn đầu nhóm | Mở toàn bộ frame Cơ bản, Nổi bật và 1 frame Bản giới hạn | 100 | Trang phục/frame hết hạn sau 6 tháng; Ruby giữ vĩnh viễn |
| **Gói Trọn đời** | 399.000đ, mua một lần | Mở vĩnh viễn toàn bộ trang phục Cơ bản, toàn bộ Nổi bật và 3 bộ Bản giới hạn đầu nhóm | Mở toàn bộ frame Cơ bản, toàn bộ frame Nổi bật và 3 frame Bản giới hạn | 200 | Trang phục/frame vĩnh viễn; Ruby giữ vĩnh viễn |
| **Gói Tân thủ** | 19.000đ | Quyền lợi như Plus 1 tháng, gồm toàn bộ trang phục Cơ bản | Quyền lợi như Plus 1 tháng | 25 | Mỗi tài khoản mua một lần; trang phục/frame hết hạn sau 1 tháng; Ruby giữ vĩnh viễn |
| **Thẻ mùa giải** | 49.000đ/8 tuần | Phần thưởng theo chủ đề từng sự kiện/mùa; danh sách chưa chốt | Mở trang phục và khung sự kiện theo mùa | 25 | Trong bản mô phỏng, quyền lợi mùa giải hết hạn 8 tuần sau khi mua; Ruby giữ vĩnh viễn |

- Mua LifeQuest Plus cần chọn chu kỳ **1 tháng** hoặc **6 tháng**. Plus 1 tháng, Plus 6 tháng và Gói Trọn đời hiển thị nhãn **GIẢM 70%** ở góc trên bên phải. Giá tham chiếu mô phỏng bằng giá bán chia cho 30%, làm tròn tới đồng.
- Plus 1 tháng và 6 tháng có thể cùng hiệu lực. Mỗi kỳ hạn ghi nhận riêng thời điểm mua, ngày hết hạn và Ruby tặng kèm. Nếu hai kỳ hạn cùng mở một bộ, người chơi còn dùng được bộ đó khi ít nhất một kỳ hạn vẫn có hiệu lực.
- Gói Tân thủ có cùng quyền lợi một tháng như LifeQuest Plus một tháng. Mỗi tài khoản mua Gói Tân thủ một lần.
- Plus 1 tháng, Plus 6 tháng, Gói Tân thủ và Gói Trọn đời đều mở toàn bộ trang phục Cơ bản cho từng nhân vật. Với gói có thời hạn, quyền dùng trang phục Cơ bản đi theo thời hạn gói; Gói Trọn đời giữ quyền này vĩnh viễn.
- Ruby tặng kèm ở mọi gói không hết hạn khi gói hoặc mùa giải kết thúc.
- Quyền dùng theo kỳ hạn và quyền sở hữu vĩnh viễn được theo dõi riêng. Khi kỳ hạn kết thúc, bộ đã mua riêng hoặc được mở vĩnh viễn vẫn dùng được.
- Danh hiệu luôn có sẵn cho mọi người chơi, không tính là quyền lợi trả phí. Các quyền lợi khác như title/custom UI chưa được gán vào gói cụ thể.
- Thanh toán demo được mô phỏng, không kết nối thanh toán thật.

## Thanh ưu đãi trong Cửa hàng

### Điểm vào và danh sách so sánh

- Thông tin Gold/Ruby và các nút **Nạp Ruby**, **Đăng ký các gói**, **Nhận ưu đãi** nằm chung trong một khung.
- Nút **“Đăng ký các gói”** mở bốn thẻ so sánh: **Miễn phí**, **LifeQuest Plus 1 tháng**, **LifeQuest Plus 6 tháng** và **Gói Trọn đời**. Miễn phí có nhãn **Gói hiện tại** khi tài khoản chưa có Plus hoặc Trọn đời đang hiệu lực.
- Thanh **“Nhận ưu đãi”** mở riêng phần ưu đãi, gồm thẻ Miễn phí để so sánh, Gói Tân thủ và Thẻ mùa giải.
- Ảnh người dùng gửi chỉ tham khảo cách tổ chức thông tin. Không bắt buộc sao chép y nguyên bố cục, màu sắc hay thành phần; giao diện theo nhận diện LifeQuest và co giãn theo màn hình.

### Thông tin trên mỗi thẻ gói

- Mỗi thẻ nêu tên gói, mô tả, quyền lợi, giá và chu kỳ. Mỗi thẻ Plus và Gói Trọn đời có nút **Đăng ký** riêng.
- LifeQuest Plus: 49.000đ/tháng (giá tham chiếu mô phỏng 163.333đ) hoặc 200.000đ/6 tháng (giá tham chiếu mô phỏng 666.667đ).
- Gói Trọn đời: 399.000đ thanh toán một lần, với giá tham chiếu mô phỏng 1.330.000đ.
- Gói Tân thủ và Thẻ mùa giải hiển thị nhãn **GIẢM 90%**, với giá gạch ngang lần lượt là 190.000đ và 490.000đ.
- Dòng giới thiệu 10 suất xuất hiện cùng nhãn **Ưu đãi mô phỏng**. Con số là nội dung trình diễn giao diện.
- Ưu đãi thật cần có thời hạn hoặc số suất đã xác định trước khi công bố.
- Thẻ gói cần trình bày đồng thời quyền lợi trang phục và frame theo bảng so sánh ở trên. Quy tắc frame là tạm thời và chưa triển khai; không thêm title/custom UI vào gói cụ thể khi chưa chốt.

- Ba gói Plus 1 tháng, Plus 6 tháng và Trọn đời đều hiển thị **GIẢM 70%**. Giá gạch ngang được tính bằng giá bán chia cho 30%; giao diện không hiển thị dòng chú thích “giá tham chiếu mô phỏng”.

### Luồng so sánh và đăng ký

1. Người chơi nhấn **Đăng ký** để mở màn so sánh các gói chính hoặc nhấn **Nhận ưu đãi** để xem các ưu đãi riêng.
2. Người chơi so sánh Miễn phí, Plus 1 tháng, Plus 6 tháng và Trọn đời theo mô tả, quyền lợi, giá, chu kỳ và thông tin giảm giá đã được duyệt.
3. Thẻ Miễn phí ghi **Gói hiện tại**. Nhấn **Đăng ký** ở Plus hoặc Gói Trọn đời sẽ mở bước xác nhận tương ứng.
4. Bước xác nhận nhắc lại tên gói, giá, chu kỳ và quyền lợi đã công bố; người chơi có thể quay lại nếu chọn nhầm.
5. Khi xác nhận, chạy thanh toán mô phỏng. Thành công thì hiện **Thanh toán thành công** và cập nhật trạng thái gói trong demo; không biểu thị đã trừ tiền thật.

### Các gói ưu đãi khác

- Gói Tân thủ (19.000đ) và Thẻ mùa giải (49.000đ/8 tuần, xấp xỉ 2 tháng) chỉ xuất hiện khi nhấn **Nhận ưu đãi**. Cùng khu vực này có thẻ **Miễn phí** để so sánh. Hai gói trả phí có nút đăng ký riêng.
- Thẻ mùa giải có thể áp dụng cho nhiều sự kiện/mùa khác nhau, chẳng hạn Giáng sinh, World Cup và các mùa khác. Tên, chủ đề và danh sách phần thưởng thay đổi theo sự kiện; danh sách món, các mốc nhận và cách tính tiến trình chưa chốt.
- Các gói trả phí này cũng đi qua bước xác nhận và thanh toán mô phỏng; không kết nối ngân hàng, ví điện tử hay cổng thanh toán thật, không yêu cầu thông tin thanh toán và không thu tiền thật.

### Nội dung cần chốt trước khi triển khai

- Trang phục thưởng, khung cụ thể và tiến trình của Thẻ mùa giải.
- Cách tự động gia hạn và hủy gói.

## Quy tắc khóa và liên kết Cửa hàng – Nhân vật

### Nguyên tố gắn với nhân vật

Mỗi nhân vật có một nguyên tố cố định. Huy hiệu nguyên tố luôn hiển thị ở góc trên bên phải ảnh nhân vật, không phụ thuộc việc tài khoản có mua gói hay không:

| Nhân vật | Nguyên tố |
|---|---|
| Bác sĩ | Kim |
| Hầu gái | Thổ |
| Lọ Lem | Mộc |
| Phù thủy tím | Hỏa |
| Mèo đen | Thủy |

- Huy hiệu là năm ảnh riêng nền trong suốt, không chứa chữ tên nguyên tố hoặc mũi tên; hiển thị ở góc trên bên phải ảnh nhân vật trong cả phần Nhân vật và Cửa hàng, bất kể tài khoản có mua gói hay không.

- Huy hiệu dùng màu riêng cho từng nguyên tố và chỉ mang tính nhận diện/trang trí; không làm thay đổi chỉ số hay quyền lợi nhân vật.

- Cửa hàng dùng ba mục **Trang phục**, **Khung** và **Hình nền**. Khung và Hình nền để triển khai ở đợt sau.

- Tủ đồ có ba nhóm: **Cơ bản**, **Nổi bật** và **Bản giới hạn**, mỗi nhóm có 5 bộ. Khi bắt đầu, người chơi dùng được bộ quần áo nguyên bản và 2 bộ Cơ bản được chọn sẵn. Ba bộ Cơ bản còn lại, cả 5 bộ Nổi bật và cả 5 bộ Bản giới hạn đều khóa.
- Bộ quần áo nguyên bản và 2 bộ đầu nhóm Cơ bản của mỗi nhân vật được dùng miễn phí. Plus 1 tháng, Plus 6 tháng, Gói Tân thủ và Gói Trọn đời cấp quyền dùng cả 5 bộ Cơ bản của từng nhân vật trong thời hạn tương ứng; với Gói Trọn đời, quyền dùng là vĩnh viễn.
- Ba bộ Cơ bản còn khóa có thể mở bằng 600 Gold hoặc 5 Ruby/bộ.
- Cả 5 bộ Nổi bật được khóa cho tới khi mua; mỗi bộ có thể mở bằng 2.000 Gold hoặc 40 Ruby.
- Cả 5 bộ Bản giới hạn được khóa cho tới khi mua; mỗi bộ có thể mở bằng 5.000 Gold hoặc 80 Ruby.
- Mỗi trang phục trong cửa hàng phải liên kết tới đúng nhân vật và đúng mã bộ trang phục. Thẻ hàng hóa hiển thị hình nhân vật đang mặc chính bộ đồ đó, tên bộ, nhóm/độ hiếm, trạng thái sở hữu và cả hai mức giá Gold/Ruby.
- Người chơi được **xem thử/mặc thử** bộ đồ trên nhân vật trong khu vực xem trước của Cửa hàng trước khi mua. Xem thử chỉ là tạm thời, không thay đổi trang phục đã lưu.
- Trang phục chưa sở hữu hiển thị hai nút mua riêng: **Mua bằng Gold** và **Mua bằng Ruby**, cùng giá tương ứng. Người chơi chọn một trong hai phương thức. Nếu không đủ số dư của một loại tiền, chỉ vô hiệu hóa lựa chọn dùng loại tiền đó khi vẫn còn phương thức kia có thể mua.
- Mua thành công bằng một trong hai loại tiền sẽ ghi nhận quyền sở hữu chung cho bộ đó. Không thể mua lại bộ đã sở hữu bằng loại tiền còn lại; không ghi nhận quyền sở hữu nếu giao dịch thất bại.
- Cửa hàng và Nhân vật dùng chung quyền mở khóa. Trang Nhân vật cho chọn và lưu bộ miễn phí, đã sở hữu hoặc đang được mở theo gói. Bộ chưa mở có thể mặc thử ở cả hai khung xem trước. Nút **Đi đến cửa hàng** dưới khung nhỏ mở đúng bộ đang xem. Chỉ có thể lưu các bộ đang có quyền dùng. Nếu bộ đang mặc hết quyền dùng, Nhân vật và Trang chủ hiển thị bộ nguyên bản.
- Mua không đồng nghĩa với trang bị. Người chơi chọn món ở trang Nhân vật để áp dụng; trạng thái trang bị cũng được lưu theo tài khoản.
- Tách danh mục trang phục khỏi các mỹ phẩm khác như khung, danh hiệu và giao diện để người chơi hiểu món hàng thay đổi phần nào.
- Ruby dùng trong bản demo có thể mô phỏng bằng flag theo phạm vi đề bài; không tích hợp thanh toán thật ở bước này. Cách cấp Ruby demo phải được ghi rõ để người thử nghiệm phân biệt với nạp tiền thật.
- Cửa hàng có nút **Nạp Ruby**. Nút mở khu vực chọn gói, hiển thị số Ruby nhận được và giá tiền rõ ràng. Dùng các gói định hướng trong `biz.md`: 19.000 đồng/19 Ruby, 69.000 đồng/69 Ruby và 149.000 đồng/149 Ruby.
- Dùng ảnh `Ruby.png` có sẵn trong dự án làm biểu tượng cho Ruby; biểu tượng và số dư Ruby cần xuất hiện nhất quán ở ví trong Cửa hàng, giá mua bằng Ruby và giao diện chọn gói nạp.
- Giao diện nạp nằm ngay trong Cửa hàng, có thể mở/đóng thành hộp thoại hoặc khu vực riêng. Trước khi xác nhận gói, hiển thị rõ số Ruby nhận được, số tiền tương ứng và nhãn mô phỏng.
- Trong demo, chọn gói chỉ mô phỏng nạp Ruby bằng flag: cộng số Ruby của gói vào ví demo để người chơi có thể thử mua mỹ phẩm premium. Hiển thị nhãn “Mô phỏng” rõ ràng; không yêu cầu nhập thông tin thanh toán và không tuyên bố đã thu tiền thật.
- Sau khi nạp mô phỏng thành công, số dư Ruby hiển thị trong Cửa hàng được cập nhật; Ruby có thể dùng cho lựa chọn mua bằng Ruby của quần áo và mỹ phẩm premium. Số dư và giao dịch demo cần gắn với tài khoản để người chơi có thể tiếp tục phiên thử sau khi đăng nhập lại.
- Nếu “Bản giới hạn” có thời gian mở bán, Cửa hàng phải ghi rõ thời gian kết thúc và chính sách quay lại. Không tự ẩn một bộ đang được bán mà thiếu thông báo.

## Lối vào sự kiện Giáng sinh trong Cửa hàng

- Đặt lối vào mùa Giáng sinh ở phía trên bên phải trang Cửa hàng và cố định tại đó khi cuộn.
- Dùng ảnh `santa-claus.png`, không thêm nền riêng; chữ đậm, không gạch chân. Giữ sợi dây trắng phía trên nhưng rút ngắn để tránh tạo khoảng trống lớn.
- Khi nhấn nút, chỉ chuyển người chơi tới **một trang mới** dành cho mùa Giáng sinh.
- Trong phạm vi hiện tại, trang mới chỉ là đích điều hướng; chưa có nội dung hay chức năng sự kiện. Không thêm Thẻ mùa giải, nhiệm vụ, phần thưởng, trạng thái hoặc tiến trình vào trang này.
- Kích thước và vị trí phải thích ứng để hình không che nội dung Cửa hàng, nút mua hoặc điều khiển trên màn hình nhỏ.
- Nội dung, thời gian và chức năng sự kiện sẽ được phân tích ở giai đoạn sau.
- Lối vào Santa chỉ dẫn tới trang Giáng sinh; Thẻ mùa giải là sản phẩm riêng và có thể dùng cho nhiều sự kiện/mùa khác nhau như Giáng sinh hoặc World Cup.
## Cân bằng và ngoài phạm vi

- Mỹ phẩm không được thay đổi chỉ số chiến đấu, sức mạnh, chỉ số nhân vật hay kết quả combat.
- Không bán vật phẩm bắt buộc tăng chỉ số để tạo lợi thế chiến đấu; premium chỉ là phân loại thương mại/trang trí.
- Không dùng NFT hoặc blockchain.
- Không thiết kế lại toàn bộ design system chỉ để bổ sung cửa hàng.

## Thành công và kiểm thử nghiệp vụ

- Mục tiêu đo lường trong đề bài: ít nhất 60% người chơi thuộc nhóm thử nghiệm mua thử từ một mỹ phẩm trong phiên demo.
- Kiểm tra xuyên suốt luồng: xem catalog → xem trước → mua bằng đúng tiền tệ → thấy quyền sở hữu → trang bị ở trang Nhân vật → đăng nhập lại vẫn còn trạng thái.
- So sánh dữ liệu nhân vật trước/sau khi mua hoặc trang bị để xác nhận các chỉ số chiến đấu không đổi.
- Trình bày cách đo và kết quả thử nghiệm nhỏ; con số mục tiêu là tiêu chí của đề bài, không phải kết quả đã đạt.

## Điểm cộng không bắt buộc

- Bộ sưu tập mỹ phẩm theo mùa.
- Chia sẻ ảnh nhân vật đã tùy biến ra ngoài ứng dụng.
- Mô phỏng tiền tệ trả phí bằng flag, kèm phân tích giá.



## Thú cưng

- Danh mục thú cưng có ba nhóm: Mèo, Chó và Thỏ; mỗi nhóm gồm năm mẫu lấy từ thư mục ảnh `Pet/` trong dự án.
- Mỗi thú cưng có giá **2.000 Gold hoặc 100 Ruby**. Mua bằng một loại tiền sẽ mở quyền sở hữu cho cả hai giao diện Nhân vật và Cửa hàng.
- Trong Nhân vật, thú cưng chưa sở hữu được hiển thị màu xám với trạng thái **Chưa mở**. Người chơi có thể xem thử thú cưng cạnh nhân vật và đi đến mục Thú cưng trong Cửa hàng để mua.
- Mỗi hồ sơ chỉ trang bị **một thú cưng tại một thời điểm**. Khi lưu hồ sơ, thú cưng đã chọn hiển thị cạnh nhân vật. Chỉ thú cưng đã sở hữu mới được lưu và trang bị.
- Thú cưng là vật phẩm trang trí, không thay đổi chỉ số chiến đấu.


## Áo đội tuyển quốc gia

- Mục Đội tuyển yêu thích là danh mục áo bóng đá theo quốc gia, không chỉ là nhãn đội tuyển. Danh mục gồm 15 đội: Argentina, Bồ Đào Nha, Brazil, Pháp, Anh, Tây Ban Nha, Đức, Ý, Hà Lan, Bỉ, Croatia, Uruguay, Việt Nam, Nhật Bản và Hàn Quốc. Mexico không thuộc danh mục.
- Mỗi mẫu áo có giá **2.000 Gold hoặc 100 Ruby**. Quyền sở hữu được chia sẻ giữa Cửa hàng và Nhân vật.
- Áo chưa sở hữu hiển thị màu xám ở Nhân vật; có thể xem thử và mở Cửa hàng từ mục này. Sau khi mua, người chơi có thể chọn áo để mặc cho nhân vật và lưu hồ sơ.
- Mỗi hồ sơ trang bị một áo đội tuyển tại một thời điểm. Thiết kế áo trong bản mô phỏng dùng màu sắc quốc gia và dấu hiệu nhận diện dạng chữ viết tắt.
