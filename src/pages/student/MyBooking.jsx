import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { getStudentBookings } from '../../services/hostelService';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import { Home, Clock, CheckCircle2, XCircle, Info, Inbox, ClipboardList } from 'lucide-react';

const statusConfig = {
    pending: { label: 'Pending', color: 'bg-amber-50 text-amber-700 border-amber-100', icon: Clock, desc: 'Your booking request is currently under review.' },
    approved: { label: 'Approved', color: 'bg-emerald-50 text-emerald-800 border-emerald-100', icon: CheckCircle2, desc: 'Your room booking has been successfully approved.' },
    declined: { label: 'Declined', color: 'bg-rose-50 text-rose-800 border-rose-100', icon: XCircle, desc: 'Your booking was declined. Please contact the warden for details.' },
};

const MyBooking = () => {
    const { currentUser } = useAuth();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getStudentBookings(currentUser.uid)
            .then(setBookings)
            .catch(console.error)
            .finally(() => setLoading(false));
    }, [currentUser.uid]);

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            <Topbar />
            <Sidebar />
            <main className="pt-[70px] pl-64 p-8 transition-all duration-300">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-gray-900 mb-1 font-heading">My Booking</h1>
                    <p className="text-gray-500 text-sm font-body">View your room booking status and details</p>
                </div>

                {loading ? (
                    <div className="flex justify-center py-16"><div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>
                ) : bookings.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-16 text-center">
                        <Home className="w-16 h-16 mx-auto mb-4 text-gray-200" />
                        <h2 className="text-xl font-bold text-gray-800 mb-2 font-heading">No Booking Yet</h2>
                        <p className="text-gray-500 mb-6 font-body">You haven't made any room booking requests yet.</p>
                        <Link to="/student/book-room" className="bg-[#1B3A6B] hover:bg-[#152d53] text-white font-bold px-8 py-3 rounded-xl transition-all duration-200 shadow-md inline-flex items-center gap-2">
                             Book a Room Now
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-5">
                        {bookings.map(b => {
                            const cfg = statusConfig[b.status] || statusConfig.pending;
                            const StatusIcon = cfg.icon;
                            return (
                                <div key={b.id} className={`bg-white rounded-2xl border-2 shadow-sm overflow-hidden transition-all duration-300 ${cfg.color.split(' ')[2]} border-opacity-50`}>
                                    <div className="p-8">
                                        <div className="flex items-start justify-between flex-wrap gap-6">
                                            <div className="flex gap-5">
                                                <div className={`p-4 rounded-2xl ${cfg.color.split(' ')[0]} ${cfg.color.split(' ')[1]} h-fit`}>
                                                    <Home className="w-8 h-8" />
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-3 mb-1">
                                                        <h2 className="text-2xl font-bold text-gray-900 font-heading">Room {b.room_number}</h2>
                                                        <span className="text-sm bg-gray-100 text-gray-600 px-3 py-1 rounded-full font-semibold">{b.room_type}</span>
                                                    </div>
                                                    <p className="text-lg font-semibold text-gray-700 mb-3">{b.hostel_name}</p>
                                                    <p className="text-sm text-gray-500 font-body flex items-center gap-2">
                                                        <Info className="w-4 h-4" /> {cfg.desc}
                                                    </p>
                                                </div>
                                            </div>
                                            <span className={`text-sm font-bold px-6 py-2 rounded-full border-2 flex items-center gap-2 capitalize ${cfg.color}`}>
                                                <StatusIcon className="w-4 h-4" />
                                                {cfg.label}
                                            </span>
                                        </div>
                                        <div className="mt-8 pt-6 border-t border-gray-100 flex items-center justify-between text-xs font-semibold text-gray-400">
                                            <div className="flex gap-6">
                                                <span>REQUESTED: {b.created_at?.toDate?.()?.toLocaleDateString() || '—'}</span>
                                                {b.updated_at && <span>LAST UPDATED: {b.updated_at.toDate?.()?.toLocaleDateString()}</span>}
                                            </div>
                                            <span className="uppercase tracking-widest">Dominion University Hostel System</span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
};

export default MyBooking;
