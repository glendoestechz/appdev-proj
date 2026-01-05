const express = require("express");
const router = express.Router();
const db = require("../config/db");
const { movingAverage } = require("../utils/forecasting");

// GET inflation forecast
router.get("/", (req, res) => {
  const sql = `
    SELECT inflation_rate 
    FROM inflation_data
    ORDER BY year, id
  `;

  db.query(sql, (err, results) => {
    if (err) return res.status(500).json(err);

    const forecast = movingAverage(
      results.map(r => ({ inflation: r.inflation_rate }))
    );

    res.json({
      method: "Moving Average",
      window: 3,
      predicted_inflation: forecast
    });
  });
});

module.exports = router;
