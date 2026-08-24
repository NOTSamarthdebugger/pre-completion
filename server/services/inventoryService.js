const PantryItem = require('../models/PantryItem');
const { getDaysUntilExpiry, getExpiryStatus } = require('../utils/dateUtils');

const getPantrySummary = async (userId) => {
  const items = await PantryItem.find({ userId });

  let totalItems = items.length;
  let expiringSoonCount = 0;
  let runningLowCount = 0;
  let expiredCount = 0;
  let criticalCount = 0;

  const enrichedItems = items.map((item) => {
    const days = getDaysUntilExpiry(item.expiryDate);
    const expiryStatus = getExpiryStatus(item.expiryDate);
    const isLowStock = item.quantity <= item.minimumQuantity;

    if (expiryStatus === 'expired') expiredCount++;
    if (expiryStatus === 'critical') criticalCount++;
    if (expiryStatus === 'expiring_soon' || expiryStatus === 'critical') expiringSoonCount++;
    if (isLowStock) runningLowCount++;

    return {
      ...item.toObject(),
      daysUntilExpiry: days,
      expiryStatus,
      isLowStock,
    };
  });

  return {
    totalItems,
    expiringSoonCount,
    criticalCount,
    runningLowCount,
    expiredCount,
    items: enrichedItems,
  };
};

const getLowStockItems = async (userId) => {
  const items = await PantryItem.find({ userId });
  return items.filter((item) => item.quantity <= item.minimumQuantity);
};

module.exports = {
  getPantrySummary,
  getLowStockItems,
};
