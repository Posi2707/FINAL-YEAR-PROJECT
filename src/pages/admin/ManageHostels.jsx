import { useState, useEffect } from 'react';
import { getAllHostels, addHostel, getAllRooms } from '../../services/hostelService';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import { Building2, Plus, X, MapPin, Users, BedDouble, CheckCircle2, XCircle, Inbox } from 'lucide-react';

const ManageHostels = () => {
    const [hostels, setHostels] = useState([]);
    const [rooms, setRooms] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ name: '', type: 'male', address: '', capacity: '' });
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    const load = async () => {
        const [h, r] = await Promise.all([getAllHostels(), getAllRooms()]);
        setHostels(h); setRooms(r);
    };
    useEffect(() => { load(); }, []);

    const roomCount = (hostelId) => rooms.filter(r => r.hostel_id === hostelId).length;
    const availableCount = (hostelId) => rooms.filter(r => r.hostel_id === hostelId && r.is_available).length;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true); setSuccess(''); setError('');
        try {
            await addHostel(form);
            setSuccess('Hostel added successfully!');
            setForm({ name: '', type: 'male', address: '', capacity: '' });
            setShowForm(false);
            load();
        } catch (err) { setError(err.message); }
        finally { setLoading(false); }
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            <Topbar />
            <Sidebar />
            <main className="pt-[70px] pl-64 p-8 transition-all duration-300">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 mb-1">Manage Hostels</h1>
                        <p className="text-gray-500 text-sm">{hostels.length} hostel(s) registered</p>
                    </div>
                    <button onClick={() => setShowForm(!showForm)}
                        className="flex items-center gap-2 bg-[#1B3A6B] hover:bg-[#152d53] text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors shadow-sm">
                        {showForm ? <><X className="w-4 h-4" /> Cancel</> : <><Plus className="w-4 h-4" /> Add Hostel</>}
                    </button>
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

                {showForm && (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                        <h2 className="font-bold text-gray-800 mb-4">New Hostel Details</h2>
                        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Hostel Name *</label>
                                <input type="text" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className="input-field" placeholder="e.g. Grace Hall" required />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Type *</label>
                                <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))} className="input-field">
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Address / Block</label>
                                <input type="text" value={form.address} onChange={e => setForm(p => ({ ...p, address: e.target.value }))} className="input-field" placeholder="e.g. Block A, North Campus" />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Total Capacity</label>
                                <input type="number" value={form.capacity} onChange={e => setForm(p => ({ ...p, capacity: e.target.value }))} className="input-field" placeholder="e.g. 120" />
                            </div>
                            <div className="sm:col-span-2">
                                <button type="submit" disabled={loading}
                                    className="flex items-center gap-2 bg-[#1B3A6B] hover:bg-[#152d53] text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors shadow-sm disabled:opacity-50">
                                    {loading ? 'Adding...' : <><Building2 className="w-4 h-4" /> Add Hostel</>}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {hostels.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-16 text-center text-gray-400">
                        <Inbox className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                        <p className="font-medium">No hostels registered yet.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {hostels.map(h => (
                            <div key={h.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                                <div className={`h-2 ${h.type === 'male' ? 'bg-blue-500' : 'bg-pink-500'}`} />
                                <div className="p-5">
                                    <div className="flex items-start justify-between mb-3">
                                        <h3 className="font-bold text-gray-900 text-lg">{h.name}</h3>
                                        <span className={`text-xs font-medium px-2 py-1 rounded-full capitalize ${h.type === 'male' ? 'bg-blue-100 text-blue-700' : 'bg-pink-100 text-pink-700'}`}>{h.type}</span>
                                    </div>
                                    {h.address && (
                                        <p className="text-sm text-gray-500 mb-1 flex items-center gap-1">
                                            <MapPin className="w-3.5 h-3.5" /> {h.address}
                                        </p>
                                    )}
                                    {h.capacity && (
                                        <p className="text-sm text-gray-500 mb-3 flex items-center gap-1">
                                            <Users className="w-3.5 h-3.5" /> Capacity: {h.capacity}
                                        </p>
                                    )}
                                    <div className="flex gap-2 text-xs">
                                        <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-full font-medium flex items-center gap-1">
                                            <BedDouble className="w-3 h-3" /> {roomCount(h.id)} rooms
                                        </span>
                                        <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium flex items-center gap-1">
                                            <CheckCircle2 className="w-3 h-3" /> {availableCount(h.id)} available
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
};

export default ManageHostels;
