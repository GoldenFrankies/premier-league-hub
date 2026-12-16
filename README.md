# Premier League Hub — Phantom Glass Edition (0 THB Free Stack)

ศูนย์รวมเว็บไซต์แฟนคลับฟุตบอลพรีเมียร์ลีก Big Six ทั้ง 6 สโมสรในโปรเจกต์เดียว:

- `/` — หน้ากลาง Premier League Hub (Big Six Club Hub, Matchweek Live Hub, ตารางคะแนน 20 ทีม)
- `/mancity/` — Manchester City Fan Hub
- `/chelsea/` — Chelsea Fan Hub
- `/liverpool/` — Liverpool Fan Hub
- `/arsenal/` — Arsenal Fan Hub
- `/manutd/` — Manchester United Fan Hub
- `/spurs/` — Tottenham Hotspur Fan Hub

## โครงสร้างโปรเจกต์
- `public/` — ไฟล์เว็บทั้งหมดสำหรับ Deploy ขึ้น Cloudflare Pages (`premier-league-hub`)
- `discord-notifier/` — Cloudflare Worker ตัวรวม 1 ตัว (ใช้ 1 Cron Trigger) ดูแลแจ้งเตือน Discord แยก 6 ห้องผ่าน Worker Secrets (`WEBHOOK_MANCITY`, `WEBHOOK_CHELSEA`, `WEBHOOK_LIVERPOOL`, `WEBHOOK_ARSENAL`, `WEBHOOK_MANUTD`, `WEBHOOK_SPURS`) และใช้ KV Namespace ร่วมกัน (`STATE_KV`) แยก key ตามชื่อทีม
