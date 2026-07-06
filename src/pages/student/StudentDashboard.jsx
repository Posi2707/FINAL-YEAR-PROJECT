import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { getStudentBookings, getStudentAllocations } from '../../services/hostelService';
import { getStudentComplaints } from '../../services/complaintService';
import { getStudentAttendance } from '../../services/attendanceService';
import { getUserNotifications } from '../../services/notificationService';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import NotificationPanel from '../../components/NotificationPanel';
import {
    PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts';
import {
    BedDouble, ClipboardList, AlertCircle,
    CalendarDays, Bell, ChevronRight, CheckCircle2, XCircle, Info, Home, TrendingUp, Inbox,
    UserCheck, UserX, Percent
} from 'lucide-react';

const StatCard = ({ label, value, icon: Icon, bg, color, loading, to }) => {
    const defaultBg = bg || 'bg-white border border-gray-200 shadow-sm';
    const textColor = color || 'text-[#1B3A6B]';
    const labelColor = color ? 'text-white/90' : 'text-gray-500';

    const inner = (
        <div className={`rounded-xl p-6 hover:shadow-md transition-all duration-300 relative overflow-hidden group ${defaultBg}`}>
            {bg && <div className="absolute -right-6 -top-6 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover:bg-white/20 transition-all" />}

            <div className="flex justify-between items-start mb-4 relative z-10">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${bg ? 'bg-white/20 text-white shadow-inner' : 'bg-gray-50 text-gray-700 border border-gray-100'}`}>
                    <Icon className="w-5 h-5" strokeWidth={2.5} />
                </div>
                {to && (
                    <ChevronRight className={`w-5 h-5 ${bg ? 'text-white/70' : 'text-gray-400'}`} />
                )}
            </div>

            <div className="relative z-10">
                <p className={`text-sm font-semibold mb-1 ${labelColor}`}>{label}</p>
                {loading
                    ? <div className="animate-pulse bg-black/10 h-8 w-16 rounded mt-1" />
                    : <p className={`text-2xl font-bold tracking-tight ${textColor}`}>{value}</p>}
            </div>
        </div>
    );
    return to ? <Link to={to} className="block">{inner}</Link> : inner;
};

const QuickCard = ({ to, icon: Icon, label, desc, bgClass, iconClass }) => (
    <Link to={to} className="bg-white rounded-xl border border-gray-200 p-5 hover:border-gray-300 hover:shadow-sm transition-all duration-200 flex items-center gap-4">
        <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${bgClass} ${iconClass}`}>
            <Icon className="w-6 h-6" strokeWidth={2} />
        </div>
        <div>
            <p className="font-bold text-gray-900 text-sm mb-0.5 font-heading text-[#1B3A6B]">{label}</p>
            <p className="text-gray-500 text-xs font-body">{desc}</p>
        </div>
        <ChevronRight className="w-4 h-4 text-gray-300 ml-auto" />
    </Link>
);

const StudentDashboard = () => {
    const { currentUser, userData } = useAuth();
    const [booking, setBooking] = useState(null);
    const [allocation, setAllocation] = useState(null);
    const [complaints, setComplaints] = useState([]);
    const [attendance, setAttendance] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [showNotifs, setShowNotifs] = useState(false);
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        if (!currentUser?.uid) return;
        setLoading(true);
        try {
            const safeFetch = async (promise, defaultValue) => {
                try {
                    return await promise;
                } catch (err) {
                    console.error('StudentDashboard fetch error:', err);
                    return defaultValue;
                }
            };

            const [books, allocs, comps, att, notifs] = await Promise.all([
                safeFetch(getStudentBookings(currentUser.uid), []),
                safeFetch(getStudentAllocations(currentUser.uid), []),
                safeFetch(getStudentComplaints(currentUser.uid), []),
                safeFetch(getStudentAttendance(currentUser.uid), []),
                safeFetch(getUserNotifications(currentUser.uid), []),
            ]);

            // Use the most recent booking
            setBooking(books[0] || null);
            // Use the active allocation
            setAllocation(allocs.find(a => a.status === 'active') || null);
            setComplaints(comps);
            setAttendance(att);
            setNotifications(notifs);
        } catch (e) {
            console.error('StudentDashboard load error:', e);
        } finally {
            setLoading(false);
        }
    }, [currentUser?.uid]);

    useEffect(() => { load(); }, [load]);

    const unread = notifications.filter(n => !n.read).length;
    const presentCount = attendance.filter(a => a.status === 'present').length;
    const absentCount = attendance.length - presentCount;
    const attendanceRate = attendance.length > 0 ? Math.round((presentCount / attendance.length) * 100) : 0;

    const attendData = [
        { name: 'Present', value: presentCount, color: '#10B981' },
        { name: 'Absent', value: absentCount, color: '#F43F5E' },
    ];

    const complaintStats = [
        { name: 'Pending',     count: complaints.filter(c => c.status === 'pending').length,     color: '#F59E0B' },
        { name: 'Resolved',    count: complaints.filter(c => c.status === 'resolved').length,    color: '#10B981' },
        { name: 'In Progress', count: complaints.filter(c => c.status === 'in-progress').length, color: '#3B82F6' },
    ];

    const bookingStatus = booking?.status || null;
    const bookingBannerStyle = {
        approved: { bg: 'bg-emerald-50 border-emerald-200 text-emerald-800', icon: CheckCircle2, msg: 'Room Approved and Allocated' },
        pending:  { bg: 'bg-amber-50 border-amber-200 text-amber-800',       icon: Info,         msg: 'Booking Pending Review' },
        declined: { bg: 'bg-rose-50 border-rose-200 text-rose-800',          icon: XCircle,      msg: 'Booking Declined' },
    };
    const bb = bookingBannerStyle[bookingStatus];

    const bookingValue = bookingStatus
        ? bookingStatus.charAt(0).toUpperCase() + bookingStatus.slice(1)
        : 'None';

    const cards = [
        { to: '/student/book-room',        icon: BedDouble,     label: 'Book a Room',      desc: 'Browse and request available rooms', bgClass: 'bg-blue-50',    iconClass: 'text-blue-600' },
        { to: '/student/my-booking',       icon: ClipboardList, label: 'My Booking',       desc: 'View your current booking status',   bgClass: 'bg-indigo-50',  iconClass: 'text-indigo-600' },
        { to: '/student/submit-complaint', icon: AlertCircle,   label: 'Submit Complaint', desc: 'Report a hostel issue to warden',    bgClass: 'bg-rose-50',    iconClass: 'text-rose-600' },
        { to: '/student/my-attendance',    icon: CalendarDays,  label: 'Attendance',       desc: 'View your bed-check history',        bgClass: 'bg-emerald-50', iconClass: 'text-emerald-600' },
    ];

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            <Topbar onNotifClick={() => setShowNotifs(true)} unreadCount={unread} />
            <Sidebar />

            <main className="pt-[70px] pl-64 p-8 transition-all duration-300">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-gray-900 mb-1 font-heading">Student Dashboard</h1>
                    <p className="text-gray-500 text-sm font-body">Welcome back, {userData?.name?.split(' ')[0] || 'Student'}</p>
                </div>

                {/* Stats row */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                    <StatCard label="Booking Status"  value={bookingValue}                     icon={BedDouble}     bg=""                    color=""             loading={loading} to="/student/my-booking" />
                    <StatCard label="Attendance"       value={`${presentCount}/${attendance.length}`} icon={CalendarDays}  bg="bg-emerald-500"     color="text-white"   loading={loading} to="/student/my-attendance" />
                    <StatCard label="Notifications"   value={unread}                           icon={Bell}          bg="bg-amber-500"        color="text-white"   loading={loading} />
                    <StatCard label="Complaints"      value={complaints.length}                icon={AlertCircle}   bg="bg-rose-500"         color="text-white"   loading={loading} to="/student/my-complaints" />
                </div>

                {/* Booking / allocation banner */}
                {!loading && bb && (
                    <div className={`rounded-2xl border-2 px-8 py-6 mb-10 flex items-center gap-6 shadow-sm ${bb.bg}`}>
                        <div className="p-4 bg-white/40 rounded-2xl">
                            <bb.icon className="w-10 h-10 flex-shrink-0" />
                        </div>
                        <div>
                            <p className="font-bold text-xl font-heading">{bb.msg}</p>
                            <p className="text-sm opacity-90 mt-1 font-body">
                                {allocation
                                    ? `Room ${allocation.room_number} · ${allocation.hostel_name}`
                                    : booking?.room_number
                                        ? `Room ${booking.room_number} · ${booking.hostel_name}`
                                        : 'Awaiting warden decision'}
                            </p>
                        </div>
                        {allocation && (
                            <div className="ml-auto flex flex-col items-end gap-1">
                                <span className="text-xs font-bold uppercase tracking-wider opacity-70">Matric No.</span>
                                <span className="font-bold text-lg">{allocation.matric_number || userData?.matric_number || '—'}</span>
                            </div>
                        )}
                    </div>
                )}

                {!loading && !booking && (
                    <div className="rounded-2xl border border-gray-200 bg-white px-8 py-6 mb-10 flex items-center gap-6 shadow-sm">
                        <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 flex-shrink-0">
                            <Home className="w-7 h-7" />
                        </div>
                        <div>
                            <p className="font-bold text-xl text-gray-900 font-heading">No room booked yet</p>
                            <p className="text-sm text-gray-500 mt-1 font-body">Use <strong>Book a Room</strong> below to submit your first request.</p>
                        </div>
                        <Link to="/student/book-room" className="ml-auto bg-[#1B3A6B] hover:bg-[#152d53] text-white text-sm font-bold px-6 py-2.5 rounded-xl transition-colors shadow-sm">
                            Book Now →
                        </Link>
                    </div>
                )}

                {/* Attendance summary strip */}
                {!loading && attendance.length > 0 && (
                    <div className="grid grid-cols-3 gap-4 mb-10">
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">
                            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl"><UserCheck className="w-6 h-6" /></div>
                            <div>
                                <p className="text-2xl font-bold text-emerald-600 font-heading">{presentCount}</p>
                                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Times Present</p>
                            </div>
                        </div>
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">
                            <div className="p-3 bg-rose-50 text-rose-600 rounded-xl"><UserX className="w-6 h-6" /></div>
                            <div>
                                <p className="text-2xl font-bold text-rose-600 font-heading">{absentCount}</p>
                                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Times Absent</p>
                            </div>
                        </div>
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">
                            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl"><Percent className="w-6 h-6" /></div>
                            <div>
                                <p className="text-2xl font-bold text-blue-600 font-heading">{attendanceRate}%</p>
                                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Overall Rate</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Charts row */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
                    {/* Attendance Analysis */}
                    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="font-bold text-gray-900 font-heading">Attendance Analysis</h2>
                            <TrendingUp className="w-5 h-5 text-gray-400" />
                        </div>
                        {!loading && attendance.length > 0 ? (
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={attendData}
                                            innerRadius={60}
                                            outerRadius={80}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {attendData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                        <Legend verticalAlign="bottom" height={36} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        ) : loading ? (
                            <div className="h-64 flex items-center justify-center">
                                <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                                <Inbox className="w-12 h-12 mb-2 text-gray-200" />
                                <p className="text-sm">No records yet</p>
                                <p className="text-xs text-gray-300 mt-1">Your attendance will appear here once the warden records it</p>
                            </div>
                        )}
                    </div>

                    {/* Complaints Overview */}
                    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 lg:col-span-2">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="font-bold text-gray-900 font-heading">Complaints Overview</h2>
                            <AlertCircle className="w-5 h-5 text-gray-400" />
                        </div>
                        {!loading && complaints.length > 0 ? (
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={complaintStats}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} />
                                        <YAxis axisLine={false} tickLine={false} allowDecimals={false} />
                                        <Tooltip
                                            cursor={{ fill: 'transparent' }}
                                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                        />
                                        <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                                            {complaintStats.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        ) : loading ? (
                            <div className="h-64 flex items-center justify-center">
                                <div className="w-8 h-8 border-4 border-rose-400 border-t-transparent rounded-full animate-spin" />
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                                <Inbox className="w-12 h-12 mb-2 text-gray-200" />
                                <p className="text-sm">No complaints submitted</p>
                                <Link to="/student/submit-complaint" className="mt-3 text-xs text-[#1B3A6B] font-bold hover:underline">
                                    Submit a complaint →
                                </Link>
                            </div>
                        )}
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden mb-8">
                    <div className="px-8 py-6 border-b border-gray-100">
                        <h2 className="font-bold text-xl text-[#1B3A6B] font-heading">Quick Actions</h2>
                    </div>
                    <div className="p-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {cards.map(c => <QuickCard key={c.to} {...c} />)}
                        </div>
                    </div>
                </div>
            </main>

            {showNotifs && <NotificationPanel notifications={notifications} onClose={() => setShowNotifs(false)} onRefresh={load} />}
        </div>
    );
};

export default StudentDashboard;
