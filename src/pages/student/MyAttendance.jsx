import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getStudentAttendance } from '../../services/attendanceService';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import { Inbox, CheckCircle2, XCircle, CalendarDays, Percent, UserCheck, UserX } from 'lucide-react';

const MyAttendance = () => {
    const { currentUser } = useAuth();
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getStudentAttendance(currentUser.uid)
            .then(setRecords).catch(console.error)
            .finally(() => setLoading(false));
    }, [currentUser.uid]);

    const presentCount = records.filter(r => r.status === 'present').length;
    const absentCount = records.filter(r => r.status === 'absent').length;
    const rate = records.length > 0 ? Math.round((presentCount / records.length) * 100) : 0;

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            <Topbar />
            <Sidebar />
            <main className="pt-[70px] pl-64 p-8 transition-all duration-300">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-gray-900 mb-1 font-heading">Attendance Record</h1>
                    <p className="text-gray-500 text-sm font-body">Your bed-check attendance history</p>
                </div>

                {/* Summary cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex items-center gap-5">
                        <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl">
                            <UserCheck className="w-8 h-8" />
                        </div>
                        <div>
                            <p className="text-3xl font-bold text-emerald-600 font-heading">{presentCount}</p>
                            <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Times Present</p>
                        </div>
                    </div>
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex items-center gap-5">
                        <div className="p-4 bg-rose-50 text-rose-600 rounded-2xl">
                            <UserX className="w-8 h-8" />
                        </div>
                        <div>
                            <p className="text-3xl font-bold text-rose-600 font-heading">{absentCount}</p>
                            <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Times Absent</p>
                        </div>
                    </div>
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex items-center gap-5">
                        <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl">
                            <Percent className="w-8 h-8" />
                        </div>
                        <div>
                            <p className="text-3xl font-bold text-blue-600 font-heading">{rate}%</p>
                            <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Overall Rate</p>
                        </div>
                    </div>
                </div>

                {loading ? (
                    <div className="flex justify-center py-16"><div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>
                ) : records.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-16 text-center">
                        <Inbox className="w-16 h-16 mx-auto mb-4 text-gray-200" />
                        <p className="text-gray-500 font-semibold font-body">No attendance records found yet.</p>
                    </div>
                ) : (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50 border-b border-gray-200 font-heading">
                                <tr>
                                    {['#', 'Date', 'Check-in Time', 'Room', 'Status'].map(h => (
                                        <th key={h} className="text-left px-5 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wide">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 font-body">
                                {records.map((r, i) => (
                                    <tr key={r.id} className="hover:bg-gray-50 transition duration-150">
                                        <td className="px-5 py-4 text-gray-400 font-semibold">{i + 1}</td>
                                        <td className="px-5 py-4 font-bold text-gray-800">{r.date?.toDate?.()?.toLocaleDateString() || r.recorded_date || '—'}</td>
                                        <td className="px-5 py-4 text-gray-600 font-medium">{r.check_in_time?.toDate?.()?.toLocaleTimeString() || '—'}</td>
                                        <td className="px-5 py-4 text-gray-600 font-semibold">Room {r.room_number || '—'}</td>
                                        <td className="px-5 py-4">
                                            <span className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full w-fit ${r.status === 'present' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                                                {r.status === 'present' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                                                {r.status === 'present' ? 'Present' : 'Absent'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </main>
        </div>
    );
};

export default MyAttendance;
