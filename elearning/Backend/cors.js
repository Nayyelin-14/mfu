// =========================
// File: elearning/Backend/cors.js
// ตั้งค่า CORS ให้รับทั้ง localhost (dev) และโดเมนจริง (prod)
// =========================
const cors = require('cors');

const allowed = new Set([
  'http://localhost:5173',
  'https://mymfu.doitung.net',
]);

module.exports = cors({
  origin: (origin, cb) => {
    // รองรับกรณีไม่มี Origin (curl/postman)
    if (!origin) return cb(null, true);
    if (allowed.has(origin)) return cb(null, true);
    // ปฏิเสธ origin ที่ไม่อยู่ใน whitelist
    return cb(null, false);
  },
  credentials: true,
});

// =========================
// End of file: elearning/Backend/cors.js
// =========================
