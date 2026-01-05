const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");
const db = require("../config/db");

const router = express.Router();

// Configure multer for file uploads
const uploadsDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const upload = multer({
  dest: uploadsDir,
  fileFilter: (req, file, cb) => {
    // Only accept CSV files
    if (file.mimetype === "text/csv" || file.originalname.endsWith(".csv")) {
      cb(null, true);
    } else {
      cb(new Error("Only CSV files are allowed"), false);
    }
  }
});

// POST /api/upload - Upload and process CSV
router.post("/", upload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  const filePath = req.file.path;
  const results = [];

  // Parse CSV file
  fs.createReadStream(filePath)
    .pipe(csv())
    .on("data", (data) => {
      results.push(data);
    })
    .on("end", () => {
      // Insert data into database
      if (results.length === 0) {
        fs.unlinkSync(filePath);
        return res.status(400).json({ error: "CSV file is empty" });
      }

      let inserted = 0;
      let failed = 0;

      results.forEach((row) => {
        const { food_item, month, year, inflation_rate } = row;

        if (!food_item || !month || !year || !inflation_rate) {
          failed++;
          return;
        }

        const sql = "INSERT INTO inflation_data (food_item, month, year, inflation_rate) VALUES (?, ?, ?, ?)";
        db.query(sql, [food_item, month, year, inflation_rate], (err) => {
          if (err) {
            console.error("Error inserting row:", err);
            failed++;
          } else {
            inserted++;
          }
        });
      });

      // Clean up uploaded file
      fs.unlinkSync(filePath);

      res.json({
        message: "CSV uploaded and processed",
        totalRows: results.length,
        inserted,
        failed
      });
    })
    .on("error", (err) => {
      console.error("Error parsing CSV:", err);
      fs.unlinkSync(filePath);
      res.status(500).json({ error: "Failed to parse CSV file", details: err.message });
    });
});

module.exports = router;
