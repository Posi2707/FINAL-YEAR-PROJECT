import { useState, useEffect } from 'react';
import { getAllStudents } from '../../services/authService';
import { recordAttendance } from '../../services/attendanceService';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import { CalendarDays, Save, Users, CheckCircle2, XCircle, Inbox } from 'lucide-react';

const Attendance = () => {
    const [students, setStudents] = useState([]);
    const [attendance, setAttendance] = useState({});
    const [date] = useState(new Date().toLocaleDateString());
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        getAllStudents()
            .then(list => {
                setStudents(list);
                const initial = {};
                list.forEach(s => { initial[s.id] = 'present'; });
                setAttendance(initial);
            })
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    const toggle = (id) => {
        setAttendance(prev => ({ ...prev, [id]: prev[id] === 'present' ? 'absent' : 'present' }));
    };

    const handleSubmit = async () => {
        setSubmitting(true); setSuccess(''); setError('');
        try {
            await Promise.all(
                students.map(s =>
                    recordAttendance({
                        student_id: s.id,
                        student_name: s.name,
                        room_number: s.room_number || '',
                        status: attendance[s.id] || 'absent',
                    })
                )
            );
            setSuccess(`Attendance for ${date} recorded successfully for ${students.length} student(s).`);
        } catch (e) { setError(e.message || 'Failed to save attendance.'); }
        finally { setSubmitting(false); }
    };

    const presentCount = Object.values(attendance).filter(v => v === 'present').length;
    const absentCount = Object.values(attendance).filter(v => v === 'absent').length;

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            <Topbar />
            <Sidebar />
            <main className="pt-[70px] pl-64 p-8 transition-all duration-300">
                <div className="mb-6 flex items-start justify-between flex-wrap gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 mb-1 font-heading">Record Attendance</h1>
                        <p className="text-gray-500 text-sm font-body">Bed-check records for <strong>{date}</strong></p>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="bg-green-100 text-green-700 text-xs font-semibold px-3 py-1.5 rounded-full flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Present: {presentCount}
                        </span>
                        <span className="bg-red-100 text-red-700 text-xs font-semibold px-3 py-1.5 rounded-full flex items-center gap-1.5">
                            <XCircle className="w-3.5 h-3.5" /> Absent: {absentCount}
                        </span>
                    </div>
                </div>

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

                {loading ? (
                    <div className="flex justify-center py-16"><div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>
                ) : students.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-16 text-center text-gray-400">
                        <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                        <p className="font-medium">No students registered yet.</p>
                    </div>
                ) : (
                    <>
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-6">
                            <table className="w-full text-sm">
                                <thead className="bg-gray-50 border-b border-gray-200 font-heading">
                                    <tr>
                                        {['#', 'Student Name', 'Email', 'Room', 'Status', 'Toggle'].map(h => (
                                            <th key={h} className="text-left px-5 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wide">{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 font-body">
                                    {students.map((s, i) => {
                                        const isPresent = attendance[s.id] === 'present';
                                        return (
                                            <tr key={s.id} className="hover:bg-gray-50 transition">
                                                <td className="px-5 py-4 text-gray-400">{i + 1}</td>
                                                <td className="px-5 py-4 font-semibold text-gray-900">{s.name}</td>
                                                <td className="px-5 py-4 text-gray-500">{s.email}</td>
                                                <td className="px-5 py-4 text-gray-500">{s.room_number || '—'}</td>
                                                <td className="px-5 py-4">
                                                    <span className={`text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1.5 w-fit ${isPresent ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                        {isPresent ? <><CheckCircle2 className="w-3 h-3" /> Present</> : <><XCircle className="w-3 h-3" /> Absent</>}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <button onClick={() => toggle(s.id)}
                                                        className={`relative inline-flex w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none ${isPresent ? 'bg-green-500' : 'bg-red-400'}`}>
                                                        <span className={`inline-block w-4 h-4 bg-white rounded-full shadow transform transition-transform duration-200 mt-1 ${isPresent ? 'translate-x-6' : 'translate-x-1'}`} />
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        <button onClick={handleSubmit} disabled={submitting}
                            className="flex items-center gap-2 bg-[#1B3A6B] hover:bg-[#152d53] text-white font-semibold px-8 py-3 rounded-xl text-sm transition-colors shadow-sm disabled:opacity-50">
                            {submitting ? 'Saving attendance...' : <><Save className="w-4 h-4" /> Save Attendance</>}
                        </button>
                    </>
                )}
            </main>
        </div>
    );
};

export default Attendance;
