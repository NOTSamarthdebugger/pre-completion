const Purchase = require('../models/Purchase');
const User = require('../models/User');

const getSpendingAnalytics = async (userId) => {
  const user = await User.findById(userId);
  const budget = user ? user.monthlyBudget : 5000;
  const currency = user ? user.currency : '₹';

  const now = new Date();
  const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

  const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

  // Current month purchases
  const currentPurchases = await Purchase.find({
    userId,
    purchaseDate: { $gte: currentMonthStart, $lte: currentMonthEnd },
  }).sort({ purchaseDate: -1 });

  // Previous month purchases
  const prevPurchases = await Purchase.find({
    userId,
    purchaseDate: { $gte: prevMonthStart, $lte: prevMonthEnd },
  });

  const currentTotal = currentPurchases.reduce((acc, p) => acc + (p.price || 0), 0);
  const prevTotal = prevPurchases.reduce((acc, p) => acc + (p.price || 0), 0);

  // Calculate percentage change
  let momChangePercent = 0;
  if (prevTotal > 0) {
    momChangePercent = Math.round(((currentTotal - prevTotal) / prevTotal) * 100);
  }

  // Category breakdown for current month
  const categoryMap = {};
  currentPurchases.forEach((p) => {
    const cat = p.category || 'Other';
    categoryMap[cat] = (categoryMap[cat] || 0) + p.price;
  });

  // Default grocery categories if none
  const defaultCategories = ['Vegetables', 'Fruits', 'Dairy', 'Grains', 'Snacks', 'Meat', 'Pantry', 'Beverages'];
  const categoryBreakdown = Object.keys(categoryMap).map((cat) => ({
    category: cat,
    amount: categoryMap[cat],
    percentage: currentTotal > 0 ? Math.round((categoryMap[cat] / currentTotal) * 100) : 0,
  }));

  // Sort categories by spend descending
  categoryBreakdown.sort((a, b) => b.amount - a.amount);

  // Previous month snack vs current month snack
  const currentSnackSpend = currentPurchases
    .filter((p) => p.category === 'Snacks')
    .reduce((acc, p) => acc + p.price, 0);
  const prevSnackSpend = prevPurchases
    .filter((p) => p.category === 'Snacks')
    .reduce((acc, p) => acc + p.price, 0);

  // Generate actionable AI spending insights
  const insights = [];
  if (currentSnackSpend > prevSnackSpend && prevSnackSpend > 0) {
    const diffPercent = Math.round(((currentSnackSpend - prevSnackSpend) / prevSnackSpend) * 100);
    insights.push({
      title: 'Snack Spending Alert',
      message: `You spent ${diffPercent}% more on snacks this month (${currency}${currentSnackSpend} vs ${currency}${prevSnackSpend} last month).`,
      type: 'warning',
      category: 'Snacks',
    });
  } else if (currentSnackSpend > 0) {
    insights.push({
      title: 'Snack Budget Track',
      message: `Your snack spending is ${currency}${currentSnackSpend} this month.`,
      type: 'info',
      category: 'Snacks',
    });
  }

  const budgetUsagePercent = Math.round((currentTotal / (budget || 1)) * 100);
  if (budgetUsagePercent >= 80) {
    insights.push({
      title: 'Budget Alert',
      message: `You have utilized ${budgetUsagePercent}% of your monthly grocery budget (${currency}${currentTotal} of ${currency}${budget}).`,
      type: 'danger',
    });
  } else {
    insights.push({
      title: 'Budget On Track',
      message: `You've used ${budgetUsagePercent}% of your monthly budget. You have ${currency}${Math.max(0, budget - currentTotal)} remaining.`,
      type: 'success',
    });
  }

  // Month Name
  const monthName = now.toLocaleString('default', { month: 'long' });

  return {
    month: monthName,
    currentTotal,
    prevTotal,
    momChangePercent,
    budget,
    budgetUsagePercent,
    currency,
    categoryBreakdown,
    recentPurchases: currentPurchases.slice(0, 10),
    insights,
  };
};

module.exports = {
  getSpendingAnalytics,
};
