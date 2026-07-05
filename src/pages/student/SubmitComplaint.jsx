import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { submitComplaint } from '../../services/complaintService';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import { Info, CheckCircle2, XCircle, Send } from 'lucide-react';

const categories = ['Maintenance', 'Noise & Disturbance', 'Security', 'Cleanliness', 'Electrical/Plumbing', 'Other'];

const SubmitComplaint = () => {
    const { currentUser, userData } = useAuth();
    const [form, setForm] = useState({ category: '', subject: '', description: '' });
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');
        try {
            await submitComplaint({
                student_id: currentUser.uid,
                student_name: userData.name,
                student_email: userData.email,
                ...form
            });
            setSuccess('Your complaint has been submitted successfully. The warden will review it shortly.');
            setForm({ category: '', subject: '', description: '' });
        } catch (e) {
            setError(e.message || 'Failed to submit complaint.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            <Topbar />
            <Sidebar />
            <main className="pt-[70px] pl-64 p-8 transition-all duration-300">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-gray-900 mb-1 font-heading">Submit a Complaint</h1>
                    <p className="text-gray-500 text-sm font-body">Report an issue to your hostel warden</p>
                </div>

                <div className="max-w-2xl bg-white rounded-xl shadow-sm border border-gray-100 p-8">
                    {success && (
                        <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl p-4 mb-6 flex items-center gap-3">
                            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                            <p className="text-sm font-body">{success}</p>
                        </div>
                    )}
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-6 flex items-center gap-3">
                            <XCircle className="w-5 h-5 flex-shrink-0" />
                            <p className="text-sm font-body">{error}</p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Category *</label>
                            <select
                                value={form.category}
                                onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
                                className="input-field"
                                required
                            >
                                <option value="">-- Select a category --</option>
                                {categories.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Subject *</label>
                            <input
                                type="text"
                                value={form.subject}
                                onChange={e => setForm(p => ({ ...p, subject: e.target.value }))}
                                className="input-field"
                                placeholder="Brief title for your complaint"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Description *</label>
                            <textarea
                                value={form.description}
                                onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                                className="input-field resize-none font-body"
                                rows={5}
                                placeholder="Please describe the issue in detail..."
                                required
                            />
                        </div>

                        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-700 flex items-center gap-3">
                            <Info className="w-5 h-5 flex-shrink-0" />
                            <p>Submitting as: <strong>{userData?.name}</strong> ({userData?.email})</p>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-[#1B3A6B] hover:bg-[#152d53] text-white font-bold w-full py-4 rounded-xl text-base transition-all duration-200 shadow-md flex items-center justify-center gap-3 disabled:opacity-50"
                        >
                            {loading ? 'Submitting...' : <><Send className="w-5 h-5" /> Submit Complaint</>}
                        </button>
                    </form>
                </div>
            </main>
        </div>
    );
};

export default SubmitComplaint;
