import { useState, useEffect } from 'react';
import { getAllStudents } from '../../services/authService';
import { getStudentBookings } from '../../services/hostelService';
import { getStudentAttendance } from '../../services/attendanceService';
import { getStudentComplaints } from '../../services/complaintService';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import { Users, Search, Inbox, ChevronDown, ChevronUp } from 'lucide-react';

const AllStudents = () => {
    const [students, setStudents] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [expandedId, setExpandedId] = useState(null);
    const [details, setDetails] = useState({});

    useEffect(() => {
        getAllStudents().then(setStudents).catch(console.error).finally(() => setLoading(false));
    }, []);

    const filtered = students.filter(s =>
        s.name?.toLowerCase().includes(search.toLowerCase()) ||
        s.email?.toLowerCase().includes(search.toLowerCase()) ||
        s.student_id?.toLowerCase().includes(search.toLowerCase()) ||
        s.course?.toLowerCase().includes(search.toLowerCase())
    );

    const toggleExpand = async (studentId) => {
        if (expandedId === studentId) {
            setExpandedId(null);
            return;
        }
        setExpandedId(studentId);
        if (!details[studentId]) {
            try {
                const [bookings, attendance, complaints] = await Promise.all([
                    getStudentBookings(studentId),
                    getStudentAttendance(studentId),
                    getStudentComplaints(studentId),
                ]);
                setDetails(prev => ({ ...prev, [studentId]: { bookings, attendance, complaints } }));
            } catch (e) { console.error(e); }
        }
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            <Topbar />
            <Sidebar />
            <main className="pt-[70px] pl-64 p-8 transition-all duration-300">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-900 mb-1">All Students</h1>
                    <p className="text-gray-500 text-sm">{students.length} student(s) registered</p>
                </div>

                {/* Search */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Search by name, email, student ID or course..."
                            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3A6B]/20 focus:border-[#1B3A6B] transition-all"
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="flex justify-center py-16"><div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>
                ) : filtered.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-16 text-center text-gray-400">
                        <Inbox className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                        <p className="font-medium">{search ? 'No students match your search.' : 'No students registered yet.'}</p>
                    </div>
                ) : (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    {['#', 'Name', 'Email', 'Student ID', 'Course', 'Phone', 'Registered', ''].map(h => (
                                        <th key={h} className="text-left px-5 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wide">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filtered.map((s, i) => (
                                    <>
                                        <tr key={s.id} className="hover:bg-gray-50 transition cursor-pointer" onClick={() => toggleExpand(s.id)}>
                                            <td className="px-5 py-4 text-gray-400">{i + 1}</td>
                                            <td className="px-5 py-4 font-semibold text-gray-900">{s.name}</td>
                                            <td className="px-5 py-4 text-gray-500">{s.email}</td>
                                            <td className="px-5 py-4 text-gray-600">{s.student_id || '—'}</td>
                                            <td className="px-5 py-4 text-gray-600">{s.course || '—'}</td>
                                            <td className="px-5 py-4 text-gray-600">{s.phone || '—'}</td>
                                            <td className="px-5 py-4 text-gray-400 text-xs">{s.created_at?.toDate?.()?.toLocaleDateString() || '—'}</td>
                                            <td className="px-5 py-4">
                                                {expandedId === s.id
                                                    ? <ChevronUp className="w-4 h-4 text-gray-400" />
                                                    : <ChevronDown className="w-4 h-4 text-gray-400" />}
                                            </td>
                                        </tr>
                                        {expandedId === s.id && (
                                            <tr key={`${s.id}-details`}>
                                                <td colSpan={8} className="bg-gray-50 px-8 py-5">
                                                    {!details[s.id] ? (
                                                        <div className="flex items-center gap-2 text-sm text-gray-500">
                                                            <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                                                            Loading student details...
                                                        </div>
                                                    ) : (
                                                        <div className="grid grid-cols-3 gap-4">
                                                            <div className="bg-white rounded-lg border border-gray-200 p-4">
                                                                <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Bookings</p>
                                                                <p className="text-2xl font-bold text-[#1B3A6B]">{details[s.id].bookings.length}</p>
                                                                {details[s.id].bookings[0] && (
                                                                    <p className="text-xs text-gray-500 mt-1">
                                                                        Latest: {details[s.id].bookings[0].hostel_name} — Room {details[s.id].bookings[0].room_number}
                                                                        <span className={`ml-2 px-1.5 py-0.5 rounded-full text-[10px] font-semibold ${details[s.id].bookings[0].status === 'approved' ? 'bg-green-100 text-green-700' : details[s.id].bookings[0].status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>
                                                                            {details[s.id].bookings[0].status}
                                                                        </span>
                                                                    </p>
                                                                )}
                                                            </div>
                                                            <div className="bg-white rounded-lg border border-gray-200 p-4">
                                                                <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Attendance</p>
                                                                <p className="text-2xl font-bold text-emerald-600">
                                                                    {details[s.id].attendance.filter(a => a.status === 'present').length}/{details[s.id].attendance.length}
                                                                </p>
                                                                <p className="text-xs text-gray-500 mt-1">
                                                                    {details[s.id].attendance.length > 0
                                                                        ? `${Math.round((details[s.id].attendance.filter(a => a.status === 'present').length / details[s.id].attendance.length) * 100)}% present`
                                                                        : 'No records'}
                                                                </p>
                                                            </div>
                                                            <div className="bg-white rounded-lg border border-gray-200 p-4">
                                                                <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Complaints</p>
                                                                <p className="text-2xl font-bold text-rose-600">{details[s.id].complaints.length}</p>
                                                                <p className="text-xs text-gray-500 mt-1">
                                                                    {details[s.id].complaints.filter(c => c.status === 'pending').length} pending,{' '}
                                                                    {details[s.id].complaints.filter(c => c.status === 'resolved').length} resolved
                                                                </p>
                                                            </div>
                                                        </div>
                                                    )}
                                                </td>
                                            </tr>
                                        )}
                                    </>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </main>
        </div>
    );
};

export default AllStudents;
