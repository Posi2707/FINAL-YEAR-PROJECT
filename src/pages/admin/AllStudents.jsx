import React, { useState, useEffect, useMemo } from 'react';
import { getAllStudents } from '../../services/authService';
import { getAllAllocations } from '../../services/hostelService';
import { getStudentAttendance } from '../../services/attendanceService';
import { getStudentComplaints } from '../../services/complaintService';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import {
    Users, Search, Inbox, ChevronDown, ChevronUp,
    BedDouble, CalendarDays, AlertCircle, CheckCircle2, XCircle, Clock, Info
} from 'lucide-react';

// Mini stat inside expanded row
const MiniStat = ({ icon: Icon, label, value, color, subtext }) => (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-start gap-4">
        <div className={`p-3 rounded-xl flex-shrink-0 ${color}`}>
            <Icon className="w-5 h-5" strokeWidth={2} />
        </div>
        <div className="min-w-0">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-0.5">{label}</p>
            <p className="text-2xl font-extrabold text-gray-900 font-heading leading-none">{value}</p>
            {subtext && <p className="text-xs text-gray-500 mt-1 font-body">{subtext}</p>}
        </div>
    </div>
);

const StatusBadge = ({ status }) => {
    const cfg = {
        approved:    { bg: 'bg-emerald-100 text-emerald-700', icon: CheckCircle2, label: 'Approved' },
        pending:     { bg: 'bg-amber-100 text-amber-700',    icon: Clock,         label: 'Pending' },
        declined:    { bg: 'bg-rose-100 text-rose-700',      icon: XCircle,       label: 'Declined' },
    }[status] || { bg: 'bg-gray-100 text-gray-500', icon: Info, label: status || 'None' };
    const Icon = cfg.icon;
    return (
        <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full ${cfg.bg}`}>
            <Icon className="w-3 h-3" /> {cfg.label}
        </span>
    );
};

const AttendanceBar = ({ present, total }) => {
    const pct = total > 0 ? Math.round((present / total) * 100) : 0;
    const color = pct >= 80 ? 'bg-emerald-500' : pct >= 50 ? 'bg-amber-500' : 'bg-rose-500';
    return (
        <div className="flex items-center gap-2 min-w-0">
            <div className="flex-1 bg-gray-100 rounded-full h-1.5 overflow-hidden">
                <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${pct}%` }} />
            </div>
            <span className="text-xs font-bold text-gray-500 whitespace-nowrap">{pct}%</span>
        </div>
    );
};

const AllStudents = () => {
    const [students, setStudents] = useState([]);
    const [allocations, setAllocations] = useState([]);
    const [search, setSearch] = useState('');
    const [filterTab, setFilterTab] = useState('all'); // all | allocated | unallocated
    const [loading, setLoading] = useState(true);
    const [expandedId, setExpandedId] = useState(null);
    const [details, setDetails] = useState({});
    const [detailsLoading, setDetailsLoading] = useState({});

    useEffect(() => {
        Promise.all([getAllStudents(), getAllAllocations()])
            .then(([sts, allocs]) => {
                setStudents(sts);
                setAllocations(allocs.filter(a => a.status === 'active'));
            })
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    // Build a map: student_id => allocation
    const allocationMap = useMemo(() => {
        const map = {};
        allocations.forEach(a => { map[a.student_id] = a; });
        return map;
    }, [allocations]);

    const filtered = useMemo(() => students.filter(s => {
        const matchSearch =
            s.name?.toLowerCase().includes(search.toLowerCase()) ||
            s.email?.toLowerCase().includes(search.toLowerCase()) ||
            s.student_id?.toLowerCase().includes(search.toLowerCase()) ||
            s.course?.toLowerCase().includes(search.toLowerCase());
        if (!matchSearch) return false;
        if (filterTab === 'allocated') return !!allocationMap[s.id];
        if (filterTab === 'unallocated') return !allocationMap[s.id];
        return true;
    }), [students, search, filterTab, allocationMap]);

    const toggleExpand = async (studentId) => {
        if (expandedId === studentId) {
            setExpandedId(null);
            return;
        }
        setExpandedId(studentId);
        if (!details[studentId] && !detailsLoading[studentId]) {
            setDetailsLoading(prev => ({ ...prev, [studentId]: true }));
            try {
                const [attendance, complaints] = await Promise.all([
                    getStudentAttendance(studentId).catch(() => []),
                    getStudentComplaints(studentId).catch(() => []),
                ]);
                setDetails(prev => ({ ...prev, [studentId]: { attendance, complaints } }));
            } catch (e) {
                console.error(e);
                setDetails(prev => ({ ...prev, [studentId]: { attendance: [], complaints: [] } }));
            } finally {
                setDetailsLoading(prev => ({ ...prev, [studentId]: false }));
            }
        }
    };

    const tabs = [
        { id: 'all',         label: 'All Students',    count: students.length },
        { id: 'allocated',   label: 'Allocated',       count: allocations.length },
        { id: 'unallocated', label: 'Unallocated',     count: students.length - allocations.length },
    ];

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            <Topbar />
            <Sidebar />
            <main className="pt-[70px] pl-64 p-8 transition-all duration-300">
                {/* Header */}
                <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 mb-1 font-heading">All Students</h1>
                        <p className="text-gray-500 text-sm font-body">
                            {students.length} student(s) registered · {allocations.length} with active room allocation
                        </p>
                    </div>
                    {/* Summary badges */}
                    <div className="flex items-center gap-3 flex-wrap">
                        <div className="bg-emerald-50 text-emerald-700 text-xs font-bold px-4 py-2 rounded-full border border-emerald-100 flex items-center gap-1.5">
                            <BedDouble className="w-3.5 h-3.5" /> {allocations.length} Allocated
                        </div>
                        <div className="bg-amber-50 text-amber-700 text-xs font-bold px-4 py-2 rounded-full border border-amber-100 flex items-center gap-1.5">
                            <Users className="w-3.5 h-3.5" /> {students.length - allocations.length} Unallocated
                        </div>
                    </div>
                </div>

                {/* Search + Filter */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 mb-6">
                    <div className="flex flex-col sm:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="Search by name, email, student ID or course..."
                                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3A6B]/20 focus:border-[#1B3A6B] transition-all font-body"
                            />
                        </div>
                        {/* Tabs */}
                        <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1">
                            {tabs.map(t => (
                                <button
                                    key={t.id}
                                    onClick={() => setFilterTab(t.id)}
                                    className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all duration-200 ${
                                        filterTab === t.id
                                            ? 'bg-white text-[#1B3A6B] shadow-sm'
                                            : 'text-gray-500 hover:text-gray-700'
                                    }`}
                                >
                                    {t.label}
                                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                                        filterTab === t.id ? 'bg-[#1B3A6B]/10 text-[#1B3A6B]' : 'bg-gray-200 text-gray-500'
                                    }`}>{t.count}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Table */}
                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="w-10 h-10 border-4 border-[#1B3A6B] border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-16 text-center">
                        <Inbox className="w-14 h-14 mx-auto mb-4 text-gray-200" />
                        <p className="font-bold text-gray-700 font-heading">No students found</p>
                        <p className="text-sm text-gray-400 mt-1 font-body">
                            {search ? 'Try a different search term.' : 'No students match this filter.'}
                        </p>
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    {['#', 'Name', 'Student ID', 'Course', 'Room', 'Attendance', 'Registered', ''].map(h => (
                                        <th key={h} className="text-left px-5 py-3.5 font-bold text-gray-500 text-xs uppercase tracking-wide font-heading whitespace-nowrap">
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 font-body">
                                {filtered.map((s, i) => {
                                    const alloc = allocationMap[s.id];
                                    const d = details[s.id];
                                    const presentCt = d ? d.attendance.filter(a => a.status === 'present').length : 0;
                                    const totalCt = d ? d.attendance.length : 0;
                                    const isExpanded = expandedId === s.id;
                                    const isLoadingDetails = detailsLoading[s.id];

                                    return (
                                        <React.Fragment key={s.id}>
                                            <tr
                                                className={`hover:bg-blue-50/40 transition-colors cursor-pointer ${isExpanded ? 'bg-blue-50/30' : ''}`}
                                                onClick={() => toggleExpand(s.id)}
                                            >
                                                <td className="px-5 py-4 text-gray-400 font-semibold text-xs">{i + 1}</td>
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-full bg-[#1B3A6B]/10 text-[#1B3A6B] flex items-center justify-center text-xs font-extrabold flex-shrink-0">
                                                            {s.name?.charAt(0)?.toUpperCase() || '?'}
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-gray-900 text-sm">{s.name}</p>
                                                            <p className="text-xs text-gray-400">{s.email}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-5 py-4 text-gray-600 font-mono text-xs">{s.student_id || '—'}</td>
                                                <td className="px-5 py-4 text-gray-500 text-xs">{s.course || '—'}</td>
                                                <td className="px-5 py-4">
                                                    {alloc ? (
                                                        <div>
                                                            <p className="text-xs font-bold text-gray-800">Room {alloc.room_number}</p>
                                                            <p className="text-[10px] text-gray-400">{alloc.hostel_name}</p>
                                                        </div>
                                                    ) : (
                                                        <span className="text-xs text-gray-400 italic">Not allocated</span>
                                                    )}
                                                </td>
                                                <td className="px-5 py-4 min-w-[140px]">
                                                    {d ? (
                                                        <div>
                                                            <p className="text-xs font-bold text-gray-700 mb-1">
                                                                {presentCt}/{totalCt} present
                                                            </p>
                                                            <AttendanceBar present={presentCt} total={totalCt} />
                                                        </div>
                                                    ) : (
                                                        <span className="text-xs text-gray-300 italic">Click to load</span>
                                                    )}
                                                </td>
                                                <td className="px-5 py-4 text-gray-400 text-xs whitespace-nowrap">
                                                    {s.created_at?.toDate?.()?.toLocaleDateString() || '—'}
                                                </td>
                                                <td className="px-5 py-4">
                                                    <div className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${isExpanded ? 'bg-[#1B3A6B]/10' : 'bg-gray-100'}`}>
                                                        {isExpanded
                                                            ? <ChevronUp className="w-4 h-4 text-[#1B3A6B]" />
                                                            : <ChevronDown className="w-4 h-4 text-gray-400" />}
                                                    </div>
                                                </td>
                                            </tr>

                                            {/* Expanded detail row */}
                                            {isExpanded && (
                                                <tr key={`${s.id}-details`}>
                                                    <td colSpan={8} className="bg-gradient-to-b from-blue-50/60 to-gray-50/40 px-8 py-6 border-b border-gray-100">
                                                        {isLoadingDetails ? (
                                                            <div className="flex items-center gap-3 text-sm text-gray-500 py-2">
                                                                <div className="w-5 h-5 border-2 border-[#1B3A6B] border-t-transparent rounded-full animate-spin" />
                                                                Loading student details...
                                                            </div>
                                                        ) : d ? (
                                                            <div className="space-y-5">
                                                                {/* Stats row */}
                                                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                                                    <MiniStat
                                                                        icon={BedDouble}
                                                                        label="Room Allocation"
                                                                        value={alloc ? `Room ${alloc.room_number}` : 'None'}
                                                                        color={alloc ? 'bg-blue-50 text-blue-600' : 'bg-gray-100 text-gray-400'}
                                                                        subtext={alloc ? alloc.hostel_name : 'No active allocation'}
                                                                    />
                                                                    <MiniStat
                                                                        icon={CalendarDays}
                                                                        label="Attendance Rate"
                                                                        value={totalCt > 0 ? `${Math.round((presentCt / totalCt) * 100)}%` : 'N/A'}
                                                                        color="bg-emerald-50 text-emerald-600"
                                                                        subtext={`${presentCt} present / ${totalCt - presentCt} absent`}
                                                                    />
                                                                    <MiniStat
                                                                        icon={AlertCircle}
                                                                        label="Complaints"
                                                                        value={d.complaints.length}
                                                                        color="bg-rose-50 text-rose-600"
                                                                        subtext={`${d.complaints.filter(c => c.status === 'pending').length} pending · ${d.complaints.filter(c => c.status === 'resolved').length} resolved`}
                                                                    />
                                                                    <MiniStat
                                                                        icon={Users}
                                                                        label="Phone"
                                                                        value={s.phone || '—'}
                                                                        color="bg-purple-50 text-purple-600"
                                                                        subtext={s.gender || ''}
                                                                    />
                                                                </div>

                                                                {/* Recent attendance */}
                                                                {d.attendance.length > 0 && (
                                                                    <div>
                                                                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">
                                                                            Recent Attendance (Last 5)
                                                                        </p>
                                                                        <div className="flex flex-wrap gap-2">
                                                                            {d.attendance.slice(0, 5).map((rec, idx) => (
                                                                                <div
                                                                                    key={idx}
                                                                                    className={`flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-full border ${
                                                                                        rec.status === 'present'
                                                                                            ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                                                                            : 'bg-rose-50 text-rose-700 border-rose-100'
                                                                                    }`}
                                                                                >
                                                                                    {rec.status === 'present'
                                                                                        ? <CheckCircle2 className="w-3 h-3" />
                                                                                        : <XCircle className="w-3 h-3" />}
                                                                                    {rec.date?.toDate?.()?.toLocaleDateString() || `Record ${idx + 1}`}
                                                                                </div>
                                                                            ))}
                                                                            {d.attendance.length > 5 && (
                                                                                <span className="text-[11px] text-gray-400 font-semibold self-center">
                                                                                    +{d.attendance.length - 5} more
                                                                                </span>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                )}

                                                                {/* Recent complaints */}
                                                                {d.complaints.length > 0 && (
                                                                    <div>
                                                                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">
                                                                            Recent Complaints
                                                                        </p>
                                                                        <div className="flex flex-col gap-2">
                                                                            {d.complaints.slice(0, 3).map((comp, idx) => (
                                                                                <div key={idx} className="flex items-center justify-between bg-white rounded-lg border border-gray-100 px-4 py-3">
                                                                                    <div className="min-w-0">
                                                                                        <p className="text-xs font-bold text-gray-800 truncate">{comp.title || comp.subject || 'Complaint'}</p>
                                                                                        <p className="text-[10px] text-gray-400 mt-0.5">{comp.created_at?.toDate?.()?.toLocaleDateString() || '—'}</p>
                                                                                    </div>
                                                                                    <StatusBadge status={comp.status} />
                                                                                </div>
                                                                            ))}
                                                                        </div>
                                                                    </div>
                                                                )}

                                                                {d.attendance.length === 0 && d.complaints.length === 0 && (
                                                                    <p className="text-sm text-gray-400 font-body italic">No attendance or complaint records found for this student yet.</p>
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <p className="text-sm text-gray-400">Failed to load details. Click to retry.</p>
                                                        )}
                                                    </td>
                                                </tr>
                                            )}
                                        </React.Fragment>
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

export default AllStudents;
