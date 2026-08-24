/**
 * Date utility functions for expiry calculations
 */

const getDaysUntilExpiry = (expiryDate) => {
  if (!expiryDate) return 999;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(expiryDate);
  target.setHours(0, 0, 0, 0);

  const diffTime = target.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

const getExpiryStatus = (expiryDate) => {
  const days = getDaysUntilExpiry(expiryDate);
  if (days < 0) return 'expired';
  if (days <= 1) return 'critical';
  if (days <= 3) return 'expiring_soon';
  return 'safe';
};

const getExpiryBadgeInfo = (expiryDate) => {
  const days = getDaysUntilExpiry(expiryDate);
  const status = getExpiryStatus(expiryDate);

  let label = '';
  if (days < 0) {
    label = `Expired ${Math.abs(days)}d ago`;
  } else if (days === 0) {
    label = 'Expires today';
  } else if (days === 1) {
    label = 'Expires tomorrow';
  } else {
    label = `Expires in ${days} days`;
  }

  return { days, status, label };
};

module.exports = {
  getDaysUntilExpiry,
  getExpiryStatus,
  getExpiryBadgeInfo,
};
