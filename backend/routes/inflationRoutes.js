const express = require("express");
const router = express.Router();
const db = require("../config/db");
const { preprocessData, movingAverageForecast } = require("../utils/dataProcessor");

// GET inflation data from DB
router.get("/", (req, res) => {
  const sql = "SELECT * FROM inflation_data ORDER BY year, FIELD(month, 'January','February','March','April','May','June','July','August','September','October','November','December'), food_item";

  db.query(sql, (err, results) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ error: err.message });
    }

    if (!results || results.length === 0) {
      console.log("No data in database, returning empty array");
      return res.json([]);
    }

    console.log("Database query returned:", results);

    // preprocess and group data by food_item
    const cleaned = results.map(r => ({
      id: r.id,
      food_item: r.food_item,
      month: r.month,
      year: r.year,
      inflation_rate: Number(r.inflation_rate)
    }));

    const grouped = {};
    cleaned.forEach(row => {
      if (!grouped[row.food_item]) grouped[row.food_item] = [];
      grouped[row.food_item].push(row);
    });

    // compute forecast per food item using moving average
    const forecast = {};
    Object.keys(grouped).forEach(food => {
      // assume grouped[food] already ordered by year/month from SQL
      const series = grouped[food].map(r => r.inflation_rate);
      const preds = movingAverageForecast(series, 3, 3); // 3-point window, 3-step forecast
      forecast[food] = preds;
    });

    res.json({ data: cleaned, forecast });
  });
});

module.exports = router;
