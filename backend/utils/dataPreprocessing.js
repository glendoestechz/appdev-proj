// AI-assisted analysis functions

const classifyTrend = (value) => {
  if (value > 5) return "Increasing";
  if (value < 3) return "Decreasing";
  return "Stable";
};

module.exports = {
  classifyTrend
};
