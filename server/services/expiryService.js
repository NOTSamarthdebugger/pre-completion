const PantryItem = require('../models/PantryItem');
const { getDaysUntilExpiry, getExpiryStatus, getExpiryBadgeInfo } = require('../utils/dateUtils');

const getExpiringPantryItems = async (userId, withinDays = 3) => {
  const items = await PantryItem.find({ userId }).sort({ expiryDate: 1 });

  return items
    .map((item) => {
      const info = getExpiryBadgeInfo(item.expiryDate);
      return {
        ...item.toObject(),
        daysUntilExpiry: info.days,
        expiryStatus: info.status,
        expiryLabel: info.label,
      };
    })
    .filter((item) => item.daysUntilExpiry <= withinDays);
};

module.exports = {
  getExpiringPantryItems,
};
