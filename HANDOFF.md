# HANDOFF — Premier League Hub

> ไฟล์ส่งต่องานระหว่าง **Antigravity (Windows)** และ **Google AI Studio (Web)** ผ่าน GitHub (`GoldenFrankies/premier-league-hub`, branch `main`)

## 1. ภาพรวมโปรเจกต์ & Stack
- **Frontend (`public/`):** Static HTML5 / CSS3 / Vanilla JS (Phantom Glass Edition — 0 THB Free Stack, ไม่มีขั้นตอน Build) ดึงข้อมูลสดจาก **ESPN Public API**
  - Deploy ขึ้น **Cloudflare Pages** โปรเจกต์ `premier-league-hub` (โฟลเดอร์ `public/`)
- **Backend Worker (`discord-notifier/`):** Cloudflare Worker 1 ตัว (`worker.js`, `wrangler.toml`) ใช้ 1 Cron Trigger + KV Namespace (`STATE_KV`) แจ้งเตือน Discord 6 ห้อง

## 2. สิ่งที่ทำเสร็จแล้ว (ล่าสุด)
- **เพิ่มการ์ดระดับสูงสุด `#1 🏛️ IMMORTAL ICON • HALL OF FAME` (OVR `110` 4 ใบ) + ระบบเลขรัน Smart Pool `/7` & `1/1` + อนิเมชันประตูวิหาร 8K Walkout + ระบบแอดมินล็อคการ์ด (`public/js/packs.js`, `public/css/packs.css`, `public/packs.html`, `public/images/immortal-icon/*`):**
  - เพิ่มเกรดสูงสุด `immortal` (OVR **110** ทั้ง 4 ใบ, พื้นหลังหินอ่อนขาว Carrara 8K + ทองคำ 24K + เหรียญวงกลมโทนขาว-ดำ Museum Monochrome): **Zinedine Zidane (`110 CAM 🇫🇷`)**, **Ronaldo Nazário R9 (`110 ST 🇧🇷`)**, **Ronaldinho (`110 LW 🇧🇷`)**, **Franz Beckenbauer (`110 CB 🇩🇪`)** รวมสมุดสะสมทั้งหมดเป็น **415 ใบ**
  - **ระบบเลขรัน True Global Limited Run `/7` (Sold Out แท้ 100%) + แจ็กพอตลับ `1/1` (เฉพาะ VIP #01/#02) + โหมดทดสอบ ADMIN แยกอิสระ (`discord-notifier/worker.js`, `public/js/packs.js`):** เก็บเจ้าของเลขรันทั้งเซิร์ฟเวอร์ใน Cloudflare KV (`packs_global_serials`, 0 THB) — เลข `1/7–7/7` ออกแล้วห้ามรหัสอื่นได้เลขซ้ำ ถ้าครบ 7/7 ทั้งระบบใบนั้นจะ Sold Out ทันที (ปัดไปออก Immortal ใบอื่นที่ยังว่าง หรือ `PHANTOM ICON` ถ้า Sold Out ครบ 4 ใบ), เลข `1/1` จำกัดเฉพาะ `VIP #01` & `VIP #02` และออกได้ใบเดียวทั้งระบบ ส่วนบัญชี `ADMIN` (`slot 0`) เปิดเทสต์ได้อิสระทุกใบเก็บไว้ในรหัสตัวเองโดย **ไม่นับและไม่ตัดโควตาจริงของเซิร์ฟเวอร์**
  - **ปุ่ม `⚡ ทั้งหมด (N)` เปิดทีเดียวเฉพาะแต่ละแพ็ค + Walkout ใบที่ดีที่สุด + ปุ่ม `🃏 แสดงใบอื่นๆ` (`public/packs.html`, `public/css/packs.css`, `public/js/packs.js`):** เปิดซองที่มีอยู่ทั้งหมดของแพ็คนั้นได้ในคลิกเดียว คัดใบที่ดีที่สุดมาเล่น Walkout เต็มรูปแบบ พร้อมปุ่มเปิดดูการ์ดทั้งหมดที่เปิดได้เรียงจากดีที่สุดลงมา
  - **อนิเมชัน Walkout เฉพาะ `immortal`:** แทนที่กล่องสั่นด้วยประตูวิหารหินอ่อนขาว-ทอง 8K (`imm-doors.jpg`) สั่นพร้อมลำแสงทองตรงรอยแยกแล้วเลื่อนเปิดแบบ 3D นุ่มนวล (`translateX(±86%) rotateY(±32deg)`) และเมื่อเฉลยเสร็จการ์ดจะ **อยู่นิ่งสนิท 100%** (ไม่ลอยขึ้นลงให้ลายตา)
  - **Admin Force-Pull Card Lock (แผงใต้ตู้สุ่ม `#packs-vault`):** ย้ายจาก Modal บัญชีคลาวด์มาวางต่อจาก 4 แพ็คหลัก (`#admin-vault-lock-bar`, แสดงเฉพาะบัญชี `ADMIN`) เลือกการ์ดได้ 3 ช่องทาง (ปุ่มกรองเกรด + ช่องค้นหาชื่อ/สโมสร/OVR แบบเรียลไทม์ + ปุ่มจิ้มเลือกไว 1 คลิก + Dropdown ครบ 410 ใบ + ปุ่ม `🎯 ล็อคเปิดใบนี้` ในหน้าขยาย) พร้อมตั้งค่า **เปิดถึงครั้งที่เท่าไหร่ถึงจะออก (`triggerAt` 1–99)** และ **จำนวนครั้งที่ล็อคให้ออก (`repeatCount` 1–99 หรือ `∞ ตลอด`)** มีแถบสถานะ + Progress bar เรียลไทม์และแสดงตัวนับในหน้า Walkout อัตโนมัติ (ออกครบแล้วปลดล็อคเอง)
  - อัปเดต `PACK_RATES` ครบทุกซองรวม 100.00% (`immortal`: Daily 0.03%, Silver 0.08%, Platinum 0.35%, Gold 0.8%)
- **ปรับจูนตำแหน่งรูปนักเตะ 9 ใบ + เปลี่ยนรูป `duo-kdb-haaland` + ลดความจ้าแฟลช Walkout (`public/css/packs.css`, `public/js/packs.js`, `public/images/phantom-duo/duo-kdb-haaland.jpg`):**
  - ปรับ framing รายใบไม่ให้มือ/แขน/ถ้วยทับเลข OVR/ธง/ตราซ้ายบนทั้งในกริดและหน้าขยาย: `gm-zlatan`, `gm-bellingham`, `gm-vinicius`, `gm-ronaldo`, `gm-dembele`, `nat-messi`, `wc26-vandijk`, `wc26-mbappe`, `wc26-lautaro`
  - เปลี่ยนรูป `duo-kdb-haaland.jpg` เป็นภาพถ่ายจริงด้านหลังเสื้อแมนซิตี้ `#9 HAALAND × #17 DE BRUYNE`
  - ลดความจ้าแฟลช Walkout (`screenFlash`) เหลือแสงฟุ้งนุ่มนวล `0.24` เฉพาะเกรดท็อป (`immortal`, `icon`, `phantomduo`, `godmode`, `special`) เพื่อไม่ให้แสบตาเวลาเปิดหลายซอง
- **เพิ่มการ์ดคู่หูพิเศษ `⚡ PHANTOM DUO • ROYAL RELIC` 6 ใบ พร้อมดัน `♛ PHANTOM ICON` เป็น OVR `107–109` และแจกโบนัส VIP #01/#02 (`public/js/packs.js`, `public/css/packs.css`, `public/packs.html`, `public/js/guess-player.js`, `public/images/phantom-duo/*`):**
  - เพิ่มเกรดใหม่ `phantomduo` (OVR **104–105**, อันดับ 3 รองจาก `IMMORTAL ICON 110` และ `PHANTOM ICON 107–109`) ดีไซน์ **ROYAL RELIC** (พื้นหลังออบซิเดียนคริสตัล 8K + กรอบทองปัดลาย + ธงชาติคู่ + ตรา `∞` + ฉาก Walkout ทองคำ-คริสตัล + คงสูตร 60fps)
  - ภาพถ่ายจริงครบทั้ง 6 คู่: **Messi × Neymar (`105`)**, **Ronaldo × Marcelo (`105`)**, **De Bruyne × Haaland (`105`)**, **Kroos × Modrić (`105`)**, **Son × Kane (`104`)**, **Salah × Mané (`104`)**
  - อัปเกรด `♛ PHANTOM ICON` 6 ใบเป็น OVR `107–109`, ปรับเรทสุ่มทุกซองรวม 100% (`PHANTOM DUO`: Daily 0.08%, Silver 0.2%, Platinum 0.9%, Gold 2.5%), เพิ่มปุ่มกรอง `⚡ PHANTOM DUO`, ตัดออกจากเกมทายนักเตะเดี่ยว `guess-player.js`, และเพิ่มโบนัสอัตโนมัติผ่าน `STATE_KV` สำหรับ **VIP #01 และ VIP #02** (สะสม `+5 Gold`, `+5 ทุกซอง`, `+6 ทุกซอง`)
- **ปรับจูนความลื่นไหล 60fps หน้าเปิดซอง & สมุดสะสม 405 ใบ โดยคงแสงและสีสวยเหมือนเดิม 100% (`public/css/packs.css`, `public/js/packs.js`):**
  - เพิ่ม `content-visibility: auto` + `contain: layout style` ใน `.collection-grid .hex-card-shell` ข้ามการวาดการ์ดนอกจอ, หยุด CPU repaint ของแอนิเมชันโฮโลแกรม/สุริยุปราคาในกริดตอนยังไม่ชี้เมาส์ (เล่นเต็มที่ตอน hover / Walkout / ดูใบใหญ่), ลดการซ้อน `drop-shadow` ซ้ำซ้อนเฉพาะในกริด, เพิ่ม `will-change: transform` ให้แสง Walkout และ `decoding="async"` ให้รูปการ์ดทุกใบ
- **อัปเกรด `♛ PHANTOM ICON` เป็น OVR `105–107` พร้อมเพิ่มตำนานอมตะอีก 3 คน รวม 6 ใบ (`public/js/packs.js`, `public/packs.html`, `public/images/phantom-icon/*.png`):**
  - เพิ่ม **Johan Cruyff (`106` CAM)**, **Paolo Maldini (`106` CB)** และ **Gianluigi Buffon (`105` GK — จูบถ้วยบอลโลก 2006)** พร้อมอัปเกรด **Pelé (`107`)**, **Maradona (`107`)**, **Henry (`105`)** และปรับสแตด 6 ช่องระดับตำนาน (102–107) รวมสมุดสะสมทั้งหมดเป็น **405 ใบ**
- **เพิ่มการ์ดร่างเทพ `👑 GOD MODE • ECLIPSE` (CARBON ECLIPSE ULTRA) 12 ใบ (`public/js/packs.js`, `public/css/packs.css`, `public/packs.html`, `public/js/guess-player.js`, `public/images/god-mode/*.png`):**
  - เพิ่มเกรดใหม่ `godmode` (OVR **100–102**, อันดับ 2 รองจาก `♛ PHANTOM ICON 103`) ดีไซน์ **CARBON ECLIPSE ULTRA** (ลายคาร์บอนไฟเบอร์ดำด้าน + วงแหวนสุริยุปราคา 2 ชั้น + แสงรัศมีหมุนช้าๆ + ละอองดาว-ทองคำเปลว + กรอบโลหะแกะสลัก 2 ชั้น + Walkout ออร่าสุริยุปราคา) รวมสมุดสะสมทั้งหมดเป็น **402 ใบ**
  - คัดรูปจริงใส่เสื้อ/สูทมุมด้านหลัง-ด้านข้าง-กอดถ้วยครบ 12 คน: Ronaldo 102 (กอดถ้วย UCL ชู 5 นิ้ว), Messi 102 (จูบสตั๊ดชิง UCL '09 ไม่ซ้ำบัลลงดอร์), Dembélé 101 (ถือบัลลงดอร์ 2025), Mbappé 101 (ด้านหลัง #10), Neymar Jr 101 (ด้านหลัง #10 ชี้ฟ้า), De Bruyne 101 (เสื้อดำ-แดงกางแขน), Haaland 101, Zlatan 101, Salah 100, Agüero 100, Bellingham 100 (เหลียวหลัง #10), Vinícius Jr 100
  - อัปเดตเรทสุ่มทุกซองรวม 100% (`GOD MODE`: Daily 0.1%, Silver 0.25%, Platinum 1%, Gold 3.5%), ปุ่มกรอง `👑 GOD MODE` และตัดชื่อซ้ำออกจากเกม `guess-player.js`
- **จัดสมดุลลำดับชั้น OVR, สแตดรายสไตล์ และเรทความแรร์ครบทุกปีการ์ด (`public/js/packs.js`, `public/packs.html`):**
  - เรียงลำดับขั้นชัดเจนไม่ทับซ้อนทั้ง OVR, สแตด 6 ช่อง, เรทสุ่ม และลำดับในสมุดสะสม: `#1 ♛ PHANTOM ICON (103, Gold Pack 2.5%)` > `#2 🌟 NATIONAL PRIME (96–99, 4.5%)` > `#3 🔥 MSN & BBC PRIME (96–98, 5.5%)` > `#4 🏆 26 WC PRIME (94–96, 7.5%)` > `#5 ★ WORLD STAR (93–94, 13%)` > `Gold (90–92)` > `Platinum (84–89)` > `Silver (78–83)` > `Bronze (≤77)`
- **เพิ่มการ์ดตำนานร่างทองทีมชาติ `🌟 NATIONAL PRIME` (ดีที่สุดในร่างทีมชาติ) เสื้อทีมชาติล้วน 8 ใบ (`public/js/packs.js`, `public/css/packs.css`, `public/packs.html`, `public/js/guess-player.js`, `public/images/national-prime/*.png`):**
  - เพิ่มเกรดใหม่ `natprime` (OVR **97–99**) ดีไซน์ **Imperial Sapphire & Molten Gold** พร้อมกรอบโฮโลแกรมเคลื่อนไหวและป้ายปีทีมชาติ: Messi (`ARG '22` 99), Ronaldo (`POR '16` 99), Ronaldo R9 (`BRA '02` 99), Zidane (`FRA '98` 98), Ronaldinho (`BRA '02` 98), Mbappé (`FRA '22` 98), Neymar Jr (`BRA '14` 97), Modrić (`CRO '18` 97) รวมสมุดสะสมทั้งหมดเป็น **390 ใบ**
  - เพิ่มเรทสุ่มในทุกแพ็ค (Daily 0.15%, Silver 0.4%, Platinum 1.5%, Gold 5%), แสง Walkout โทน Imperial Sapphire & Gold, ปุ่มกรอง `🌟 NATIONAL PRIME` ในสมุดสะสม และตัดชื่อซ้ำออกจากเกม `guess-player.js`
- **เพิ่มการ์ดตำนานสามประสาน `🔥 MSN '15 PRIME` & `👑 BBC '17 PRIME` เสื้อเหย้าสโมสรยุคพีค 6 ใบ (`public/js/packs.js`, `public/css/packs.css`, `public/packs.html`, `public/js/guess-player.js`, `public/images/prime-trio/*.png`):**
  - เพิ่มเกรดใหม่ `primetrio` (OVR **97–99**) พร้อม 2 ธีมโฮโลแกรมแอนิเมชันแยกกัน: **MSN '15** (Blaugrana Royal Flame: Messi 99, Suárez 98, Neymar 98 เสื้อเหย้า Barcelona) และ **BBC '17** (Galácticos Imperial Diamond-Gold: Ronaldo 99, Bale 97, Benzema 97 เสื้อเหย้า Real Madrid) รวมสมุดสะสมทั้งหมดเป็น **382 ใบ**
  - เพิ่มเรทสุ่มในทุกแพ็ค (Daily 0.15%, Silver 0.4%, Platinum 1.5%, Gold 5%), แสง Walkout แยกโทน MSN / BBC, ป้ายปีบนการ์ด (`MSN '15`, `BBC '17`, `BBC '16`), ปุ่มกรอง `🔥 MSN & BBC PRIME` และตัดชื่อซ้ำออกจากเกม `guess-player.js`
- **เพิ่มการ์ดปีพิเศษ `🏆 26 WC PRIME` ชุดทีมชาติฟุตบอลโลก 2026 จำนวน 36 ใบ (กองหน้า 12 + กองกลาง 12 + กองหลัง 12) (`public/js/packs.js`, `public/css/packs.css`, `public/packs.html`, `public/js/guess-player.js`, `public/images/wc26/*.png`):**
  - เพิ่มเกรดใหม่ `wc26prime` (`26 WC PRIME`, OVR **95–98**) ใช้รูปตัดพื้นหลัง PNG เสื้อทีมชาติจริงทั้ง 36 ใบเก็บ Local ใน `public/images/wc26/` รวมสมุดสะสมทั้งหมดเป็น **376 ใบ** (ไม่กระทบการ์ดเดิม 340 ใบ และไม่รีเซ็ต `STORAGE_KEY`)
  - เพิ่มเรทสุ่ม `26 WC PRIME` เข้าในแพ็คเดิมทุกแบบ (Daily 0.2%, Silver 0.5%, Platinum 2%, Gold 6%) พร้อมกรอบการ์ดและเอฟเฟกต์ Walkout โทน **มรกต–ทอง (Emerald & Gold)** + ปุ่มกรองเกรด `🏆 26 WC PRIME` และตัวเลือกในสมุดสะสม + ตัดชื่อซ้ำออกจากเกม `guess-player.js` อัตโนมัติ
- **เพิ่มระบบ Smart Clean อัตโนมัติทั้ง 6 ห้อง Discord (`discord-notifier/worker.js`):**
  - เก็บ `messageId` ของข้อความระหว่างแข่งทั้งหมด (ก่อนแข่ง 60 นาที, 11 ตัวจริง, Kick-off, ประตู, VAR ริบประตู, ใบเหลือง/ใบแดง, เปลี่ยนตัว, พักครึ่ง) ลง KV (`cleanMsgs`) แล้วส่งเข้าคิว `{club}:cleanup_queue` ทันทีเมื่อส่งการ์ดจบเกม (Full-Time)
  - หลังจบเกมครบ **24 ชม.** (และไม่มีแมตช์สดกำลังแข่ง) Worker จะทยอยลบข้อความระหว่างแข่งทั้งหมดทิ้งอัตโนมัติ (จำกัด 15 DELETE/รอบ Cron เพื่อไม่ชน limit 50 subrequests) **คงเหลือเฉพาะการ์ด `🏁 จบเกม (FT + MOTM)` 1 ใบต่อแมตช์** ไว้เป็นประวัติทั้ง 6 สโมสร Big Six
- **แก้ Discord Notifier รองรับลบข้อความประตูเดิม + ส่งแจ้งเตือนใหม่เมื่อล้ำหน้า / VAR ริบประตู (`discord-notifier/worker.js`):**
  - ส่งแจ้งเตือนประตูผ่าน `?wait=true` (`sendDiscordEmbedWithId`) แล้วเก็บ `messageId` ไว้ใน KV (`goalMsgs`) ของแมตช์นั้น
  - เมื่อรอบถัดไปตรวจพบว่าประตูเดิมถูกยกเลิก/หายไปจากรายการประตูที่นับจริง → เรียก `DELETE /messages/{messageId}` ลบข้อความ `GOAL!!` เดิมทิ้ง แล้วส่ง Embed สีส้มใหม่ (`🚫 ยกเลิกประตู! (ล้ำหน้า / VAR)`) พร้อมสกอร์ล่าสุดที่ปรับกลับแล้วทันที
  - เพิ่ม `guess` เข้า `sanitizePacksState()` เพื่อให้สถิติและรางวัลเกมทายนักเตะจากเงาซิงค์ขึ้น Cloud KV ครบถ้วน
- **ตรวจสอบรูปนักเตะครบทั้ง 340 การ์ด & ปรับปรุงการโหลดรูป (`public/js/packs.js`, `public/js/guess-player.js`, `public/match.html`, `public/js/match.js`):**
  - ตรวจสอบครบ 202 ไฟล์ Local ของ Big Six และ 161 ไฟล์ FotMob (151 Extra + 10 Icon/World Star) + 5 Special Edition: HTTP 200 และเป็นภาพคนจริงครบ 100%
  - เพิ่ม `referrerpolicy="no-referrer"` กัน CDN บล็อกบนทุกเบราว์เซอร์ และเชื่อมฐานข้อมูลรูป FotMob 151 คนเข้า `public/js/match.js` เพื่อให้หน้า Matchday Center (MOTM) มีรูปคมชัดครบขึ้น
- **เพิ่มเกม "ทายนักเตะจากเงา" (WHO'S THAT CARD?) ในหน้า `public/packs.html` (`public/js/guess-player.js`, `public/js/packs.js`, `public/css/packs.css`):**
  - ใช้ฐานข้อมูลนักเตะฟุตบอลจริงทั้ง 335 คน (ไม่รวม Special Edition) เชื่อมผ่าน `window.PLHubPacks` bridge
  - ช่องพิมพ์ชื่อพร้อม **Autocomplete** (รองรับค้นหาแบบตัด accent/diacritics และปุ่มลูกศรขึ้น-ลง + Enter), โอกาสทาย 5 ครั้ง, และระบบ **ขอคำใบ้ 5 ขั้น** (`1. ลีก` → `2. สัญชาติ` → `3. ตำแหน่ง & OVR` → `4. สโมสร` → `5. คลายเงาเป็นภาพเบลอ`) พร้อมแอนิเมชันเฉลยการ์ดหกเหลี่ยมเต็มใบ
  - **รอบประจำวันรับซองฟรี** (นักเตะประจำวันเหมือนกันทุกคนตามวันที่ไทย): ไม่ใช้คำใบ้รับ **Gold Pack +1**, ใช้ 1–2 คำใบ้รับ **Platinum Pack +1**, ใช้ 3+ คำใบ้รับ **Silver Pack +1** ซิงค์สถานะและ Streak/สถิติสูงสุดผ่าน Cloud KV อัตโนมัติ (Admin รีเซ็ตสิทธิ์ประจำวันได้จากแผงทดสอบ) และเล่นต่อโหมด **Endless Streak** ได้ไม่จำกัด
- **แก้ขอบแถบสลับสโมสรด้านบนโดนตัดเวลา hover (`public/css/club-switcher.css`):** เพิ่ม `height: 100%`, `box-sizing: border-box` และ padding บน-ล่างใน `.pl-global-inner` มีผลทุกหน้า
- **เพิ่มบัญชีผู้ดูแลระบบ (`ADMIN`, Slot 0) พร้อมแผงเครื่องมือทดสอบ (`discord-notifier/worker.js`, `public/packs.html`, `public/css/packs.css`, `public/js/packs.js`):**
  - รองรับฟิลด์ `isAdmin` ใน Cloudflare Worker (`/api/packs/login`, `/api/packs/state`) และเก็บรหัสผ่านแบบ SHA-256 hash ใน `STATE_KV` (ไม่เก็บรหัสจริงในโค้ด/Git)
  - บัญชี `ADMIN` แสดงป้าย `🛡️ ADMIN`, เปิด `🕳️ กล่องปริศนา ???` ได้ และมีแผง **🛡️ เครื่องมือทดสอบระบบ (ADMIN ONLY)** ใน Modal บัญชีคลาวด์ (ซ่อนจากผู้เยี่ยมชมและ VIP #01–#10): `+10 ซองทุกแบบ`, `รีเซ็ตสิทธิ์รับฟรีวันนี้`, `ปลดล็อกครบ 340 ใบ` และ `รีเซ็ตข้อมูลทดสอบ` (มีผลเฉพาะบัญชี Admin เท่านั้น)
- **เพิ่มการ์ดนักเตะใหม่รวม 151 คนเข้าสู่ระบบสุ่มการ์ด (`public/js/extra-cards.js`, `public/packs.html`, `public/js/packs.js`):**
  - แยกข้อมูลการ์ดใหม่ 151 คนไว้ใน `public/js/extra-cards.js` (ซิงค์สโมสรล่าสุด 2026/27 จาก FotMob Live API ครบ 100%, รวมเข้า `CARD_POOL` ใน `public/js/packs.js` เป็น **340 ใบ** โดยไม่แก้หน้าสโมสร Big Six และไม่รีเซ็ตข้อมูลผู้เล่นเดิม `pl_hub_packs_predictor_2627_v4`):
    - **Premier League (ทีมนอก Big Six):** 64 คน
    - **La Liga:** 30 คน
    - **Ligue 1:** 13 คน
    - **Bundesliga:** 15 คน
    - **Serie A:** 19 คน
    - **ลีกอื่นๆ ทั่วโลก (Rest of World):** 10 คน (นักเตะชื่อดังที่ย้ายไปลีกซาอุฯ, ตุรกี, กรีซ, บราซิล, MLS, 2. Bundesliga)
  - แบ่งเกรดสมดุล (รวมทั้งหมดในเกมเป็น **340 ใบ**: Special Edition 5 + Phantom Icon 3 + World Star 8 + Gold 21 + Platinum 114 + Silver 121 + Bronze 68)
  - โลโก้สโมสรจาก ESPN CDN (`https://a.espncdn.com/i/teamlogos/soccer/500/{espnTeamId}.png`) และรูปนักเตะจริงจาก FotMob CDN (`playerimages/{imgId}.png`) ตรวจสอบ HTTP 200 ครบ 151/151 รูป + โลโก้ 40/40 พร้อม fallback โลโก้สโมสรหากโหลดไม่สำเร็จ และแสดง Kicker แยกลีก (`LA LIGA CLUB`, `LIGUE 1 CLUB`, `BUNDESLIGA CLUB`, `SERIE A CLUB`) ใน Walkout
  - เพิ่มตัวเลือกกรองลีก (`Premier League (อื่นๆ) (70)`, `La Liga (30)`, `Ligue 1 (17)`, `Bundesliga (17)`, `Serie A (17)`) ใน `#club-filter-select` สมุดสะสม และอัปเดตตัวนับรวมเป็น 340 ใบอัตโนมัติ
- **เพิ่มปุ่ม `🕳️ กล่องปริศนา ???` ข้างๆ `⚖️ แพ็คพิเศษ` (`public/packs.html`, `public/css/packs.css`, `public/js/packs.js`, `discord-notifier/worker.js`):** ปุ่มสีม่วงนีออน-ดำเอฟเฟกต์ Glitch แสดงเฉพาะบัญชี **VIP #01 และ VIP #02 เท่านั้น** (ซ่อนสำหรับผู้เยี่ยมชมและ VIP #03–#10, ค่าเริ่มต้น `mystery: 0` เพื่อเติมสิทธิ์ผ่าน KV) สุ่มนักเตะทั้งหมดในเกม (284 ใบ: Phantom Icon + World Star + Big Six + PL อื่นๆ + La Liga ทุกเกรด) ด้วย **เรทเท่ากัน 100% ทุกใบ** พร้อมเอฟเฟกต์ Walkout `SYSTEM ERROR ???`
- **เพิ่มระบบ 2 โหมด + Cloud Sync ด้วยรหัส VIP 10 รหัส (`discord-notifier/worker.js`, `discord-notifier/wrangler.toml`, `public/packs.html`, `public/css/packs.css`, `public/js/packs.js`):**
  - รองรับทั้ง **โหมดผู้เยี่ยมชม (Guest Mode)** จำกัดสิทธิ์รายวันใน `localStorage` และ **โหมดบัญชีคลาวด์ (Cloud Account)** กรอกรหัสผ่าน VIP ที่ปุ่มมุมขวาบน Navbar เพื่อซิงค์สมุดสะสม ซองการ์ด ผลทายผล และชื่อเล่นข้ามเครื่องผ่าน **Cloudflare KV (`STATE_KV`)** ฟรี 0 บาท (เก็บรหัสแบบ SHA-256 hash เท่านั้น ไม่เก็บรหัสจริงในโค้ด/Git)
  - ใช้รหัสครั้งแรกจะโอนการ์ดและสถานะรับสิทธิ์รายวันจากโหมดผู้เยี่ยมชมขึ้นคลาวด์อัตโนมัติ (ไม่แจกซองซ้ำหากรับสิทธิ์วันนี้ไปแล้ว) และซิงค์อัตโนมัติทุกครั้งที่เปิดซอง/ทายผล
- **เพิ่มแจ้งเตือนเปลี่ยนตัวผู้เล่นใน Discord Notifier (`discord-notifier/worker.js`):** เพิ่ม `buildSubEmbed()` แจ้งเตือนแบบสด (`🟢 เข้า (IN)` / `🔴 ออก (OUT)` พร้อมนาทีและทีม) เฉพาะระหว่างแมตช์กำลังแข่ง (`state === "in"`) ป้องกันสแปมย้อนหลังเมื่อเกมจบแล้ว พร้อม Deploy Worker ใหม่แล้ว
- **เพิ่มแถบ Man of the Match แนวยาวในหน้า Matchday Center (`public/match.html`, `public/css/match.css`, `public/js/match.js`):** วางเหนือโซนข้อมูลแมตช์ & เปรียบเทียบสองทีม แสดงรูปหน้านักเตะ (ดึงรูปตัดพื้นหลัง Local จาก Big Six `data.js` ก่อน → Wikipedia REST API พร้อมแคช `localStorage` สำหรับอีก 14 ทีม → Fallback ตราสโมสร), เบอร์เสื้อ, ชื่อ, สโมสร, ตำแหน่ง, สถิติเด่น และคะแนน Match Rating ที่คำนวณจากสถิติรายบุคคลจริงของ ESPN (รองรับทั้ง `★ MAN OF THE MATCH` หลังจบเกม และ `⚡ LIVE LEADER` ระหว่างแข่ง)
- **แก้บั๊ก Discord Notifier Worker (`discord-notifier/worker.js`):** แก้ `fetchCentralScoreboards()` ให้ดึง ESPN `/scoreboard` แบบไม่ใส่ `?dates=` เป็นหลัก (เสริม `eng.1?dates=YYYYMMDD` รายวัน) แทนช่วงวันที่ `YYYYMMDD-YYYYMMDD` ที่ ESPN คืนค่าว่าง `0 events`, เพิ่มการตรวจ `res.ok` ใน `sendDiscordEmbed()` ก่อนบันทึก `STATE_KV` เพื่อไม่ให้พลาดการแจ้งเตือนเมื่อเกิด error และขยายหน้าต่างตรวจ FT เป็น `<= 4` ชม. พร้อม Deploy Worker ใหม่แล้ว
- **เพิ่มหน้าเปิดซองสุ่มการ์ด (Walkout) & ทายผลพรีเมียร์ลีก:** `public/packs.html`, `public/css/packs.css`, `public/js/packs.js`
  - ซิงค์ข้อมูลนักเตะ Big Six **ครบ 173 คน** (ไม่ซ้ำ Haaland ที่อัปเกรดขึ้น WORLD STAR 96) โดยตรงจาก `public/{mancity,arsenal,liverpool,chelsea,manutd,spurs}/js/data.js` (Single Source of Truth) รวม **SPECIAL EDITION 5 ใบ (การ์ดภาพเต็มใบไร้สแตด 5 โทนสี: ทองอำพัน/แดงทับทิม/น้ำเงินไพลิน/ม่วงอเมทิสต์/ชมพูหัวใจ ที่ `public/images/special/kid-{1..5}.jpg` เปิดได้เฉพาะปุ่มเล็ก `⚖️ แพ็คพิเศษ` ใต้กล่องรับสิทธิ์ สุ่มไม่ซ้ำจนครบ 5 ใบ)** + **PHANTOM ICON 3 ใบ** + **WORLD STAR 8 ใบ (รวม Haaland 96)** = **189 ใบ** (Gold ≥ 90: 10 ใบ, Platinum 84–89: 58 ใบ, Silver 78–83: 60 ใบ, Bronze ≤ 77: 45 ใบ)
  - การ์ดที่ยังไม่ปลดล็อกในสมุดสะสมซ่อนข้อมูลทั้งหมดแสดงเป็นเงามืด `?` เท่านั้น
  - รีเซ็ตซีซั่น (`pl_hub_packs_predictor_2627_v4`): แจกพิเศษวันที่ 19/12/2569 อย่างละ 5 ใบ (5 Daily + 5 Silver + 5 Platinum + 5 Gold) และหลัง 19/12/2569 รีเซ็ตแพ็คฟรีประจำวันทุกเที่ยงคืนเวลาไทยเป็น **3 Daily + 2 Silver + 1 Platinum + 1 Gold (7 ใบ/วัน)** พร้อมซองฟอยล์ 4 แบบและ Modal ดูเรท Drop Rate 100%
  - ระบบทายผลพรีเมียร์ลีกครบทุกคู่ดึงสดจาก ESPN API พร้อมตรวจผลและแจกซองรางวัลอัตโนมัติ (ทั่วไป=Silver, Big Six 1 ทีม=Platinum, Big Six เจอกันเอง=Gold) + **โบนัสพิเศษ Man City ชนะทุกนัด รับฟรี +1 Gold Pack อัตโนมัติ** (บันทึก `cityWinClaimed` ใน `localStorage` แจกนัดละ 1 ครั้ง)
  - สมุดสะสมการ์ด (Card Collection Binder) เก็บข้อมูลใน `localStorage` + ระบบแต้มการ์ดซ้ำ (ครบ 5 แต้มรับ Silver Pack ฟรี)
  - เชื่อมลิงก์ `packs.html` จากแถบสลับสโมสรด้านบน (`.pl-global-inner`) และ Navbar หลักของ `public/index.html` แล้ว
- **แก้บั๊กหน้าแรก (`public/js/hub.js`):** ดึง ESPN `scoreboard` แบบไม่ใส่ `?dates=` เป็นหลัก พร้อม Fallback 1 ช่วง `-7` ถึง `+30` วัน และ Fallback 2 จากตารางแข่ง Big Six (รองรับ `score`/`logos` และตัดคู่ซ้ำด้วย `event.id`)
- **เพิ่มหน้า Matchday Center สำหรับครบ 20 ทีม:** `public/match.html`, `public/css/match.css`, `public/js/match.js`
  - รองรับ Countdown สด (ก่อนแข่ง), Live/FT Scoreboard, ข้อมูลเปรียบเทียบสองทีม, สถิติแมตช์, ไทม์ไลน์เหตุการณ์/H2H และรายชื่อ 11 ตัวจริง + ตัวสำรอง
  - เชื่อมคลิกการ์ดแมตช์ทุกคู่จากหน้าแรก (`public/js/hub.js`, `public/css/styles.css`) ไปยัง `match.html?id={eventId}` โดยคงลิงก์ชื่อทีม Big Six เข้าหน้าสโมสรไว้เหมือนเดิม
- **เพิ่มวันเวลาแข่ง (เวลาไทย พ.ศ.) ใน Countdown Banner ทั้ง 6 ทีม Big Six:** เพิ่มฟังก์ชัน `formatThaiKickoff(isoString)` และอัปเดต `countdown-fixture-meta` ใน `public/{arsenal,chelsea,liverpool,mancity,manutd,spurs}/js/app.js` ให้แสดง `${m.nextCompetition} • ${m.nextVenue} • วัน...ที่ ... • HH:MM น. (เวลาไทย)` พร้อม fallback กรณีไม่มี `m.nextKickoffISO`
- **Deploy & Sync ล่าสุด:** Deploy Cloudflare Pages และ Push ขึ้น `origin/main` เรียบร้อยแล้ว

## 3. งานที่ค้าง / บั๊กปัจจุบัน
- ไม่มีบั๊กเร่งด่วนค้างอยู่ (อัปเดตล่าสุดขึ้น Production ที่ `https://premier-league-hub.pages.dev/packs.html` เรียบร้อยแล้ว)
- (ตัวเลือกในอนาคต) เพิ่มหน้าสโมสร Dynamic (`team.html?id={espnTeamId}`) สำหรับ 14 ทีมนอก Big Six หากต้องการให้คลิกชื่อทีมจากตารางคะแนนหรือการ์ดแมตช์ได้ครบทั้ง 20 ทีม

## 4. ไฟล์หลักที่เกี่ยวข้อง
- `public/index.html` — หน้าแรก Premier League Hub (Hero KPI, Big Six Cards, Matchweek Grid, ตารางคะแนน 20 ทีม)
- `public/css/styles.css` — ธีมหลัก Phantom Glass ของหน้า Hub
- `public/css/club-switcher.css` — แถบสลับสโมสรด้านบนสุด (ใช้ร่วมกันทุกหน้า)
- `public/js/hub.js` — ดึงข้อมูล ESPN Standings / Scoreboard / Big Six Form + จัดการคลิกการ์ดแมตช์
- `public/match.html`, `public/css/match.css`, `public/js/match.js` — หน้า Matchday Center รายคู่ (ครบ 20 ทีม)
- `public/packs.html`, `public/css/packs.css`, `public/js/packs.js`, `public/js/extra-cards.js`, `public/js/guess-player.js`, `public/images/immortal-icon/*`, `public/images/phantom-icon/*`, `public/images/phantom-duo/*`, `public/images/god-mode/*`, `public/images/national-prime/*`, `public/images/prime-trio/*.png`, `public/images/wc26/*.png`, `public/images/special/kid-{1..5}.jpg` — หน้าเปิดซองสุ่มการ์ด Walkout (**415 ใบ**: `IMMORTAL ICON 110` 4 ใบ, `PHANTOM ICON 107–109` 6 ใบ, `PHANTOM DUO 104–105` 6 ใบ, `GOD MODE 100–102` 12 ใบ, `NATIONAL PRIME 96–99` 8 ใบ, `MSN & BBC PRIME 96–98` 6 ใบ, `26 WC PRIME 94–96` 36 ใบ, `WORLD STAR 93–94` 8 ใบ, `SPECIAL EDITION` 5 ใบ + นักเตะสโมสร 324 ใบ), เกมทายนักเตะจากเงา, สมุดสะสม localStorage + Cloud Sync (VIP 10 รหัส + ADMIN) & ทายผลพรีเมียร์ลีกจาก ESPN API
- `public/{mancity,chelsea,liverpool,arsenal,manutd,spurs}/` — หน้าฮับเฉพาะของแต่ละสโมสร Big Six
- `discord-notifier/worker.js`, `discord-notifier/wrangler.toml` — Worker แจ้งเตือน Discord

## 5. สิ่งที่ต้องทำต่อเป็นลำดับ
1. ระบุฟีเจอร์หรือจุดที่ต้องการปรับปรุงรอบถัดไป (เช่น หน้า `packs.html`, `match.html`, หรือเพิ่มหน้า `team.html`)
2. หลังแก้โค้ดฝั่ง JS ให้ตรวจ syntax ด้วย `node --check public/js/<file>.js` และตรวจภาพจริงบนเบราว์เซอร์ก่อนส่งมอบเสมอ
3. Deploy ขึ้น Cloudflare Pages ด้วย `npx.cmd --yes wrangler pages deploy public --project-name=premier-league-hub --branch=main` แล้ว Commit + Push

## 6. กฎและข้อห้ามสำคัญ (สำหรับ AI ทั้งสองฝั่ง)
- **ห้ามย่อโค้ดด้วย `...`** หรือตัดฟังก์ชันเดิมออกโดยไม่จำเป็น ให้ส่งโค้ดที่สมบูรณ์เท่านั้น
- **คง 0 THB Free Stack:** ไม่เพิ่มไลบรารีหรือระบบ Build ที่ไม่จำเป็นใน `public/`
- **ภาพนักเตะต้องเป็นรูปถ่ายจริง 100%:** ห้ามใช้ AI เจนใบหน้านักเตะ (ใช้ AI เจนได้เฉพาะพื้นหลังการ์ด/ฉากว่างๆ เท่านั้น)
- **ถนอมสายตา & งานละเอียด:** ห้ามทำแสงแฟลชจ้าเกินไป (`<= 0.24`), หลังเปิด Walkout การ์ดต้องอยู่นิ่งไม่ลอยขึ้นลง, และเช็คภาพเรนเดอร์จริงทุกครั้งไม่ให้ข้อความ/กรอบทับกัน
- **ห้ามแก้ไฟล์นอกขอบเขตงาน** โดยเฉพาะโฟลเดอร์ Big Six ที่ไม่ได้สั่งแก้
- **Case-sensitive:** ระวังตัวพิมพ์เล็ก-ใหญ่ของชื่อไฟล์และพาธ (Cloudflare Pages รันบน Linux)
- **Zero Secrets in Git/Chat:** ห้ามใส่ค่าจริงของ API Key / Webhook / Token ลงในโค้ดหรือแชตเด็ดขาด

## 7. ตัวแปร Environment / Cloudflare Worker Secrets (ระบุเฉพาะชื่อ)
- `WEBHOOK_MANCITY`
- `WEBHOOK_CHELSEA`
- `WEBHOOK_LIVERPOOL`
- `WEBHOOK_ARSENAL`
- `WEBHOOK_MANUTD`
- `WEBHOOK_SPURS`
- `STATE_KV` (Cloudflare KV Namespace binding ใน `discord-notifier/wrangler.toml`)

> **หมายเหตุสำหรับเครื่อง Windows:** `git.exe` อยู่ที่ `C:\Users\kaise\AppData\Local\Programs\Git\cmd\git.exe`
