// Controller laporan
const { db, initDB } = require('../lib/db')
const { Transaction } = require('../models')
const { formatDate } = require('../utils/formatter')

function filterTransactions(transactions, type, range) {
  const now = new Date();
  let startDate;
  switch (range) {
    case '1d': startDate = new Date(now); startDate.setDate(now.getDate() - 1); break;
    case '3d': startDate = new Date(now); startDate.setDate(now.getDate() - 3); break;
    case '7d': startDate = new Date(now); startDate.setDate(now.getDate() - 7); break;
    case '1m': startDate = new Date(now); startDate.setMonth(now.getMonth() - 1); break;
    case '3m': startDate = new Date(now); startDate.setMonth(now.getMonth() - 3); break;
    case '6m': startDate = new Date(now); startDate.setMonth(now.getMonth() - 6); break;
    case '1y': startDate = new Date(now); startDate.setFullYear(now.getFullYear() - 1); break;
    default: startDate = new Date(0); // all
  }
  return transactions.filter(t =>
    (type === 'all' || t.type === type) &&
    new Date(t.date) >= startDate
  );
}

function groupByCategory(transactions) {
  const summary = {};
  transactions.forEach(t => {
    if (!summary[t.categoryId]) summary[t.categoryId] = 0;
    summary[t.categoryId] += t.amount;
  });
  return summary;
}

function groupByDate(transactions, range) {
  const summary = {};
  let format;

  // Determine date format based on range
  switch (range) {
    case '1d':
    case '3d':
      format = 'HH:00'; // Group by hour
      break;
    case '7d':
      format = 'DD/MM'; // Group by day
      break;
    case '1m':
    case '3m':
      format = 'DD/MM'; // Group by day
      break;
    case '6m':
    case '1y':
      format = 'MM/YYYY'; // Group by month
      break;
    default:
      format = 'MM/YYYY';
  }

  transactions.sort((a, b) => new Date(a.date) - new Date(b.date));

  transactions.forEach(t => {
    const date = formatDate(t.date, format);
    if (!summary[date]) summary[date] = 0;
    summary[date] += t.amount;
  });

  return summary;
}

module.exports = {
  async getReport({ userId, type = 'all', range = 'all' }) {
    await initDB();
    const user = db.data.users && db.data.users[userId];
    const transactions = user && user.transactions ? user.transactions : [];
    const filtered = filterTransactions(transactions, type, range);
    return filtered;
  },

  async getChartData({ userId, type = 'all', range = 'all', chartType = 'pie' }) {
    await initDB();
    const user = db.data.users && db.data.users[userId];
    const transactions = user && user.transactions ? user.transactions : [];
    const filtered = filterTransactions(transactions, type, range);

    let data;
    switch (chartType) {
      case 'line':
      case 'bar':
        // For line and bar charts, group by date
        data = groupByDate(filtered, range);
        break;
      case 'pie':
      case 'doughnut':
      case 'radar':
      case 'polarArea':
        // For other charts, group by category
        data = groupByCategory(filtered);
        break;
      default:
        data = groupByCategory(filtered);
    }

    return data;
  },

  async getCombinedReport({ userId, type = 'all', range = 'all', isFullReport = false }) {
    await initDB();
    const user = db.data.users && db.data.users[userId];
    const transactions = user && user.transactions ? user.transactions : [];
    const filtered = filterTransactions(transactions, type, range);

    // Get AI analysis using the appropriate function based on report type
    const { getGeminiReport, getGeminiSummary } = require('../lib/aiGemini');
    const aiAnalysis = isFullReport
      ? await getGeminiReport({ transactions: filtered })
      : await getGeminiSummary({ transactions: filtered });

    // Get chart data for all chart types
    const chartTypes = ['bar', 'line', 'radar', 'pie', 'doughnut', 'polarArea'];
    const chartData = {};

    for (const chartType of chartTypes) {
      chartData[chartType] = await this.getChartData({ userId, type, range, chartType });
    }

    return {
      transactions: filtered,
      aiAnalysis,
      chartData
    };
  }
};
