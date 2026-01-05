import React, { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, DollarSign, ShoppingCart, AlertCircle } from 'lucide-react';

// Default data - will be replaced with PSA data from your backend
const defaultInflationData = [
  { month: 'Jan', rice: 5.2, vegetables: 3.8, meat: 4.5, overall: 4.5 },
  { month: 'Feb', rice: 5.5, vegetables: 4.1, meat: 4.8, overall: 4.8 },
  { month: 'Mar', rice: 5.8, vegetables: 4.5, meat: 5.2, overall: 5.2 },
  { month: 'Apr', rice: 6.1, vegetables: 4.8, meat: 5.5, overall: 5.5 },
  { month: 'May', rice: 6.3, vegetables: 5.2, meat: 5.8, overall: 5.8 },
  { month: 'Jun', rice: 6.0, vegetables: 4.9, meat: 5.6, overall: 5.5 },
];

const defaultPriceComparison = [
  { item: 'Rice (kg)', current: 58, lastMonth: 55, change: 5.5 },
  { item: 'Tomatoes (kg)', current: 85, lastMonth: 90, change: -5.6 },
  { item: 'Chicken (kg)', current: 185, lastMonth: 180, change: 2.8 },
  { item: 'Pork (kg)', current: 290, lastMonth: 285, change: 1.8 },
  { item: 'Fish (kg)', current: 220, lastMonth: 215, change: 2.3 },
];


function App() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [inflationData, setInflationData] = useState(defaultInflationData);
  const [priceComparison, setPriceComparison] = useState(defaultPriceComparison);
  const [forecast, setForecast] = useState({});
  const [loading, setLoading] = useState(true);

  // Function to fetch data from backend
  const fetchInflationData = () => {
    fetch("http://localhost:5000/api/inflation")
      .then(res => res.json())
      .then(resp => {
        // backend may return either an array OR { data, forecast }
        const rows = Array.isArray(resp) ? resp : (resp && resp.data) ? resp.data : [];
        const fc = resp && resp.forecast ? resp.forecast : {};
        console.log("Raw Database Data:", rows);
        console.log("Forecast:", fc);

        // Transform database data into chart format
        if (rows && rows.length > 0) {
          const groupedByMonth = {};
          rows.forEach(item => {
            if (!groupedByMonth[item.month]) {
              groupedByMonth[item.month] = { month: item.month };
            }
            groupedByMonth[item.month][item.food_item.toLowerCase()] = parseFloat(item.inflation_rate);
          });

          const transformedData = Object.values(groupedByMonth);
          console.log("Transformed Data:", transformedData);

          setInflationData(transformedData);

          const priceData = rows.map(item => ({
            item: item.food_item,
            current: parseFloat(item.inflation_rate),
            lastMonth: parseFloat(item.inflation_rate) * 0.95,
            change: Math.round((parseFloat(item.inflation_rate) - parseFloat(item.inflation_rate) * 0.95) * 100) / 100
          }));
          setPriceComparison(priceData);
        }

        setForecast(fc);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching data:", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchInflationData();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-blue-600 text-white shadow-lg">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold">FOODINSIGHTPH</h1>
          <p className="text-blue-100 mt-1">AI-Powered Food Inflation Tracker</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {loading && (
          <div className="text-center py-8">
            <p className="text-gray-600">Loading data from database...</p>
          </div>
        )}
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Overall Inflation"
            value="5.5%"
            change="+0.3%"
            icon={<TrendingUp className="w-6 h-6" />}
            color="blue"
          />
          <StatCard
            title="Rice Prices"
            value="₱58/kg"
            change="+5.5%"
            icon={<ShoppingCart className="w-6 h-6" />}
            color="orange"
          />
          <StatCard
            title="Vegetables"
            value="₱85/kg"
            change="-5.6%"
            icon={<DollarSign className="w-6 h-6" />}
            color="green"
          />
          <StatCard
            title="Meat & Fish"
            value="₱232/kg"
            change="+2.3%"
            icon={<AlertCircle className="w-6 h-6" />}
            color="red"
          />
        </div>

        {/* Category Filter */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-8">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Food Category
          </label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full md:w-64 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Categories</option>
            <option value="rice">Rice</option>
            <option value="vegetables">Vegetables</option>
            <option value="meat">Meat & Fish</option>
          </select>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Line Chart - Inflation Trends */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              6-Month Inflation Trends
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={inflationData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="rice" stroke="#f59e0b" strokeWidth={2} />
                <Line type="monotone" dataKey="vegetables" stroke="#10b981" strokeWidth={2} />
                <Line type="monotone" dataKey="meat" stroke="#ef4444" strokeWidth={2} />
                <Line type="monotone" dataKey="overall" stroke="#3b82f6" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Bar Chart - Price Comparison */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              Current vs Last Month Prices
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={priceComparison}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="item" angle={-15} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="lastMonth" fill="#94a3b8" name="Last Month" />
                <Bar dataKey="current" fill="#3b82f6" name="Current" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Price Table */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Detailed Price Changes
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Food Item</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700">Current Price</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700">Last Month</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700">Change</th>
                </tr>
              </thead>
              <tbody>
                {priceComparison.map((item, index) => (
                  <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-gray-800">{item.item}</td>
                    <td className="py-3 px-4 text-right font-medium">₱{item.current}</td>
                    <td className="py-3 px-4 text-right text-gray-600">₱{item.lastMonth}</td>
                    <td className="py-3 px-4 text-right">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-sm font-medium ${
                        item.change > 0 
                          ? 'bg-red-100 text-red-800' 
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {item.change > 0 ? '+' : ''}{item.change}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* AI Insights Section */}
        <div className="mt-8 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg shadow-md p-6 border border-blue-200">
          <h2 className="text-xl font-semibold text-gray-800 mb-3 flex items-center">
            <span className="bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center mr-2 text-sm">AI</span>
            Insights & Predictions
          </h2>
          <div className="text-gray-700 leading-relaxed">
            {forecast && Object.keys(forecast).length > 0 ? (
              <div>
                <p className="font-medium mb-2">Moving Average Forecast (next 3 periods):</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(forecast).map(([food, preds]) => {
                    const priceEntry = priceComparison.find(p => p.item.toLowerCase() === food.toLowerCase());
                    const current = priceEntry ? priceEntry.current : null;
                    const firstPred = preds && preds.length ? preds[0] : null;
                    let trendText = 'No clear trend';
                    if (current !== null && firstPred !== null) {
                      if (firstPred > current) trendText = 'Expected to increase';
                      else if (firstPred < current) trendText = 'Expected to decrease';
                      else trendText = 'Expected to remain stable';
                    }

                    return (
                      <div key={food} className="bg-white p-3 rounded border">
                        <div className="flex items-baseline justify-between">
                          <h3 className="text-sm font-semibold">{food}</h3>
                          <span className="text-xs text-gray-500">{trendText}</span>
                        </div>
                        <div className="text-sm text-gray-700 mt-2">
                          Next: {preds.join(', ')}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <p>
                Based on the latest PSA data, rice prices are expected to stabilize in the coming month due to increased supply. 
                Vegetable prices show a declining trend, making it a good time to stock up on fresh produce. 
                Meat prices continue to rise gradually, with pork showing the highest inflation rate at 1.8%.
              </p>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white mt-12 py-6">
        <div className="container mx-auto px-4 text-center">
          <p className="text-gray-400">Data sourced from Philippine Statistics Authority (PSA)</p>
          <p className="text-gray-500 text-sm mt-2">EARIST - College of Computing Studies</p>
        </div>
      </footer>
    </div>
  );
}

export default App;

function StatCard({ title, value, change, icon, color }) {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600 border-blue-200',
    orange: 'bg-orange-50 text-orange-600 border-orange-200',
    green: 'bg-green-50 text-green-600 border-green-200',
    red: 'bg-red-50 text-red-600 border-red-200',
  };

  const isPositive = change.startsWith('+');

  return (
    <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-gray-200 hover:shadow-lg transition-shadow">
      <div className="flex items-center justify-between mb-3">
        <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
          {icon}
        </div>
        <span className={`text-sm font-semibold ${isPositive ? 'text-red-600' : 'text-green-600'}`}>
          {change}
        </span>
      </div>
      <h3 className="text-gray-600 text-sm font-medium mb-1">{title}</h3>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
    </div>
  );
}