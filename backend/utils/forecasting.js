// Simple Moving Average Forecast

function movingAverage(data, windowSize = 3) {
  if (data.length < windowSize) return null;

  const recentData = data.slice(-windowSize);
  const sum = recentData.reduce((total, item) => {
    return total + Number(item.inflation);
  }, 0);

  return (sum / windowSize).toFixed(2);
}

module.exports = {
  movingAverage
};
