// =========================
// File: elearning/Backend/logger.js
// Middleware log คำขอแบบอ่านง่าย + debug query/header
// =========================
module.exports = function requestLogger(req, res, next) {
  const started = Date.now();
  const info = {
    method: req.method,
    url: req.originalUrl || req.url,
    query: req.query,
    hasAuth: Boolean(req.headers?.authorization),
    origin: req.headers?.origin || null,
  };
  // log ก่อนประมวลผล
  console.log(`[REQ]`, JSON.stringify(info));

  res.on('finish', () => {
    const elapsed = Date.now() - started;
    console.log(`[RES] ${req.method} ${req.originalUrl || req.url} -> ${res.statusCode} (${elapsed}ms)`);
  });

  next();
};
// =========================
// End of file: elearning/Backend/logger.js
// =========================
