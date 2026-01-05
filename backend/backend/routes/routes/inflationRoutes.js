const express = require("express");
const router = express.Router();

// Sample PSA-like data (temporary)
const inflationData = [
  { month: "January", year: 2024, food: "Rice", inflation: 6.2 },
  { month: "February", year: 2024, food: "Rice", inflation: 5.9 },
  { month: "March", year: 2024, food: "Rice", inflation: 5.5 }
];

// GET inflation data
router.get("/", (req, res) => {
  res.json(inflationData);
});

module.exports = router;
