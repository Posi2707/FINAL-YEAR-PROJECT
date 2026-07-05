import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getAllBookingRequests, updateBookingStatus } from '../../services/hostelService';
import { sendNotification } from '../../services/notificationService';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import { ClipboardList, CheckCircle2, XCircle, Inbox } from 'lucide-react';

const statusConfig = {
    pending: { label: 'Pending', color: 'bg-yellow-100 text-yellow-700' },
    approved: { label: 'Approved', color: 'bg-green-100 text-green-700' },
    declined: { label: 'Declined', color: 'bg-red-100 text-red-700' },
};

const BookingRequests = () => {
    const { currentUser } = useAuth();
    const [bookings, setBookings] = useState([]);
    const [filter, setFilter] = useState('all');
    const [loading, setLoading] = useState(true);
    const [actionId, setActionId] = useState(null);

    const load = () => getAllBookingRequests().then(setBookings).catch(console.error).finally(() => setLoading(false));
    useEffect(() => { load(); }, []);

    const handleAction = async (booking, status) => {
        setActionId(booking.id);
        try {
            await updateBookingStatus(booking.id, status, booking.room_id);
            const msg = status === 'approved'
                ? `Your booking for Room ${booking.room_number} (${booking.hostel_name}) has been APPROVED.`
                : `Your booking for Room ${booking.room_number} has been declined. Please try another room.`;
            await sendNotification(booking.student_id, msg, 'booking');
            load();
        } catch (e) { console.error(e); }
        finally { setActionId(null); }
    };

    const filtered = filter === 'all' ? bookings : bookings.filter(b => b.status === filter);

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            <Topbar />
            <Sidebar />
            <main className="pt-[70px] pl-64 p-8 transition-all duration-300">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-900 mb-1 font-heading">Booking Requests</h1>
                    <p className="text-gray-500 text-sm font-body">Review and manage student room booking requests</p>
                </div>

                {/* Filter tabs */}
                <div className="flex gap-2 mb-6">
                    {['all', 'pending', 'approved', 'declined'].map(f => (
                        <button key={f} onClick={() => setFilter(f)}
                            className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize transition ${filter === f ? 'bg-slate-800 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                            {f}
                            <span className="ml-1.5 text-xs opacity-70">
                                ({f === 'all' ? bookings.length : bookings.filter(b => b.status === f).length})
                            </span>
                        </button>
                    ))}
                </div>

                {loading ? (
                    <div className="flex justify-center py-16"><div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>
                ) : filtered.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-16 text-center text-gray-400">
                        <Inbox className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                        <p className="font-medium">No {filter !== 'all' ? filter : ''} booking requests found.</p>
                    </div>
                ) : (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50 border-b border-gray-200 font-heading">
                                <tr>
                                    {['Student', 'Room', 'Hostel', 'Type', 'Date', 'Status', 'Actions'].map(h => (
                                        <th key={h} className="text-left px-5 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wide">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 font-body">
                                {filtered.map(b => {
                                    const cfg = statusConfig[b.status] || statusConfig.pending;
                                    return (
                                        <tr key={b.id} className="hover:bg-gray-50 transition">
                                            <td className="px-5 py-4">
                                                <p className="font-semibold text-gray-900">{b.student_name}</p>
                                                <p className="text-xs text-gray-400">{b.student_email}</p>
                                            </td>
                                            <td className="px-5 py-4 font-medium text-gray-800">Room {b.room_number}</td>
                                            <td className="px-5 py-4 text-gray-600">{b.hostel_name}</td>
                                            <td className="px-5 py-4 capitalize text-gray-600">{b.room_type}</td>
                                            <td className="px-5 py-4 text-gray-500 text-xs">{b.created_at?.toDate?.()?.toLocaleDateString() || '—'}</td>
                                            <td className="px-5 py-4">
                                                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${cfg.color}`}>{cfg.label}</span>
                                            </td>
                                            <td className="px-5 py-4">
                                                {b.status === 'pending' && (
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => handleAction(b, 'approved')}
                                                            disabled={actionId === b.id}
                                                            className="flex items-center gap-1.5 text-xs bg-green-500 hover:bg-green-600 text-white font-medium px-3 py-1.5 rounded-lg transition disabled:opacity-50">
                                                            <CheckCircle2 className="w-3 h-3" /> Approve
                                                        </button>
                                                        <button
                                                            onClick={() => handleAction(b, 'declined')}
                                                            disabled={actionId === b.id}
                                                            className="flex items-center gap-1.5 text-xs bg-red-500 hover:bg-red-600 text-white font-medium px-3 py-1.5 rounded-lg transition disabled:opacity-50">
                                                            <XCircle className="w-3 h-3" /> Decline
                                                        </button>
                                                    </div>
                                                )}
                                                {b.status !== 'pending' && <span className="text-gray-400 text-xs italic">No actions available</span>}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </main>
        </div>
    );
};

export default BookingRequests;
