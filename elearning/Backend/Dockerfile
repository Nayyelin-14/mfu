# =========================
# File: elearning/Backend/Dockerfile
# =========================

# ---------- Stage 1: Install deps at build time ----------
FROM node:18-bullseye AS deps
WORKDIR /app

# คัดลอกเฉพาะไฟล์ที่มีผลต่อการติดตั้งแพ็กเกจ
COPY package.json package-lock.json ./

# ติดตั้งแบบ reproducible; ล้มเหลวทันทีถ้า package.json/lock ไม่ sync
# ถ้าแอปต้องใช้ devDeps ใน production ให้เอา --omit=dev ออก
RUN npm ci --omit=dev

# ---------- Stage 2: Runtime image ----------
FROM node:18-bullseye
WORKDIR /app
ENV NODE_ENV=production

# คัดลอก node_modules ที่ติดตั้งไว้แล้วจาก Stage 1
COPY --from=deps /app/node_modules ./node_modules

# คัดลอกซอร์สทั้งหมด (รวม server.js)
COPY . .

# พอร์ต API
EXPOSE 8080

# คำสั่งรัน — ไม่ติดตั้งแพ็กเกจซ้ำตอนสตาร์ท
CMD ["node", "server.js"]

# =========================
# END OF FILE: elearning/Backend/Dockerfile
# =========================
