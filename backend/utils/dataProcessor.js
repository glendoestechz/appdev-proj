// Clean and preprocess inflation data
function preprocessData(data) {
  return data.map(item => ({
    ...item,
    inflation: Number(item.inflation)
  }));
}

// AI-assisted trend classification (rule-based)
function classifyTrend(current, previous) {
  if (previous === null) return "No Data";

  const diff = current - previous;

  if (diff > 0.3) return "Increasing";
  if (diff < -0.3) return "Decreasing";
  return "Stable";
}

// Add trend analysis
function addTrends(data) {
  return data.map((item, index) => {
    const previous = index > 0 ? data[index - 1].inflation : null;

    return {
      ...item,
      trend: classifyTrend(item.inflation, previous)
    };
  });
}

// Simple moving average forecast
// values: array of numbers (historical series)
// window: number of past points to average
// steps: how many future points to predict
function movingAverageForecast(values, window = 3, steps = 3) {
  if (!Array.isArray(values) || values.length === 0) return [];

  const nums = values.map(v => Number(v)).filter(v => !Number.isNaN(v));
  if (nums.length === 0) return [];

  const forecasts = [];
  const series = nums.slice();

  for (let s = 0; s < steps; s++) {
    const len = series.length;
    const start = Math.max(0, len - window);
    const windowSlice = series.slice(start, len);
    const avg = windowSlice.reduce((a, b) => a + b, 0) / windowSlice.length;
    // push predicted value and append to series for iterative forecasting
    forecasts.push(Number(avg.toFixed(2)));
    series.push(avg);
  }

  return forecasts;
}

module.exports = {
  preprocessData,
  addTrends,
  movingAverageForecast
};
