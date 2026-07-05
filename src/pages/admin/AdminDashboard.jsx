import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { getAllHostels, getAllRooms, getAllBookingRequests } from '../../services/hostelService';
import { getAllComplaints } from '../../services/complaintService';
import { getAllStudents } from '../../services/authService';
import { getUserNotifications } from '../../services/notificationService';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import NotificationPanel from '../../components/NotificationPanel';
import { 
    PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, AreaChart, Area
} from 'recharts';
import { 
    Users, Building2, BedDouble, CheckCircle2, 
    ClipboardList, AlertCircle, ChevronRight, TrendingUp, ShieldCheck, Inbox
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
            
            <div className="relative z-10 flex items-end justify-between">
                <div>
                    <p className={`text-sm font-semibold mb-1 ${labelColor}`}>{label}</p>
                    {loading
                        ? <div className="animate-pulse bg-black/10 h-8 w-16 rounded mt-1" />
                        : <p className={`text-3xl font-extrabold tracking-tight ${textColor}`}>{value}</p>}
                </div>
            </div>
        </div>
    );
    return to ? <Link to={to} className="block">{inner}</Link> : inner;
};

const QuickCard = ({ to, icon: Icon, label, desc, bgClass, iconClass }) => (
    <Link to={to} className="bg-white rounded-2xl border border-gray-200 p-6 hover:border-blue-300 hover:shadow-md transition-all duration-300 flex items-center gap-5 group">
        <div className={`w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110 ${bgClass} ${iconClass}`}>
            <Icon className="w-7 h-7" strokeWidth={2} />
        </div>
        <div className="flex-1">
            <p className="font-bold text-gray-900 text-base mb-0.5 font-heading">{label}</p>
            <p className="text-gray-500 text-xs font-body">{desc}</p>
        </div>
        <ChevronRight className="w-5 h-5 text-gray-300 ml-auto group-hover:text-blue-500 transition-colors" />
    </Link>
);

const AdminDashboard = () => {
    const { currentUser, userData } = useAuth();
    const [data, setData] = useState({ students: [], hostels: [], rooms: [], bookings: [], complaints: [] });
    const [notifications, setNotifications] = useState([]);
    const [showNotifs, setShowNotifs] = useState(false);
    const [loading, setLoading] = useState(true);

    const load = async () => {
        try {
            const safeFetch = async (promise, defaultValue) => {
                try {
                    return await promise;
                } catch (err) {
                    console.error("AdminDashboard fetch component error:", err);
                    return defaultValue;
                }
            };
            const [students, hostels, rooms, bookings, complaints, notifs] = await Promise.all([
                safeFetch(getAllStudents(), []),
                safeFetch(getAllHostels(), []),
                safeFetch(getAllRooms(), []),
                safeFetch(getAllBookingRequests(), []),
                safeFetch(getAllComplaints(), []),
                safeFetch(getUserNotifications(currentUser.uid), []),
            ]);
            setData({ students, hostels, rooms, bookings, complaints });
            setNotifications(notifs);
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    };

    useEffect(() => { load(); }, []);
    const unread = notifications.filter(n => !n.read).length;

    // Analytics Data
    const globalOccupancy = [
        { name: 'Available', value: data.rooms.filter(r => r.is_available).length, color: '#10B981' },
        { name: 'Occupied', value: data.rooms.filter(r => !r.is_available).length, color: '#F43F5E' },
    ];

    const hostelComparison = data.hostels.map(h => ({
        name: h.name,
        available: data.rooms.filter(r => r.hostel_id === h.id && r.is_available).length,
        occupied: data.rooms.filter(r => r.hostel_id === h.id && !r.is_available).length,
    }));

    const complaintDistribution = [
        { name: 'Pending', value: data.complaints.filter(c => c.status === 'pending').length, color: '#F59E0B' },
        { name: 'In Progress', value: data.complaints.filter(c => c.status === 'in-progress').length, color: '#3B82F6' },
        { name: 'Resolved', value: data.complaints.filter(c => c.status === 'resolved').length, color: '#10B981' },
    ];

    const quickActions = [
        { to: '/admin/hostels',     icon: Building2,     label: 'Manage Hostels',  desc: 'View and configure university hostels', bgClass: 'bg-blue-50', iconClass: 'text-blue-600' },
        { to: '/admin/students',    icon: Users,         label: 'All Students',    desc: 'Browse all registered students',        bgClass: 'bg-indigo-50', iconClass: 'text-indigo-600' },
        { to: '/admin/allocations', icon: ClipboardList, label: 'All Allocations', desc: 'Complete view of room assignments',     bgClass: 'bg-purple-50', iconClass: 'text-purple-600' },
        { to: '/admin/complaints',  icon: AlertCircle,   label: 'All Complaints',  desc: 'System-wide complaints overview',       bgClass: 'bg-rose-50', iconClass: 'text-rose-600' },
    ];

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            <Topbar onNotifClick={() => setShowNotifs(true)} unreadCount={unread} />
            <Sidebar />
            
            <main className="pt-[70px] pl-64 p-8 transition-all duration-300">
                <div className="mb-8 flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 mb-1 font-heading">Admin Dashboard</h1>
                        <p className="text-gray-500 text-sm font-body">Global administration and system oversight</p>
                    </div>
                    <div className="flex items-center gap-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-xl text-xs font-bold border border-blue-100 shadow-sm">
                        <ShieldCheck className="w-4 h-4" /> System Administrator
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                    <StatCard label="Total Students"   value={data.students.length}   icon={Users}         bg="" color="" loading={loading} to="/admin/students" />
                    <StatCard label="Available Rooms"  value={data.rooms.filter(r => r.is_available).length} icon={CheckCircle2}  bg="bg-emerald-500" color="text-white" loading={loading} />
                    <StatCard label="Total Bookings"   value={data.bookings.length}   icon={ClipboardList} bg="bg-amber-500" color="text-white" loading={loading} to="/admin/allocations" />
                    <StatCard label="Open Complaints"  value={data.complaints.filter(c => c.status !== 'resolved').length} icon={AlertCircle}   bg="bg-rose-500" color="text-white" loading={loading} to="/admin/complaints" />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
                    {/* Global Occupancy */}
                    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="font-bold text-gray-900 font-heading">System Occupancy</h2>
                            <BedDouble className="w-5 h-5 text-gray-400" />
                        </div>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={globalOccupancy} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                                        {globalOccupancy.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                                    </Pie>
                                    <Tooltip />
                                    <Legend verticalAlign="bottom" />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Hostel Comparison */}
                    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 lg:col-span-2">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="font-bold text-gray-900 font-heading">Hostel-wise Distribution</h2>
                            <Building2 className="w-5 h-5 text-gray-400" />
                        </div>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={hostelComparison}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} />
                                    <YAxis axisLine={false} tickLine={false} />
                                    <Tooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                                    <Legend />
                                    <Bar dataKey="available" fill="#10B981" radius={[6, 6, 0, 0]} name="Available" />
                                    <Bar dataKey="occupied" fill="#F43F5E" radius={[6, 6, 0, 0]} name="Occupied" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden mb-8">
                    <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between">
                        <h2 className="font-bold text-xl text-[#1B3A6B] font-heading">System Modules</h2>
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

export default AdminDashboard;
