# BoonYoou Smart Farm

React 19 + TypeScript + Vite + Tailwind CSS + Supabase

ซอร์สจากโปรเจกต์เดิม commit ffe62ae90236824cddbaba66cc90bb011d829057
มีฉากสวน Canvas พิกเซลเคลื่อนไหวในแบนเนอร์ พร้อมแก้ modal และหัวข้อใหม่

## เปิดในเครื่อง

ติดตั้ง Node.js 22 จาก https://nodejs.org/ แล้วเปิด Terminal ในโฟลเดอร์นี้

```sh
npm ci
npm run dev
```

## ขึ้น GitHub Pages ผ่านเว็บไซต์ GitHub

1. สร้าง repository ชื่อ boonyoou-smart-farm โดยใช้ branch main
   ถ้าใช้ GitHub Free ให้เลือก Public เพื่อใช้ Pages ฟรี (โค้ดและเว็บไซต์จะเปิดเผย)
   ไม่ต้องสร้าง README จาก GitHub เพราะในชุดนี้มีให้แล้ว
2. แตก ZIP แล้วอัปโหลดไฟล์และโฟลเดอร์ข้างในทั้งหมดด้วย Add file > Upload files
   ต้องให้ package.json, index.html และ src อยู่ที่หน้าแรกของ repository โดยตรง
   ไม่อัปโหลดไฟล์ ZIP เป็นไฟล์เดียว และไม่อัปโหลดโฟลเดอร์ครอบอีกชั้น
3. ตรวจว่ามีไฟล์ .github/workflows/deploy.yml ด้วย หากไม่ปรากฏ ให้สร้างด้วย
   Add file > Create new file ตั้งชื่อ .github/workflows/deploy.yml แล้วคัดลอก
   เนื้อหาจากไฟล์ GITHUB_PAGES_WORKFLOW.txt ในชุดนี้
4. ไป Settings > Pages > Build and deployment > Source เลือก GitHub Actions
5. ไป Actions > Deploy BoonYoou to GitHub Pages > Run workflow เลือก main
   ถ้า workflow เคยรันก่อนเปิด Pages และล้มเหลว ให้รันใหม่หลังทำข้อ 4
6. รอให้สำเร็จครบ แล้วใช้ลิงก์ใน Settings > Pages ส่งงาน
   รูปแบบ URL: https://USERNAME.github.io/boonyoou-smart-farm/

workflow ติดตั้ง dependencies และ build dist ให้อัตโนมัติ
ใช้ base=./ เพื่อให้ไฟล์ CSS/JS โหลดได้ใต้ path ของ repository
ไม่ต้องอัปโหลด node_modules หรือ build เองเพื่อใช้ workflow นี้

## ส่งอาจารย์

- ลิงก์เว็บไซต์จาก Settings > Pages
- ลิงก์ repository เพื่อดูโค้ด
- หากต้องส่งไฟล์ ให้แนบ ZIP ซอร์สนี้ตามรูปแบบที่อาจารย์กำหนด

## ข้อมูลและการตรวจ

ใช้ Supabase เดิมและตารางเดิม ไม่มีการย้ายฐานข้อมูล
กราฟทั้ง 3 มีเซนเซอร์และช่วงเวลาแยกกัน และคง null เป็นข้อมูลที่ขาดหาย
การตั้งค่า Supabase ที่อยู่ในโค้ดเป็น publishable key สำหรับเบราว์เซอร์
สิทธิ์อ่าน/เขียนยังขึ้นกับนโยบายของ Supabase เดิม การนำขึ้น GitHub Pages
ไม่ได้เพิ่มระบบล็อกอิน Sites เดิมให้กับเว็บไซต์ GitHub Pages

ตรวจ production build และหน้าเว็บเดสก์ท็อป/หน้าจอแคบผ่าน browser zoom แล้ว
การทดสอบครั้งนี้อ่าน Supabase เท่านั้น ไม่ส่งฟอร์มและไม่เปิดตัวจำลองอัตโนมัติ
reduced-motion และ hidden-tab ผ่านการทดสอบ lifecycle จำลอง
ยังไม่ได้รัน workflow บนบัญชี GitHub ของผู้ใช้ จึงยังไม่ถือว่าเผยแพร่บน GitHub แล้ว

เอกสาร: https://vite.dev/guide/static-deploy
https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages
