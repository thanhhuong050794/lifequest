# LifeQuest — Hero Wardrobe

**LifeQuest** là game nhập vai (RPG) phong cách dark fantasy dành cho nỗ lực ngoài đời thực: biến việc hằng ngày thành nhiệm vụ, nhận EXP và vàng, lên cấp, mở khóa kỹ năng, phối đồ cho nhân vật, đi chiến dịch cốt truyện và theo dõi thành tựu — lưu đám mây theo từng tài khoản (Firebase Auth \+ Firestore).

Toàn bộ ứng dụng viết bằng **HTML, CSS và JavaScript thuần** (ES modules chạy trực tiếp trên trình duyệt). Không React, không framework, không bundler, không cần `npm install` để chạy giao diện.

<table>
  <tr>
    <td align="center" width="50%"><img src="docs/screenshots/home.png" alt="Trang chủ" width="280" /><br/><sub>Trang chủ</sub></td>
    <td align="center" width="50%"><img src="docs/screenshots/quests.png" alt="Nhiệm vụ" width="280" /><br/><sub>Nhiệm vụ</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><img src="docs/screenshots/character.png" alt="Nhân vật" width="280" /><br/><sub>Nhân vật</sub></td>
    <td align="center" width="50%"><img src="docs/screenshots/progress.png" alt="Tiến trình" width="280" /><br/><sub>Tiến trình</sub></td>
  </tr>
</table>

&nbsp;

## Tính năng

- **Tài khoản** — đăng ký / đăng nhập email, mỗi tài khoản một bản lưu nhân vật  
- **Tạo nhân vật** — 4 lớp: Chiến binh, Pháp sư, Sát thủ, Xạ thủ  
- **Nhiệm vụ** — Hằng ngày, Hằng tuần, Phụ, Cốt truyện chính (chương mở khóa tuần tự) và nhiệm vụ tự tạo; bảng nhiệm vụ phụ  
- **Chiến dịch cốt truyện** — 5 chương đánh theo lượt (Tấn công / Kỹ năng / Bỏ chạy), đóng dấu visa khi qua chương  
- **Cây kỹ năng** — mỗi lớp một cây phân nhánh: bị động / chủ động / thuộc tính / phiêu lưu, tối đa 5 kỹ năng chủ động  
- **Chỉ số & trang bị** — EXP, vàng, cấp, điểm thuộc tính, cửa hàng trang bị, kho đồ, mặc / tháo  
- **Tủ đồ nhân vật (Hero Wardrobe)** — 5 nhân vật: Bác sĩ, Hầu gái, Lọ Lem, Phù thủy tím, Mèo đen; đổi tóc, màu da, kính, mũ, quần áo, màu nền, hiệu ứng (tuyết rơi, hoa anh đào, đom đóm, lá thu), thú cưng (mèo, chó, thỏ), áo đội tuyển yêu thích  
- **Cửa hàng** — trang phục, khung avatar, hình nền, đồ đặc biệt; thanh toán bằng Gold / Ruby; bộ sưu tập Giáng sinh  
- **Chụp ảnh selfie** — chụp cùng nhân vật, chèn meme, chia sẻ ảnh  
- **Thành tựu & chuỗi ngày** — mốc thưởng một lần, lịch hoạt động theo tháng  
- **Đa ngôn ngữ** — Tiếng Việt và Tiếng Anh  
- **Responsive** — thanh tab dưới trên điện thoại (\<768px), sidebar \+ 2 cột trên tablet / desktop

## Chạy dự án

Yêu cầu: **Node.js 20+** (chỉ để chạy server tĩnh và test; giao diện không có dependency).

```powershell
npm run dev
```

&nbsp;

Mở [**http\://127.0.0.1:8093/**](http://127.0.0.1:8093/). Ứng dụng kết nối Firebase theo cấu hình ở `js/data/firebaseConfig.js`.

**Chế độ xem trước offline (không cần Firebase/Internet)** — dữ liệu mẫu lưu trong `sessionStorage`:

```
http://127.0.0.1:8093/?fixture=1&features=1&seed=1&profile=demo#/
```

Có thể dùng bất kỳ server tĩnh nào khác (Live Server của VS Code, `python -m http.server 8093`…), miễn là mở qua `http://` chứ không mở file trực tiếp (`file://`), vì ES modules yêu cầu HTTP.

## Lệnh

| Lệnh | Việc làm |
| :---- | :---- |
| `npm run dev` | Chạy server tĩnh tại cổng 8093 |
| `npm run check` | Chạy toàn bộ test không cần cài gì: luật game, domain, router, i18n, fixture, màn hình |
| `npm run build` | Kiểm tra mọi import tương đối rồi xuất bản tĩnh ra `dist/` |
| `npm run preview` | Phục vụ thư mục `dist/` |
| `npm run firebase:install` | Cài công cụ Firebase (emulator, test) trong `firebase/` |
| `npm run firebase:emulators` | Mở Auth/Firestore Emulator (cần Java 21\) |
| `npm run firebase:test` | Test lưu trữ với Emulator |
| `npm run firebase:deploy-rules` | Deploy `firebase/firestore.rules` lên project `vibecoding-c4196` (cần `npx firebase login` trước) |

Chi tiết Emulator và Security Rules: [`firebase/README.md`](http://firebase/README.md).

## Cấu trúc thư mục

```
LifeQuest-HeroWardrobe/
├── index.html              Điểm vào duy nhất của ứng dụng
├── assets/                 Ảnh, font, icon (backgrounds, fonts, icons, meme, pets, shop, teams, wardrobe)
├── css/                    CSS dùng chung: tokens, base, components, layout, hiệu ứng, Giáng sinh, selfie
├── js/
│   ├── app/                Khởi động, router (hash), shell/sidebar, thông báo, fixture offline
│   ├── character/          Tủ đồ: 5 nhân vật, trang phục, thú cưng, đội tuyển, hiệu ứng, chân dung SVG
│   ├── data/               Kết nối Firebase + repository lưu game
│   ├── domain/             Luật game thuần (catalog, services, schemas) — không đụng DOM/Firebase
│   ├── features/           Màn hình theo tính năng: auth, onboarding, home, quests, campaign,
│   │                       character, rewards, shop, progress, selfie, settings (+ CSS riêng)
│   ├── game/               Runtime: các command ghi bản lưu, bootstrap
│   ├── i18n/               Bản dịch vi / en
│   ├── state/              Store trạng thái (subscribe / getState)
│   └── ui/                 Component DOM dùng chung (Button, Panel, ProgressBar…)
├── firebase/               firestore.rules, cấu hình emulator, test tích hợp Firebase
├── scripts/                serve.mjs, build.mjs, check.mjs
├── tests/                  Test chạy bằng Node (node:test)
└── docs/                   Đặc tả sản phẩm, luật game, kiến trúc, quy tắc phối đồ
```

Tài liệu kỹ thuật: [Kiến trúc](http://docs/ARCHITECTURE.md) · [Domain](http://docs/DOMAIN.md) · [Game runtime](http://docs/GAME_RUNTIME.md) · [Luật game](http://docs/GAME_RULES.md) · [Đặc tả sản phẩm](http://docs/PRODUCT_SPEC.md) · [Quy tắc phối đồ](http://docs/COSMETIC_CUSTOMIZATION_RULES.md)

## Firebase & bảo mật dữ liệu

- Project: **`vibecoding-c4196`** — cấu hình ở `js/data/firebaseConfig.js` (API key web là thông tin công khai, bảo mật nằm ở Rules).  
- Đăng nhập: Firebase Authentication — Email/Password.  
- Dữ liệu: Cloud Firestore, mỗi tài khoản một nhánh `users/{uid}/…`.  
- Rules (`firebase/firestore.rules`): chặn mặc định; chỉ chủ tài khoản đọc/ghi dữ liệu của mình; mọi lần ghi phải tăng `revision` đúng 1 trong cùng một transaction (chống ghi đè giữa nhiều tab); kiểm tra tên trường, kiểu dữ liệu, id tài liệu và `playerId`; biên nhận `operations` / `settlements` chỉ ghi một lần; không cho xóa bản lưu gốc.

## Triển khai

Đây là trang tĩnh: chỉ cần upload `dist/` (sau `npm run build`) hoặc chính thư mục gốc lên bất kỳ hosting tĩnh nào (Vercel, Netlify, Firebase Hosting, GitHub Pages). `vercel.json` đã cấu hình sẵn cho Vercel. Ứng dụng dùng hash router (`#/quests`) nên không cần rewrite.

Trước khi dùng tài khoản thật: bật Email/Password trong Firebase Authentication, tạo Firestore và deploy `firebase/firestore.rules`.

## License

[MIT](http://LICENSE)
