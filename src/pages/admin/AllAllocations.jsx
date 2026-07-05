import { useState, useEffect } from 'react';
import { getAllBookingRequests } from '../../services/hostelService';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import { ClipboardList, Search, Inbox } from 'lucide-react';

const statusConfig = {
    pending: { label: 'Pending', color: 'bg-yellow-100 text-yellow-700' },
    approved: { label: 'Approved', color: 'bg-green-100 text-green-700' },
    declined: { label: 'Declined', color: 'bg-red-100 text-red-700' },
};

const AllAllocations = () => {
    const [bookings, setBookings] = useState([]);
    const [filter, setFilter] = useState('all');
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getAllBookingRequests().then(setBookings).catch(console.error).finally(() => setLoading(false));
    }, []);

    const filtered = bookings
        .filter(b => filter === 'all' || b.status === filter)
        .filter(b =>
            b.student_name?.toLowerCase().includes(search.toLowerCase()) ||
            b.room_number?.toString().includes(search) ||
            b.hostel_name?.toLowerCase().includes(search.toLowerCase())
        );

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            <Topbar />
            <Sidebar />
            <main className="pt-[70px] pl-64 p-8 transition-all duration-300">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-900 mb-1">All Allocations</h1>
                    <p className="text-gray-500 text-sm">System-wide booking and room allocation records</p>
                </div>

                <div className="flex gap-3 mb-6 flex-wrap">
                    <div className="relative max-w-xs">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                            placeholder="Search student, room or hostel..."
                            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3A6B]/20 focus:border-[#1B3A6B] transition-all" />
                    </div>
                    <div className="flex gap-2">
                        {['all', 'pending', 'approved', 'declined'].map(f => (
                            <button key={f} onClick={() => setFilter(f)}
                                className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize transition ${filter === f ? 'bg-slate-800 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                                {f} ({f === 'all' ? bookings.length : bookings.filter(b => b.status === f).length})
                            </button>
                        ))}
                    </div>
                </div>

                {loading ? (
                    <div className="flex justify-center py-16"><div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>
                ) : filtered.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-16 text-center text-gray-400">
                        <Inbox className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                        <p className="font-medium">No allocations found.</p>
                    </div>
                ) : (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    {['Student', 'Room', 'Hostel', 'Type', 'Status', 'Date'].map(h => (
                                        <th key={h} className="text-left px-5 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wide">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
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
                                            <td className="px-5 py-4">
                                                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${cfg.color}`}>{cfg.label}</span>
                                            </td>
                                            <td className="px-5 py-4 text-gray-400 text-xs">{b.created_at?.toDate?.()?.toLocaleDateString() || '—'}</td>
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

export default AllAllocations;
