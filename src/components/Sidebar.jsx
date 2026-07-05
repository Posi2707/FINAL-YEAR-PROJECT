import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { logoutUser } from '../services/authService';
import { LayoutDashboard, BedDouble, ClipboardList, MessageSquare, AlertCircle, CalendarDays, Users, Building2, LogOut, ChevronRight, CheckSquare } from 'lucide-react';

const studentLinks = [
    { to: '/student',                  label: 'Dashboard',        icon: LayoutDashboard },
    { to: '/student/book-room',        label: 'Book a Room',      icon: BedDouble },
    { to: '/student/my-booking',       label: 'My Booking',       icon: ClipboardList },
    { to: '/student/submit-complaint', label: 'Submit Complaint', icon: AlertCircle },
    { to: '/student/my-complaints',    label: 'My Complaints',    icon: MessageSquare },
    { to: '/student/my-attendance',    label: 'Attendance',       icon: CalendarDays },
];

const wardenLinks = [
    { to: '/warden',                   label: 'Dashboard',        icon: LayoutDashboard },
    { to: '/warden/booking-requests',  label: 'Booking Requests', icon: ClipboardList },
    { to: '/warden/manage-rooms',      label: 'Manage Rooms',     icon: BedDouble },
    { to: '/warden/attendance',        label: 'Attendance',       icon: CalendarDays },
    { to: '/warden/complaints',        label: 'Complaints',       icon: MessageSquare },
];

const adminLinks = [
    { to: '/admin',                    label: 'Dashboard',        icon: LayoutDashboard },
    { to: '/admin/hostels',            label: 'Manage Hostels',   icon: Building2 },
    { to: '/admin/students',           label: 'All Students',     icon: Users },
    { to: '/admin/allocations',        label: 'All Allocations',  icon: CheckSquare },
    { to: '/admin/complaints',         label: 'All Complaints',   icon: AlertCircle },
];

const roleLinks = { student: studentLinks, warden: wardenLinks, admin: adminLinks };

const Sidebar = () => {
    const { userData } = useAuth();
    const location = useLocation();

    const links = roleLinks[userData?.role] || [];

    const isActive = (link) =>
        link.to === (userData?.role === 'student' ? '/student' : link.to === '/warden' ? '/warden' : '/admin')
            ? location.pathname === link.to
            : location.pathname === link.to || (link.to !== '/student' && link.to !== '/warden' && link.to !== '/admin' && location.pathname.startsWith(link.to));

    const handleLogout = async () => { await logoutUser(); };

    return (
        <aside className="fixed top-[70px] left-0 h-[calc(100vh-70px)] w-64 bg-white border-r border-gray-200 z-20 flex flex-col transition-all duration-300">
            {/* Nav links */}
            <nav className="flex-1 py-6 overflow-y-auto px-4 space-y-2">
                {links.map(link => {
                    const active = isActive(link);
                    const Icon = link.icon;
                    return (
                        <Link key={link.to} to={link.to}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all duration-200 ${
                                active 
                                    ? 'bg-[#1B3A6B]/10 text-[#1B3A6B]' 
                                    : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                            }`}>
                            <Icon className={`w-5 h-5 ${active ? 'text-[#1B3A6B]' : 'text-gray-400'}`} strokeWidth={active ? 2.5 : 2} />
                            <span>{link.label}</span>
                        </Link>
                    );
                })}
            </nav>

            {/* Bottom Logout Button as in reference image */}
            <div className="p-6 border-t border-gray-100">
                <button 
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 bg-rose-500 hover:bg-rose-600 text-white font-bold py-3 px-4 rounded-full transition-colors text-sm shadow-sm"
                >
                    <LogOut className="w-4 h-4" strokeWidth={2.5} />
                    Log out
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
