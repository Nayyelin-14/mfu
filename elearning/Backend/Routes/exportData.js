const express = require("express");
const router = express.Router();

const authMiddleware = require("../Middleware/auth");
const { isSuperAdmin } = require("../Middleware/isSuperAdmin");

const exportController = require("../Controllers/exportData");

router.get(
  "/export-data",
  authMiddleware,
  isSuperAdmin,
  exportController.exportUsersReport
);

module.exports = router;
