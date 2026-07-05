import { markAllAsRead } from '../services/notificationService';
import { useAuth } from '../contexts/AuthContext';

const typeIcon = { booking: '🛏️', complaint: '📣', attendance: '📅', info: 'ℹ️' };
const typeBg = { booking: 'bg-blue-50 border-blue-200', complaint: 'bg-red-50 border-red-200', attendance: 'bg-green-50 border-green-200', info: 'bg-gray-50 border-gray-200' };

const NotificationPanel = ({ notifications, onClose, onRefresh }) => {
    const { currentUser } = useAuth();

    const handleMarkAll = async () => {
        await markAllAsRead(currentUser.uid);
        onRefresh();
    };

    const formatTime = (ts) => {
        if (!ts) return '';
        const date = ts.toDate ? ts.toDate() : new Date(ts);
        const diff = Date.now() - date.getTime();
        const mins = Math.floor(diff / 60000);
        if (mins < 1) return 'Just now';
        if (mins < 60) return `${mins}m ago`;
        const hrs = Math.floor(mins / 60);
        if (hrs < 24) return `${hrs}h ago`;
        return date.toLocaleDateString();
    };

    return (
        <div className="fixed inset-0 z-50 flex">
            {/* Backdrop */}
            <div className="flex-1 bg-black/30" onClick={onClose} />

            {/* Panel */}
            <div className="w-96 bg-white h-full shadow-2xl flex flex-col animate-slide-in">
                <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 bg-slate-900">
                    <h2 className="text-white font-bold text-lg">🔔 Notifications</h2>
                    <div className="flex items-center gap-3">
                        {notifications.some(n => !n.read) && (
                            <button onClick={handleMarkAll} className="text-blue-300 hover:text-blue-100 text-xs font-medium">
                                Mark all read
                            </button>
                        )}
                        <button onClick={onClose} className="text-slate-400 hover:text-white text-xl leading-none">✕</button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto">
                    {notifications.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-gray-400">
                            <span className="text-5xl mb-3">🔕</span>
                            <p className="font-medium">No notifications yet</p>
                        </div>
                    ) : (
                        notifications.map(n => (
                            <div
                                key={n.id}
                                className={`flex gap-3 px-5 py-4 border-b border-gray-100 ${n.read ? 'opacity-60' : ''} ${typeBg[n.type] || 'bg-white'}`}
                            >
                                <span className="text-2xl mt-0.5">{typeIcon[n.type] || 'ℹ️'}</span>
                                <div className="flex-1 min-w-0">
                                    <p className={`text-sm ${n.read ? 'text-gray-500' : 'text-gray-800 font-medium'}`}>{n.message}</p>
                                    <p className="text-xs text-gray-400 mt-1">{formatTime(n.created_at)}</p>
                                </div>
                                {!n.read && <div className="w-2 h-2 rounded-full bg-blue-500 mt-2 flex-shrink-0" />}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default NotificationPanel;
