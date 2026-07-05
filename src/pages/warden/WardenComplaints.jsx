import { useState, useEffect } from 'react';
import { getAllComplaints, updateComplaintStatus } from '../../services/complaintService';
import { sendNotification } from '../../services/notificationService';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import { AlertCircle, RefreshCw, CheckCircle2, Inbox } from 'lucide-react';

const statusConfig = {
    pending: { label: 'Pending', color: 'bg-yellow-100 text-yellow-700' },
    'in-progress': { label: 'In Progress', color: 'bg-blue-100 text-blue-700' },
    resolved: { label: 'Resolved', color: 'bg-green-100 text-green-700' },
};

const WardenComplaints = () => {
    const [complaints, setComplaints] = useState([]);
    const [filter, setFilter] = useState('all');
    const [loading, setLoading] = useState(true);
    const [actionId, setActionId] = useState(null);

    const load = () => getAllComplaints().then(setComplaints).catch(console.error).finally(() => setLoading(false));
    useEffect(() => { load(); }, []);

    const handleStatus = async (complaint, newStatus) => {
        setActionId(complaint.id);
        try {
            await updateComplaintStatus(complaint.id, newStatus);
            const msgs = {
                'in-progress': `Your complaint "${complaint.subject}" is now being reviewed by the warden.`,
                resolved: `Your complaint "${complaint.subject}" has been resolved.`,
            };
            if (msgs[newStatus]) await sendNotification(complaint.student_id, msgs[newStatus], 'complaint');
            load();
        } catch (e) { console.error(e); }
        finally { setActionId(null); }
    };

    const filtered = filter === 'all' ? complaints : complaints.filter(c => c.status === filter);

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            <Topbar />
            <Sidebar />
            <main className="pt-[70px] pl-64 p-8 transition-all duration-300">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-900 mb-1 font-heading">Student Complaints</h1>
                    <p className="text-gray-500 text-sm font-body">Review and resolve issues reported by students</p>
                </div>

                {/* Filter tabs */}
                <div className="flex gap-2 mb-6">
                    {['all', 'pending', 'in-progress', 'resolved'].map(f => (
                        <button key={f} onClick={() => setFilter(f)}
                            className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize transition ${filter === f ? 'bg-slate-800 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                            {f} ({f === 'all' ? complaints.length : complaints.filter(c => c.status === f).length})
                        </button>
                    ))}
                </div>

                {loading ? (
                    <div className="flex justify-center py-16"><div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>
                ) : filtered.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-16 text-center text-gray-400">
                        <Inbox className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                        <p className="font-medium">No {filter !== 'all' ? filter : ''} complaints found.</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {filtered.map(c => {
                            const cfg = statusConfig[c.status] || statusConfig.pending;
                            return (
                                <div key={c.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                                    <div className="flex items-start justify-between gap-4 flex-wrap">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-3 mb-1 flex-wrap">
                                                <h3 className="font-bold text-gray-900 font-heading">{c.subject}</h3>
                                                <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${cfg.color}`}>{cfg.label}</span>
                                                <span className="text-xs bg-gray-100 text-gray-600 px-2.5 py-0.5 rounded-full">{c.category}</span>
                                            </div>
                                            <p className="text-sm text-gray-500 mb-2 font-body">By: <strong>{c.student_name}</strong> ({c.student_email})</p>
                                            <p className="text-sm text-gray-700 font-body">{c.description}</p>
                                            <p className="text-xs text-gray-400 mt-2">Filed: {c.created_at?.toDate?.()?.toLocaleDateString() || '—'}</p>
                                        </div>
                                        <div className="flex flex-col gap-2 flex-shrink-0">
                                            {c.status === 'pending' && (
                                                <button onClick={() => handleStatus(c, 'in-progress')} disabled={actionId === c.id}
                                                    className="flex items-center gap-1.5 text-xs bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold px-3 py-2 rounded-lg transition">
                                                    <RefreshCw className="w-3 h-3" /> Mark In Progress
                                                </button>
                                            )}
                                            {c.status !== 'resolved' && (
                                                <button onClick={() => handleStatus(c, 'resolved')} disabled={actionId === c.id}
                                                    className="flex items-center gap-1.5 text-xs bg-green-50 hover:bg-green-100 text-green-700 font-semibold px-3 py-2 rounded-lg transition">
                                                    <CheckCircle2 className="w-3 h-3" /> Mark Resolved
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
};

export default WardenComplaints;
