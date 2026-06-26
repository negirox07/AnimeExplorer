import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, Calendar, Trash2, X, Sparkles, Check, CheckSquare } from 'lucide-react';
import { ViewingReminder, InAppNotification, JikanAnime } from '../types';

interface RemindersDrawerProps {
  onClose: () => void;
  onSelectAnimeById: (malId: number) => void;
  // State from parent to trigger updates
  reminders: ViewingReminder[];
  onRemoveReminder: (id: string) => void;
  notifications: InAppNotification[];
  onClearNotifications: () => void;
  onMarkAllRead: () => void;
  onTriggerMockRelease: () => void;
}

export default function RemindersDrawer({
  onClose,
  onSelectAnimeById,
  reminders,
  onRemoveReminder,
  notifications,
  onClearNotifications,
  onMarkAllRead,
  onTriggerMockRelease,
}: RemindersDrawerProps) {
  const [activeTab, setActiveTab] = useState<'reminders' | 'notifications'>('reminders');

  // Request browser Notification permission
  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      try {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
          // Trigger a cute greeting notification
          new Notification('Anime Explorer', {
            body: 'Reminders and episode notifications are successfully enabled!',
            icon: '/favicon.ico',
          });
        }
      } catch (err) {
        console.error('Failed to register notification permission', err);
      }
    }
  };

  const isBrowserNotificationSupported = 'Notification' in window;
  const isNotificationGranted = isBrowserNotificationSupported && Notification.permission === 'granted';

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 220 }}
      className="fixed inset-y-0 right-0 w-full sm:w-[420px] bg-white/90 dark:bg-[#08080c]/90 backdrop-blur-xl border-l border-slate-200/85 dark:border-white/5 z-50 flex flex-col shadow-[0_0_40px_rgba(0,0,0,0.06)] dark:shadow-[0_0_50px_rgba(0,0,0,0.6)]"
      id="reminders-drawer-container"
    >
      {/* Drawer Header */}
      <div className="p-5 border-b border-slate-200/85 dark:border-white/5 flex justify-between items-center bg-slate-50/50 dark:bg-white/5">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-blue-500 dark:text-fuchsia-400" />
          <h2 className="font-sans font-extrabold text-slate-800 dark:text-slate-100 tracking-wide text-md">Alerts & Reminders</h2>
        </div>
        <button
          onClick={onClose}
          className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-100 rounded-full hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
          id="close-drawer-btn"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200/80 dark:border-white/5 bg-slate-50/80 dark:bg-[#050508]">
        <button
          onClick={() => setActiveTab('reminders')}
          className={`flex-1 py-3.5 text-xs font-sans tracking-wider uppercase border-b-2 font-bold transition-all ${
            activeTab === 'reminders'
              ? 'border-blue-500 dark:border-fuchsia-500 text-blue-600 dark:text-fuchsia-400 bg-blue-50/40 dark:bg-fuchsia-950/10'
              : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100/30 dark:hover:bg-white/5'
          }`}
          id="tab-reminders"
        >
          Viewing Sessions ({reminders.filter(r => r.active).length})
        </button>
        <button
          onClick={() => setActiveTab('notifications')}
          className={`flex-1 py-3.5 text-xs font-sans tracking-wider uppercase border-b-2 font-bold transition-all ${
            activeTab === 'notifications'
              ? 'border-blue-500 dark:border-fuchsia-500 text-blue-600 dark:text-fuchsia-400 bg-blue-50/40 dark:bg-fuchsia-950/10'
              : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100/30 dark:hover:bg-white/5'
          }`}
          id="tab-notifications"
        >
          Notifications ({notifications.filter(n => !n.read).length})
        </button>
      </div>

      {/* Drawer Body */}
      <div className="flex-grow overflow-y-auto p-5 space-y-4">
        {activeTab === 'reminders' ? (
          <div className="space-y-4 h-full flex flex-col justify-between">
            {/* List */}
            <div className="space-y-3 flex-grow">
              {reminders.length === 0 ? (
                <div className="text-center py-12 px-4 text-slate-400 dark:text-slate-500 font-sans space-y-3 animate-fade-in">
                  <Calendar className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto" />
                  <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">No upcoming viewing reminders scheduled.</p>
                  <p className="text-xs text-slate-400 dark:text-slate-600 leading-relaxed">
                    Open any Anime card details, go to "Schedule Watch" and set a day & time so you never miss a session!
                  </p>
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {reminders.map((rem) => {
                    const timeObj = new Date(rem.reminderTime);
                    const formattedTime = timeObj.toLocaleString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    });
                    const isPassed = timeObj.getTime() < Date.now();

                    return (
                      <motion.div
                        key={rem.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className={`p-4 rounded-xl border flex gap-3.5 transition-all relative group ${
                          !rem.active || isPassed
                            ? 'bg-slate-100/40 border-slate-200/60 dark:bg-white/5 dark:border-white/5 opacity-60'
                            : 'bg-white dark:bg-white/5 border-slate-200/80 dark:border-white/10 hover:border-blue-400/50 dark:hover:border-fuchsia-500/30 shadow-sm'
                        }`}
                        id={`reminder-${rem.id}`}
                      >
                        <div
                          className="w-12 h-16 rounded overflow-hidden shrink-0 cursor-pointer bg-slate-100 dark:bg-slate-950 border border-slate-200/60 dark:border-white/5"
                          onClick={() => {
                            onSelectAnimeById(rem.animeId);
                            onClose();
                          }}
                        >
                          <img src={rem.animeImage} alt={rem.animeTitle} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        </div>

                        <div className="flex-grow space-y-1.5 min-w-0">
                          <h4
                            className="font-bold text-slate-800 dark:text-slate-200 text-sm truncate hover:text-blue-500 dark:hover:text-fuchsia-400 cursor-pointer transition-colors"
                            onClick={() => {
                              onSelectAnimeById(rem.animeId);
                              onClose();
                            }}
                          >
                            {rem.animeTitle}
                          </h4>
                          <div className="flex items-center gap-1 bg-blue-50 dark:bg-fuchsia-950/40 text-blue-600 dark:text-fuchsia-300 border border-blue-200/60 dark:border-fuchsia-900/30 px-2 py-0.5 rounded text-[10px] w-fit font-semibold uppercase">
                            Episode {rem.episodeNumber}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 font-mono flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                            <span>{formattedTime}</span>
                          </div>
                        </div>

                        <button
                          onClick={() => onRemoveReminder(rem.id)}
                          className="absolute right-4 top-4 p-1.5 rounded bg-slate-50 hover:bg-slate-100 dark:bg-white/5 border border-slate-200/60 dark:border-white/5 text-slate-400 hover:text-rose-500 dark:text-slate-500 dark:hover:text-rose-400 transition-colors cursor-pointer"
                          title="Delete Reminder"
                          id={`del-reminder-${rem.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              )}
            </div>

            {/* Browser Permission Button */}
            {!isNotificationGranted && isBrowserNotificationSupported && (
              <div className="bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 p-4 rounded-xl space-y-2.5 mt-auto">
                <div className="flex gap-2">
                  <Sparkles className="w-5 h-5 text-blue-500 dark:text-fuchsia-400 shrink-0 mt-0.5 animate-pulse" />
                  <div className="space-y-0.5">
                    <h5 className="font-sans font-bold text-xs text-slate-800 dark:text-slate-200">System Push Notifications</h5>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      Enable browser-native push alerts to get notified even if you close the Anime Explorer window.
                    </p>
                  </div>
                </div>
                <button
                  onClick={requestNotificationPermission}
                  className="w-full py-2 bg-gradient-to-r from-blue-500 to-fuchsia-500 hover:opacity-95 text-white font-bold text-xs rounded-lg transition-all shadow-md cursor-pointer active:scale-98"
                >
                  Enable System Alerts
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4 h-full flex flex-col justify-between">
            {/* Notifications Feed */}
            <div className="space-y-3 flex-grow">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono tracking-widest uppercase">History Feed</span>
                <div className="flex gap-3">
                  <button
                    onClick={onMarkAllRead}
                    disabled={notifications.length === 0}
                    className="text-[10px] text-blue-600 dark:text-fuchsia-400 hover:opacity-80 font-bold transition-all disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                  >
                    Mark All Read
                  </button>
                  <button
                    onClick={onClearNotifications}
                    disabled={notifications.length === 0}
                    className="text-[10px] text-rose-500 hover:opacity-80 font-bold transition-all disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              {notifications.length === 0 ? (
                <div className="text-center py-16 px-4 text-slate-400 dark:text-slate-500 font-sans space-y-3">
                  <Bell className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto" />
                  <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">Your notifications feed is clear!</p>
                  <p className="text-xs text-slate-400 dark:text-slate-600">
                    Reminders that trigger or simulated episode release pushes will appear in this log.
                  </p>
                </div>
              ) : (
                <div className="space-y-2 max-h-[480px] overflow-y-auto pr-0.5">
                  <AnimatePresence initial={false}>
                    {notifications.map((notif) => (
                      <motion.div
                        key={notif.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className={`p-3.5 rounded-xl border flex gap-3 transition-colors ${
                          notif.read
                            ? 'bg-slate-100/40 border-slate-200/60 dark:bg-white/5 dark:border-white/5 opacity-60'
                            : 'bg-white dark:bg-white/5 border-slate-200/80 dark:border-white/10 hover:border-blue-400/30'
                        }`}
                        id={`notification-${notif.id}`}
                      >
                        {notif.animeImage && (
                          <div
                            className="w-10 h-14 rounded overflow-hidden shrink-0 cursor-pointer bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-white/5"
                            onClick={() => {
                              if (notif.animeId) {
                                onSelectAnimeById(notif.animeId);
                                onClose();
                              }
                            }}
                          >
                            <img src={notif.animeImage} alt="Cover" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          </div>
                        )}

                        <div className="flex-grow space-y-1 min-w-0">
                          <div className="flex justify-between items-start gap-1">
                            <span className="font-bold text-slate-800 dark:text-slate-200 text-xs truncate">
                              {notif.title}
                            </span>
                            {!notif.read && (
                              <span className="w-2 h-2 rounded-full bg-blue-500 dark:bg-fuchsia-500 filter drop-shadow-[0_0_3px_rgba(236,72,153,0.8)] shrink-0 mt-1" />
                            )}
                          </div>
                          <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">{notif.message}</p>
                          <span className="text-[9px] text-slate-400 dark:text-slate-500 font-mono block">
                            {new Date(notif.date).toLocaleTimeString(undefined, {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {/* Simulated Push Release Interactive Banner */}
            <div className="bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 p-4 rounded-xl space-y-2.5 mt-auto">
              <div className="flex gap-2">
                <Sparkles className="w-5 h-5 text-blue-500 dark:text-indigo-400 shrink-0 mt-0.5 animate-pulse" />
                <div className="space-y-0.5">
                  <h5 className="font-sans font-bold text-xs text-slate-800 dark:text-slate-200">Episode Release Simulator</h5>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    Instantly simulate a push notification for a newly released seasonal episode!
                  </p>
                </div>
              </div>
              <button
                onClick={onTriggerMockRelease}
                className="w-full py-2 bg-white hover:bg-slate-50 dark:bg-[#050508] dark:hover:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-lg transition-all shadow-sm cursor-pointer active:scale-98 flex items-center justify-center gap-1.5"
                id="simulate-push-btn"
              >
                <span>Trigger Episode Release Alert 🚀</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
