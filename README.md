# ดูดวง 2027 — ราศี × ปีนักษัตร × กรุ๊ปเลือด

เว็บสแตติกล้วน ไม่มี build step ไม่มี dependency

## โครงสร้าง
- `index.html` — ทั้งเว็บ (HTML + CSS + JS ในไฟล์เดียว)
- `data.json` — อันดับทั้ง 576 ชุด พร้อมคำอธิบาย
- `vercel.json` — ตั้งค่า cache ของ data.json

## Deploy ขึ้น Vercel

### วิธีที่ 1 — ลากวาง (ง่ายสุด ไม่ต้องลงอะไร)
1. แตกไฟล์ zip ออกมา
2. เปิด https://vercel.com/new
3. ลากโฟลเดอร์ที่แตกแล้วไปวางในช่อง deploy
4. Framework Preset เลือก **Other** แล้วกด Deploy

### วิธีที่ 2 — Vercel CLI
```bash
npm i -g vercel
cd <โฟลเดอร์นี้>
vercel          # พรีวิว
vercel --prod   # ขึ้น production
```

### วิธีที่ 3 — ผ่าน GitHub
```bash
git init && git add . && git commit -m "horoscope 2027"
gh repo create horoscope-2027 --public --source=. --push
```
แล้วไปที่ https://vercel.com/new เลือก import repo นี้ Framework Preset เป็น **Other**

## หมายเหตุ
ต้องเสิร์ฟผ่าน HTTP server (เปิดไฟล์ด้วย `file://` ตรง ๆ จะโหลด `data.json` ไม่ได้เพราะติด CORS)
ทดสอบในเครื่อง: `npx serve .` แล้วเปิด http://localhost:3000
