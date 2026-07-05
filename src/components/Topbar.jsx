import { Bell, Search, User, Menu } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const Topbar = ({ onNotifClick, unreadCount }) => {
    const { userData } = useAuth();
    
    return (
        <header className="fixed top-0 left-0 right-0 h-[70px] bg-white border-b border-gray-200 z-30 flex items-center justify-between px-6 shadow-sm">
            {/* Logo & Brand */}
            <div className="flex items-center gap-3 w-64 flex-shrink-0">
                <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm bg-blue-50 text-[#1B3A6B] border border-blue-100 shadow-sm">
                    DU
                </div>
                <h1 className="font-bold text-gray-800 text-lg tracking-tight" style={{ fontFamily: '"Playfair Display", serif' }}>
                    Hostel Portal
                </h1>
            </div>

            {/* Middle Search Bar */}
            <div className="flex-1 max-w-xl px-8 hidden md:block">
                <div className="relative group">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-[#1B3A6B] transition-colors" />
                    <input 
                        type="text" 
                        placeholder="Search..." 
                        className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3A6B]/20 focus:border-[#1B3A6B] transition-all"
                    />
                </div>
            </div>

            {/* Right Side: Notifications & Profile */}
            <div className="flex items-center gap-4">
                <button 
                    onClick={onNotifClick}
                    className="relative p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors flex-shrink-0"
                >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                        <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 border-2 border-white rounded-full"></span>
                    )}
                </button>
                
                <div className="h-8 w-px bg-gray-200 mx-1 hidden sm:block"></div>
                
                <div className="flex items-center gap-3">
                    <div className="hidden sm:block text-right">
                        <p className="text-sm font-bold text-gray-800 leading-tight">{userData?.name || 'User'}</p>
                        <p className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">{userData?.role}</p>
                    </div>
                    <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#1B3A6B] to-[#2e56a0] flex items-center justify-center text-white font-bold text-sm shadow-sm flex-shrink-0 border border-white">
                        {userData?.name?.[0]?.toUpperCase() || 'U'}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Topbar;
