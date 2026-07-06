import { useState, useEffect } from 'react';
import { getAllAllocations } from '../../services/hostelService';
import { recordAttendance, getAllAttendance } from '../../services/attendanceService';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import { Save, Users, CheckCircle2, XCircle, CalendarDays, History, ClipboardList } from 'lucide-react';

const TAB_RECORD = 'record';
const TAB_HISTORY = 'history';

const Attendance = () => {
    const [tab, setTab] = useState(TAB_RECORD);
    const [allocations, setAllocations] = useState([]);
    const [attendance, setAttendance] = useState({});
    const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    // History state
    const [history, setHistory] = useState([]);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [historySearch, setHistorySearch] = useState('');

    useEffect(() => {
        getAllAllocations()
            .then(list => {
                const active = list.filter(a => a.status === 'active');
                setAllocations(active);
                const initial = {};
                active.forEach(a => { initial[a.student_id] = 'present'; });
                setAttendance(initial);
            })
            .catch(err => {
                console.error('Error loading allocations:', err);
                setError('Failed to load student allocations. Please refresh.');
            })
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        if (tab === TAB_HISTORY && history.length === 0) {
            setHistoryLoading(true);
            getAllAttendance()
                .then(setHistory)
                .catch(console.error)
                .finally(() => setHistoryLoading(false));
        }
    }, [tab]);

    const toggle = (id) => {
        setAttendance(prev => ({ ...prev, [id]: prev[id] === 'present' ? 'absent' : 'present' }));
    };

    const toggleAll = (status) => {
        const updated = {};
        allocations.forEach(a => { updated[a.student_id] = status; });
        setAttendance(updated);
    };

    const handleSubmit = async () => {
        setSubmitting(true); setSuccess(''); setError('');
        try {
            await Promise.all(
                allocations.map(a =>
                    recordAttendance({
                        student_id: a.student_id,
                        student_name: a.student_name,
                        student_email: a.student_email || '',
                        room_number: a.room_number || '',
                        hostel_name: a.hostel_name || '',
                        status: attendance[a.student_id] || 'absent',
                        recorded_date: selectedDate,
                    })
                )
            );
            const displayDate = new Date(selectedDate).toLocaleDateString('en-GB', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
            setSuccess(`Attendance for ${displayDate} saved for ${allocations.length} student(s).`);
            // Refresh history if on that tab
            setHistory([]);
        } catch (e) {
            setError(e.message || 'Failed to save attendance.');
        } finally {
            setSubmitting(false);
        }
    };

    const presentCount = Object.values(attendance).filter(v => v === 'present').length;
    const absentCount = Object.values(attendance).filter(v => v === 'absent').length;

    // Grouped history by date
    const filteredHistory = history.filter(h =>
        !historySearch ||
        h.student_name?.toLowerCase().includes(historySearch.toLowerCase()) ||
        h.room_number?.toLowerCase().includes(historySearch.toLowerCase()) ||
        h.recorded_date?.includes(historySearch)
    );

    const historyByDate = filteredHistory.reduce((acc, rec) => {
        const key = rec.recorded_date || rec.date?.toDate?.()?.toLocaleDateString() || 'Unknown';
        if (!acc[key]) acc[key] = [];
        acc[key].push(rec);
        return acc;
    }, {});

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            <Topbar />
            <Sidebar />
            <main className="pt-[70px] pl-64 p-8 transition-all duration-300">
                {/* Header */}
                <div className="mb-6 flex items-start justify-between flex-wrap gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 mb-1 font-heading">Attendance</h1>
                        <p className="text-gray-500 text-sm font-body">Record and review student bed-check attendance</p>
                    </div>
                    {tab === TAB_RECORD && (
                        <div className="flex items-center gap-3 flex-wrap">
                            <span className="bg-green-100 text-green-700 text-xs font-semibold px-3 py-1.5 rounded-full flex items-center gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Present: {presentCount}
                            </span>
                            <span className="bg-red-100 text-red-700 text-xs font-semibold px-3 py-1.5 rounded-full flex items-center gap-1.5">
                                <XCircle className="w-3.5 h-3.5" /> Absent: {absentCount}
                            </span>
                        </div>
                    )}
                </div>

                {/* Tabs */}
                <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit mb-6">
                    <button
                        onClick={() => setTab(TAB_RECORD)}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-all duration-200 ${tab === TAB_RECORD ? 'bg-white text-[#1B3A6B] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        <ClipboardList className="w-4 h-4" /> Record Attendance
                    </button>
                    <button
                        onClick={() => setTab(TAB_HISTORY)}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-all duration-200 ${tab === TAB_HISTORY ? 'bg-white text-[#1B3A6B] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        <History className="w-4 h-4" /> View History
                    </button>
                </div>

                {/* Alerts */}
                {success && (
                    <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl p-4 mb-5 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 flex-shrink-0" /> {success}
                    </div>
                )}
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-5 flex items-center gap-2">
                        <XCircle className="w-4 h-4 flex-shrink-0" /> {error}
                    </div>
                )}

                {/* ═══ RECORD TAB ═══ */}
                {tab === TAB_RECORD && (
                    <>
                        {/* Date + bulk actions bar */}
                        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 mb-5 flex flex-wrap items-center gap-4">
                            <div className="flex items-center gap-3">
                                <CalendarDays className="w-4 h-4 text-gray-400" />
                                <label className="text-sm font-bold text-gray-700">Attendance Date:</label>
                                <input
                                    type="date"
                                    value={selectedDate}
                                    onChange={e => setSelectedDate(e.target.value)}
                                    className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#1B3A6B]/20 focus:border-[#1B3A6B] bg-gray-50 transition-all"
                                />
                            </div>
                            <div className="ml-auto flex items-center gap-2">
                                <span className="text-xs text-gray-400 mr-1">Mark all:</span>
                                <button
                                    onClick={() => toggleAll('present')}
                                    className="text-xs font-bold px-3 py-1.5 rounded-lg bg-green-100 text-green-700 hover:bg-green-200 transition-colors"
                                >
                                    ✓ All Present
                                </button>
                                <button
                                    onClick={() => toggleAll('absent')}
                                    className="text-xs font-bold px-3 py-1.5 rounded-lg bg-red-100 text-red-700 hover:bg-red-200 transition-colors"
                                >
                                    ✗ All Absent
                                </button>
                            </div>
                        </div>

                        {loading ? (
                            <div className="flex justify-center py-16">
                                <div className="w-10 h-10 border-4 border-[#1B3A6B] border-t-transparent rounded-full animate-spin" />
                            </div>
                        ) : allocations.length === 0 ? (
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-16 text-center text-gray-400">
                                <Users className="w-12 h-12 mx-auto mb-3 text-gray-200" />
                                <p className="font-bold text-gray-700">No students with active room allocations found.</p>
                                <p className="text-sm mt-1 text-gray-400">Students appear here once their booking is approved.</p>
                            </div>
                        ) : (
                            <>
                                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden mb-5">
                                    <table className="w-full text-sm">
                                        <thead className="bg-gray-50 border-b border-gray-200 font-heading">
                                            <tr>
                                                {['#', 'Student Name', 'Email', 'Room', 'Hostel', 'Status', 'Toggle'].map(h => (
                                                    <th key={h} className="text-left px-5 py-3.5 font-bold text-gray-500 text-xs uppercase tracking-wide">{h}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100 font-body">
                                            {allocations.map((a, i) => {
                                                const isPresent = attendance[a.student_id] === 'present';
                                                return (
                                                    <tr key={a.id} className="hover:bg-gray-50 transition">
                                                        <td className="px-5 py-4 text-gray-400 text-xs font-semibold">{i + 1}</td>
                                                        <td className="px-5 py-4">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-8 h-8 rounded-full bg-[#1B3A6B]/10 text-[#1B3A6B] flex items-center justify-center text-xs font-extrabold flex-shrink-0">
                                                                    {a.student_name?.charAt(0)?.toUpperCase() || '?'}
                                                                </div>
                                                                <span className="font-semibold text-gray-900">{a.student_name}</span>
                                                            </div>
                                                        </td>
                                                        <td className="px-5 py-4 text-gray-500 text-xs">{a.student_email || '—'}</td>
                                                        <td className="px-5 py-4 font-bold text-gray-700">Room {a.room_number || '—'}</td>
                                                        <td className="px-5 py-4 text-gray-500 text-xs">{a.hostel_name || '—'}</td>
                                                        <td className="px-5 py-4">
                                                            <span className={`text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1.5 w-fit ${isPresent ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                                {isPresent ? <><CheckCircle2 className="w-3 h-3" /> Present</> : <><XCircle className="w-3 h-3" /> Absent</>}
                                                            </span>
                                                        </td>
                                                        <td className="px-5 py-4">
                                                            <button
                                                                onClick={() => toggle(a.student_id)}
                                                                className={`relative inline-flex w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none ${isPresent ? 'bg-green-500' : 'bg-red-400'}`}
                                                            >
                                                                <span className={`inline-block w-4 h-4 bg-white rounded-full shadow transform transition-transform duration-200 mt-1 ${isPresent ? 'translate-x-6' : 'translate-x-1'}`} />
                                                            </button>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>

                                <button
                                    onClick={handleSubmit}
                                    disabled={submitting}
                                    className="flex items-center gap-2 bg-[#1B3A6B] hover:bg-[#152d53] text-white font-bold px-8 py-3 rounded-xl text-sm transition-colors shadow-sm disabled:opacity-50"
                                >
                                    {submitting
                                        ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Saving attendance...</>
                                        : <><Save className="w-4 h-4" /> Save Attendance for {new Date(selectedDate).toLocaleDateString()}</>}
                                </button>
                            </>
                        )}
                    </>
                )}

                {/* ═══ HISTORY TAB ═══ */}
                {tab === TAB_HISTORY && (
                    <>
                        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 mb-5">
                            <input
                                type="text"
                                placeholder="Search by student name, room, or date (YYYY-MM-DD)..."
                                value={historySearch}
                                onChange={e => setHistorySearch(e.target.value)}
                                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3A6B]/20 focus:border-[#1B3A6B] bg-gray-50 transition-all font-body"
                            />
                        </div>

                        {historyLoading ? (
                            <div className="flex justify-center py-16">
                                <div className="w-10 h-10 border-4 border-[#1B3A6B] border-t-transparent rounded-full animate-spin" />
                            </div>
                        ) : Object.keys(historyByDate).length === 0 ? (
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-16 text-center text-gray-400">
                                <History className="w-12 h-12 mx-auto mb-3 text-gray-200" />
                                <p className="font-bold text-gray-700">{historySearch ? 'No records match your search.' : 'No attendance history yet.'}</p>
                                <p className="text-sm mt-1 text-gray-400">Records will appear here after you save attendance.</p>
                            </div>
                        ) : (
                            <div className="space-y-5">
                                {Object.entries(historyByDate)
                                    .sort(([a], [b]) => b.localeCompare(a))
                                    .map(([dateKey, records]) => {
                                        const present = records.filter(r => r.status === 'present').length;
                                        const absent = records.filter(r => r.status === 'absent').length;
                                        return (
                                            <div key={dateKey} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                                                <div className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
                                                    <div className="flex items-center gap-3">
                                                        <CalendarDays className="w-4 h-4 text-gray-400" />
                                                        <span className="font-bold text-gray-800 text-sm">{dateKey}</span>
                                                        <span className="text-xs text-gray-400">({records.length} students)</span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-xs font-bold bg-green-100 text-green-700 px-2.5 py-1 rounded-full flex items-center gap-1">
                                                            <CheckCircle2 className="w-3 h-3" /> {present}
                                                        </span>
                                                        <span className="text-xs font-bold bg-red-100 text-red-700 px-2.5 py-1 rounded-full flex items-center gap-1">
                                                            <XCircle className="w-3 h-3" /> {absent}
                                                        </span>
                                                        <span className="text-xs font-bold bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full">
                                                            {records.length > 0 ? Math.round((present / records.length) * 100) : 0}% rate
                                                        </span>
                                                    </div>
                                                </div>
                                                <table className="w-full text-sm">
                                                    <tbody className="divide-y divide-gray-50 font-body">
                                                        {records.map((rec, idx) => (
                                                            <tr key={idx} className="hover:bg-gray-50 transition">
                                                                <td className="px-5 py-3 text-gray-400 text-xs w-10">{idx + 1}</td>
                                                                <td className="px-5 py-3 font-semibold text-gray-800">{rec.student_name}</td>
                                                                <td className="px-5 py-3 text-gray-500 text-xs">{rec.room_number ? `Room ${rec.room_number}` : '—'}</td>
                                                                <td className="px-5 py-3 text-gray-400 text-xs">{rec.check_in_time?.toDate?.()?.toLocaleTimeString() || '—'}</td>
                                                                <td className="px-5 py-3">
                                                                    <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 w-fit ${rec.status === 'present' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                                        {rec.status === 'present' ? <><CheckCircle2 className="w-3 h-3" /> Present</> : <><XCircle className="w-3 h-3" /> Absent</>}
                                                                    </span>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        );
                                    })}
                            </div>
                        )}
                    </>
                )}
            </main>
        </div>
    );
};

export default Attendance;
