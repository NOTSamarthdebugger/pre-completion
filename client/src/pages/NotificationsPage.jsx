import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { notificationApi } from '../services/notificationApi';
import { useToast } from '../context/ToastContext';
import {
  Bell,
  CheckCheck,
  AlertTriangle,
  Sparkles,
  TrendingDown,
  PieChart,
  ArrowRight,
} from 'lucide-react';
import Button from '../components/common/Button';

const NotificationsPage = () => {
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await notificationApi.getNotifications();
      if (res.success) {
        setNotifications(res.data);
      }
    } catch (err) {
      addToast(err.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await notificationApi.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      addToast('All notifications marked as read', 'success');
    } catch (err) {
      addToast(err.message, 'danger');
    }
  };

  const handleNotificationClick = async (notif) => {
    try {
      if (!notif.read) {
        await notificationApi.markAsRead(notif._id);
        setNotifications((prev) =>
          prev.map((n) => (n._id === notif._id ? { ...n, read: true } : n))
        );
      }
      if (notif.actionLink) {
        navigate(notif.actionLink);
      }
    } catch (err) {
      // ignore
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'expiry':
        return <AlertTriangle className="w-4 h-4 text-amber-600" />;
      case 'low_stock':
        return <TrendingDown className="w-4 h-4 text-rose-600" />;
      case 'ai_recommendation':
        return <Sparkles className="w-4 h-4 text-violet-600" />;
      case 'spending':
        return <PieChart className="w-4 h-4 text-emerald-600" />;
      default:
        return <Bell className="w-4 h-4 text-slate-600" />;
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Notifications & Alerts</h2>
          <p className="text-xs text-slate-500">Pantry expiry alerts, low stock reminders, and AI updates</p>
        </div>

        {notifications.some((n) => !n.read) && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleMarkAllRead}
            icon={CheckCheck}
            className="w-full sm:w-auto"
          >
            Mark All as Read
          </Button>
        )}
      </div>

      {/* Notifications List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-20 bg-white rounded-3xl p-4 shadow-soft border border-slate-100 animate-pulse" />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-slate-200 p-8 shadow-soft">
          <Bell className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-900">All caught up!</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            You don't have any pending alerts. We'll notify you when items near their expiry or need restocking.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notif) => {
            const timeAgo = new Date(notif.createdAt).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <div
                key={notif._id}
                onClick={() => handleNotificationClick(notif)}
                className={`group p-4 rounded-3xl border transition-all duration-200 flex items-center justify-between gap-4 cursor-pointer ${
                  notif.read
                    ? 'bg-white border-slate-100 opacity-75'
                    : 'bg-emerald-50/30 border-emerald-200/80 shadow-soft font-semibold'
                }`}
              >
                <div className="flex items-start space-x-3.5">
                  <span className="p-2.5 rounded-2xl bg-white shadow-2xs border border-slate-100 flex-shrink-0 mt-0.5">
                    {getNotificationIcon(notif.type)}
                  </span>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="text-xs font-bold text-slate-900">{notif.title}</h4>
                      {!notif.read && (
                        <span className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-slate-600 font-normal mt-0.5 leading-relaxed">
                      {notif.message}
                    </p>
                    <span className="text-[10px] text-slate-400 font-normal mt-1 block">
                      {timeAgo}
                    </span>
                  </div>
                </div>

                <div className="p-2 rounded-xl text-slate-400 group-hover:text-emerald-600 group-hover:bg-emerald-50 transition-colors flex-shrink-0">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
