import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { getAllRooms, getAllBookingRequests } from '../../services/hostelService';
import { getAllComplaints } from '../../services/complaintService';
import { getUserNotifications } from '../../services/notificationService';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import NotificationPanel from '../../components/NotificationPanel';
import { 
    PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, AreaChart, Area
} from 'recharts';
import { 
    BedDouble, CheckCircle2, ClipboardList, 
    AlertCircle, CalendarDays, ChevronRight, LayoutDashboard, Inbox, Users, TrendingUp
} from 'lucide-react';

const StatCard = ({ label, value, icon: Icon, bg, color, loading, to }) => {
    const defaultBg = bg || 'bg-white border border-gray-200 shadow-sm';
    const textColor = color || 'text-[#1B3A6B]';
    const labelColor = color ? 'text-white/90' : 'text-gray-500';
    
    const inner = (
        <div className={`rounded-2xl p-6 hover:shadow-md transition-all duration-300 relative overflow-hidden group ${defaultBg}`}>
            {bg && <div className="absolute -right-6 -top-6 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover:bg-white/20 transition-all"></div>}
            
            <div className="flex justify-between items-start mb-4 relative z-10">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${bg ? 'bg-white/20 text-white shadow-inner' : 'bg-gray-50 text-gray-700 border border-gray-100'}`}>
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
                    : <p className={`text-3xl font-extrabold tracking-tight ${textColor}`}>{value}</p>}
            </div>
        </div>
    );
    return to ? <Link to={to} className="block">{inner}</Link> : inner;
};

const QuickCard = ({ to, icon: Icon, label, desc, bgClass, iconClass, badge }) => (
    <Link to={to} className="bg-white rounded-2xl border border-gray-200 p-6 hover:border-blue-300 hover:shadow-md transition-all duration-300 flex items-center gap-5 relative group">
        <div className={`w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110 ${bgClass} ${iconClass}`}>
            <Icon className="w-7 h-7" strokeWidth={2} />
        </div>
        <div className="flex-1">
            <div className="flex items-center gap-3 mb-1">
                <p className="font-bold text-gray-900 text-base font-heading">{label}</p>
                {badge > 0 && <span className="bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse">{badge}</span>}
            </div>
            <p className="text-gray-500 text-xs font-body">{desc}</p>
        </div>
        <ChevronRight className="w-5 h-5 text-gray-300 ml-auto group-hover:text-blue-500 transition-colors" />
    </Link>
);

const WardenDashboard = () => {
    const { currentUser } = useAuth();
    const [data, setData] = useState({ rooms: [], bookings: [], complaints: [] });
    const [notifications, setNotifications] = useState([]);
    const [showNotifs, setShowNotifs] = useState(false);
    const [loading, setLoading] = useState(true);

    const load = async () => {
        try {
            const safeFetch = async (promise, defaultValue) => {
                try {
                    return await promise;
                } catch (err) {
                    console.error("WardenDashboard fetch component error:", err);
                    return defaultValue;
                }
            };
            const [rooms, bookings, complaints, notifs] = await Promise.all([
                safeFetch(getAllRooms(), []),
                safeFetch(getAllBookingRequests(), []),
                safeFetch(getAllComplaints(), []),
                safeFetch(getUserNotifications(currentUser.uid), []),
            ]);
            setData({ rooms, bookings, complaints });
            setNotifications(notifs);
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    };

    useEffect(() => { load(); }, []);
    const unread = notifications.filter(n => !n.read).length;

    // Analytics Data
    const roomOccupancy = [
        { name: 'Available', value: data.rooms.filter(r => r.is_available).length, color: '#10B981' },
        { name: 'Occupied', value: data.rooms.filter(r => !r.is_available).length, color: '#F43F5E' },
    ];

    const bookingStats = [
        { name: 'Pending', count: data.bookings.filter(b => b.status === 'pending').length, color: '#F59E0B' },
        { name: 'Approved', count: data.bookings.filter(b => b.status === 'approved').length, color: '#10B981' },
        { name: 'Declined', count: data.bookings.filter(b => b.status === 'declined').length, color: '#EF4444' },
    ];

    const complaintDistribution = [
        { name: 'Pending', value: data.complaints.filter(c => c.status === 'pending').length, color: '#F59E0B' },
        { name: 'In Progress', value: data.complaints.filter(c => c.status === 'in-progress').length, color: '#3B82F6' },
        { name: 'Resolved', value: data.complaints.filter(c => c.status === 'resolved').length, color: '#10B981' },
    ];

    const quickActions = [
        { to: '/warden/booking-requests', icon: ClipboardList, label: 'Booking Requests', desc: 'Approve or decline room bookings', bgClass: 'bg-amber-50', iconClass: 'text-amber-600', badge: data.bookings.filter(b => b.status === 'pending').length },
        { to: '/warden/manage-rooms',     icon: BedDouble,     label: 'Manage Rooms',     desc: 'Add hostels, toggle availability',   bgClass: 'bg-blue-50', iconClass: 'text-blue-600' },
        { to: '/warden/attendance',       icon: CalendarDays,  label: 'Attendance',       desc: 'Mark daily bed-check attendance',    bgClass: 'bg-emerald-50', iconClass: 'text-emerald-600' },
        { to: '/warden/complaints',       icon: AlertCircle,   label: 'Complaints',       desc: 'Resolve student complaints',         bgClass: 'bg-rose-50', iconClass: 'text-rose-600', badge: data.complaints.filter(c => c.status === 'pending').length },
    ];

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            <Topbar onNotifClick={() => setShowNotifs(true)} unreadCount={unread} />
            <Sidebar />
            
            <main className="pt-[70px] pl-64 p-8 transition-all duration-300">
                <div className="mb-8 flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 mb-1 font-heading">Warden Dashboard</h1>
                        <p className="text-gray-500 text-sm font-body">Overview of hostel facilities and student activities</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                    <StatCard label="Total Rooms"      value={data.rooms.length} icon={BedDouble}     bg="" color="" loading={loading} to="/warden/manage-rooms" />
                    <StatCard label="Available"        value={data.rooms.filter(r => r.is_available).length}  icon={CheckCircle2}  bg="bg-emerald-500" color="text-white" loading={loading} />
                    <StatCard label="Pending Bookings" value={data.bookings.filter(b => b.status === 'pending').length} icon={ClipboardList} bg="bg-amber-500" color="text-white" loading={loading} to="/warden/booking-requests" />
                    <StatCard label="Open Complaints"  value={data.complaints.filter(c => c.status === 'pending').length} icon={AlertCircle}   bg="bg-rose-500" color="text-white" loading={loading} to="/warden/complaints" />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
                    {/* Room Occupancy */}
                    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="font-bold text-gray-900 font-heading">Room Occupancy</h2>
                            <BedDouble className="w-5 h-5 text-gray-400" />
                        </div>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={roomOccupancy} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                                        {roomOccupancy.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                                    </Pie>
                                    <Tooltip />
                                    <Legend verticalAlign="bottom" />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Booking Trends */}
                    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 lg:col-span-2">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="font-bold text-gray-900 font-heading">Booking Requests Distribution</h2>
                            <TrendingUp className="w-5 h-5 text-gray-400" />
                        </div>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={bookingStats}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} />
                                    <YAxis axisLine={false} tickLine={false} />
                                    <Tooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                                    <Bar dataKey="count" radius={[10, 10, 0, 0]}>
                                        {bookingStats.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden mb-8">
                    <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between">
                        <h2 className="font-bold text-xl text-[#1B3A6B] font-heading">Task Modules</h2>
                    </div>
                    <div className="p-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {quickActions.map(c => <QuickCard key={c.to} {...c} />)}
                        </div>
                    </div>
                </div>
            </main>
            {showNotifs && <NotificationPanel notifications={notifications} onClose={() => setShowNotifs(false)} onRefresh={load} />}
        </div>
    );
};

export default WardenDashboard;
