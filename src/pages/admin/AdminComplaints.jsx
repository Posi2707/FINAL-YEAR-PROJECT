import { useState, useEffect } from 'react';
import { getAllComplaints, updateComplaintStatus } from '../../services/complaintService';
import { sendNotification } from '../../services/notificationService';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import { AlertCircle, Inbox, RefreshCw, CheckCircle2 } from 'lucide-react';

const statusConfig = {
    pending: { label: 'Pending', color: 'bg-yellow-100 text-yellow-700' },
    'in-progress': { label: 'In Progress', color: 'bg-blue-100 text-blue-700' },
    resolved: { label: 'Resolved', color: 'bg-green-100 text-green-700' },
};

const AdminComplaints = () => {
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
                'in-progress': `Your complaint "${complaint.subject}" is now being reviewed.`,
                resolved: `Your complaint "${complaint.subject}" has been resolved.`,
            };
            if (msgs[newStatus]) await sendNotification(complaint.student_id, msgs[newStatus], 'complaint');
            load();
        } catch (e) { console.error(e); }
        finally { setActionId(null); }
    };

    const filtered = filter === 'all' ? complaints : complaints.filter(c => c.status === filter);
    const summary = {
        all: complaints.length,
        pending: complaints.filter(c => c.status === 'pending').length,
        'in-progress': complaints.filter(c => c.status === 'in-progress').length,
        resolved: complaints.filter(c => c.status === 'resolved').length,
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            <Topbar />
            <Sidebar />
            <main className="pt-[70px] pl-64 p-8 transition-all duration-300">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-900 mb-1">All Complaints</h1>
                    <p className="text-gray-500 text-sm">System-wide complaint management</p>
                </div>

                {/* Summary row */}
                <div className="grid grid-cols-4 gap-4 mb-6">
                    {[['all', 'Total', 'bg-gray-100 text-gray-700'], ['pending', 'Pending', 'bg-yellow-100 text-yellow-700'], ['in-progress', 'In Progress', 'bg-blue-100 text-blue-700'], ['resolved', 'Resolved', 'bg-green-100 text-green-700']].map(([k, l, c]) => (
                        <button key={k} onClick={() => setFilter(k)} className={`rounded-xl p-4 text-center border-2 transition ${filter === k ? 'border-slate-800' : 'border-transparent'} ${c}`}>
                            <p className="text-2xl font-bold">{summary[k]}</p>
                            <p className="text-xs font-semibold mt-1">{l}</p>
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
                                <div key={c.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                    <div className="flex items-start justify-between gap-4 flex-wrap">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                                                <h3 className="font-bold text-gray-900">{c.subject}</h3>
                                                <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${cfg.color}`}>{cfg.label}</span>
                                                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{c.category}</span>
                                            </div>
                                            <p className="text-sm text-gray-500 mb-2">By: <strong>{c.student_name}</strong> · {c.student_email}</p>
                                            <p className="text-sm text-gray-700">{c.description}</p>
                                            <p className="text-xs text-gray-400 mt-2">
                                                Filed: {c.created_at?.toDate?.()?.toLocaleDateString() || '—'}
                                                {c.resolved_at && ` · Resolved: ${c.resolved_at.toDate?.()?.toLocaleDateString()}`}
                                            </p>
                                        </div>
                                        <div className="flex flex-col gap-2 flex-shrink-0">
                                            {c.status === 'pending' && (
                                                <button onClick={() => handleStatus(c, 'in-progress')} disabled={actionId === c.id}
                                                    className="flex items-center gap-1.5 text-xs bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold px-3 py-2 rounded-lg transition">
                                                    <RefreshCw className="w-3 h-3" /> In Progress
                                                </button>
                                            )}
                                            {c.status !== 'resolved' && (
                                                <button onClick={() => handleStatus(c, 'resolved')} disabled={actionId === c.id}
                                                    className="flex items-center gap-1.5 text-xs bg-green-50 hover:bg-green-100 text-green-700 font-semibold px-3 py-2 rounded-lg transition">
                                                    <CheckCircle2 className="w-3 h-3" /> Resolve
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

export default AdminComplaints;
