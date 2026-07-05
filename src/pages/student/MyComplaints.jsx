import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getStudentComplaints } from '../../services/complaintService';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import { Search, Inbox, AlertCircle, Clock, CheckCircle2 } from 'lucide-react';

const statusConfig = {
    pending: { label: 'Pending', color: 'bg-yellow-100 text-yellow-700', dot: 'bg-yellow-400', icon: Clock },
    'in-progress': { label: 'In Progress', color: 'bg-blue-100 text-blue-700', dot: 'bg-blue-400', icon: AlertCircle },
    resolved: { label: 'Resolved', color: 'bg-green-100 text-green-700', dot: 'bg-green-400', icon: CheckCircle2 },
};

const MyComplaints = () => {
    const { currentUser } = useAuth();
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getStudentComplaints(currentUser.uid)
            .then(setComplaints).catch(console.error)
            .finally(() => setLoading(false));
    }, [currentUser.uid]);

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            <Topbar />
            <Sidebar />
            <main className="pt-[70px] pl-64 p-8 transition-all duration-300">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-gray-900 mb-1 font-heading">My Complaints</h1>
                    <p className="text-gray-500 text-sm font-body">Track the status of your reported issues</p>
                </div>

                {loading ? (
                    <div className="flex justify-center py-16"><div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>
                ) : complaints.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-16 text-center">
                        <Inbox className="w-16 h-16 mx-auto mb-4 text-gray-200" />
                        <h2 className="text-xl font-bold text-gray-800 mb-2 font-heading">No Complaints Filed</h2>
                        <p className="text-gray-500 font-body">You haven't submitted any complaints yet.</p>
                    </div>
                ) : (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50 border-b border-gray-200 font-heading">
                                <tr>
                                    {['Category', 'Subject', 'Description', 'Date Filed', 'Status'].map(h => (
                                        <th key={h} className="text-left px-5 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wide">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 font-body">
                                {complaints.map(c => {
                                    const cfg = statusConfig[c.status] || statusConfig.pending;
                                    const StatusIcon = cfg.icon;
                                    return (
                                        <tr key={c.id} className="hover:bg-gray-50 transition duration-150">
                                            <td className="px-5 py-4 font-bold text-gray-800">{c.category}</td>
                                            <td className="px-5 py-4 text-gray-700 font-semibold">{c.subject}</td>
                                            <td className="px-5 py-4 text-gray-500 max-w-xs truncate">{c.description}</td>
                                            <td className="px-5 py-4 text-gray-500">{c.created_at?.toDate?.()?.toLocaleDateString() || '—'}</td>
                                            <td className="px-5 py-4">
                                                <span className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full w-fit ${cfg.color}`}>
                                                    <StatusIcon className="w-3.5 h-3.5" />
                                                    {cfg.label}
                                                </span>
                                            </td>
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

export default MyComplaints;
