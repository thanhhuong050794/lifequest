# Agent 2 — Firebase, commands, save

Ngày kiểm tra: 04/12/2026. Nhánh: `codex/firebase-save`.

## Phạm vi đã triển khai

- `web/js/data/`: SDK adapter, cấu hình Emulator mặc định trên localhost, lỗi chuẩn hóa,
  repository đọc snapshot có revision và ghi qua transaction.
- `web/js/game/`: bootstrap/Auth lifecycle, toàn bộ command hiện có, planner adapter,
  notice sau commit và trận trong bộ nhớ.
- `web/js/state/`: store snapshot bất biến, subscribe/unsubscribe, dismiss notice.
- `web/firebase/`: Rules theo UID và revision, indexes, cấu hình/công cụ Emulator,
  dependencies có lockfile, kiểm tra Node và Chrome.

API công khai, input/result và snapshot nằm trong [README](./README.md).
Shell không cần Firebase listener riêng hoặc bundler. Notice kỹ năng có payload
`{skillIds}`; notice thưởng giữ union domain hiện có. Mã Auth phù hợp map dịch
của Agent 3. Khi config bị bỏ trống trên localhost, runtime dùng `demo-lifequest`.

## Kết quả kiểm tra

8 ca Node trên Auth/Firestore Emulator đã qua:

1. Đăng ký, tạo đúng một character, tải cùng save/ngôn ngữ ở runtime mới.
2. Hai phiên hoàn thành cùng kỳ: một lần thưởng/notice; hai quest khác nhau không mất thưởng.
3. Hai phiên onboarding đồng thời: chỉ một save hoàn chỉnh.
4. Biên nhận operation chặn áp dụng lại sau thử lại nội bộ khi mất phản hồi commit.
5. Mua lỗi sau khi đã xếp một write trong transaction giữ nguyên vàng/kho/notice;
   mua thành công giữ thưởng thành tựu; lệnh offline trả lỗi có thể thử lại.
6. Rules từ chối tài khoản khác, người chưa đăng nhập và write không tăng revision;
   đổi UID xóa save/trận/notice của phiên cũ.
7. Lệnh tài khoản cũ đang chạy không ghi hoặc công bố vào tài khoản mới.
8. Quest CRUD theo điều kiện hiện có, profile, attributes, skills, equipment và quyết toán trận.

1 ca Chrome headless dùng shell thật cũng đã qua: đăng ký → tạo nhân vật →
completeQuest → đổi ngôn ngữ → reload. Auth tự khôi phục; UID, EXP, vàng, cấp,
lịch sử và ngôn ngữ khớp; notice không phát lại và không có page error.

Không dùng Firebase thật hoặc phát hành. Chi tiết chạy tại
[Firebase README](../../firebase/README.md). Windows runner dọn đúng runtime Java
được tạo trong lượt kiểm tra, khớp đường dẫn jar, thời điểm, cổng và demo project.

## Phụ thuộc và giới hạn bàn giao

- Domain Agent 1: commit `350fe63` (`web/js/domain`, `web/js/lib`, tests).
- Shell Agent 3 dùng cho ca trình duyệt: commit `67d246e`.
- Kiểm tra này đọc trực tiếp hai worktree bằng loader/server dành riêng cho test;
  sau khi ghép ba commit thì bỏ các biến `LIFEQUEST_DOMAIN_ROOT`/`LIFEQUEST_SHELL_ROOT`.
- Các màn hình gameplay Home/Quests/Character/Rewards/Progress/Campaign chưa nằm
  trong gói nền Agent 3; ca trình duyệt gọi API command thật để hoàn thành quest.
  Chưa nghiệm thu tương tác toàn bộ màn hình hoặc ảnh responsive của bản hoàn chỉnh.
- Chưa cấu hình Firebase production, deploy Rules hoặc hosting.
- Save dùng collection `operations/{operationId}` thêm vào dưới UID để lưu biên nhận
  chống áp dụng lại; `settlements/{battleId}` chặn quyết toán trận lặp. Mọi write
  tăng revision. Không có index tổng hợp cần thêm ở mô hình đọc toàn bộ một save.
- Nếu Rules trả `permission_denied` do cạnh tranh revision, repository chỉ thử lại
  sau khi chính chủ đọc được root và chứng minh revision đã đổi; không nới quyền.
