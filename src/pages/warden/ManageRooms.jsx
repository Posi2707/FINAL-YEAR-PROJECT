import { useState, useEffect } from 'react';
import { getAllHostels, getAllRooms, addHostel, addRoom, updateRoom } from '../../services/hostelService';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import { BedDouble, Plus, Building2, CheckCircle2, XCircle, Inbox, Lock } from 'lucide-react';

const ManageRooms = () => {
    const [hostels, setHostels] = useState([]);
    const [rooms, setRooms] = useState([]);
    const [activeTab, setActiveTab] = useState('rooms');
    const [hostelForm, setHostelForm] = useState({ name: '', type: 'male', address: '', capacity: '' });
    const [roomForm, setRoomForm] = useState({ hostel_id: '', room_number: '', type: 'single', price: '', description: '' });
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    const load = async () => {
        const [h, r] = await Promise.all([getAllHostels(), getAllRooms()]);
        setHostels(h);
        setRooms(r);
    };

    useEffect(() => { load(); }, []);

    const handleAddHostel = async (e) => {
        e.preventDefault();
        setLoading(true); setSuccess(''); setError('');
        try {
            await addHostel(hostelForm);
            setSuccess('Hostel added successfully.');
            setHostelForm({ name: '', type: 'male', address: '', capacity: '' });
            load();
        } catch (err) { setError(err.message); }
        finally { setLoading(false); }
    };

    const handleAddRoom = async (e) => {
        e.preventDefault();
        setLoading(true); setSuccess(''); setError('');
        try {
            const hostel = hostels.find(h => h.id === roomForm.hostel_id);
            await addRoom({ ...roomForm, hostel_name: hostel?.name || '' });
            setSuccess('Room added successfully.');
            setRoomForm({ hostel_id: '', room_number: '', type: 'single', price: '', description: '' });
            load();
        } catch (err) { setError(err.message); }
        finally { setLoading(false); }
    };

    const toggleAvailability = async (room) => {
        try {
            await updateRoom(room.id, { is_available: !room.is_available });
            load();
        } catch (e) { console.error(e); }
    };

    const getHostelName = (id) => hostels.find(h => h.id === id)?.name || '—';

    const tabs = [
        { id: 'rooms', label: 'Rooms List', icon: BedDouble },
        { id: 'add-room', label: 'Add Room', icon: Plus },
        { id: 'add-hostel', label: 'Add Hostel', icon: Building2 },
    ];

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            <Topbar />
            <Sidebar />
            <main className="pt-[70px] pl-64 p-8 transition-all duration-300">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-900 mb-1 font-heading">Manage Rooms</h1>
                    <p className="text-gray-500 text-sm font-body">Manage hostels, rooms, and their availability</p>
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

                {/* Tabs */}
                <div className="flex gap-2 mb-6 border-b border-gray-200">
                    {tabs.map(t => {
                        const Icon = t.icon;
                        return (
                            <button key={t.id} onClick={() => setActiveTab(t.id)}
                                className={`flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-t-xl transition-all duration-200 ${
                                    activeTab === t.id 
                                        ? 'bg-white border-x border-t border-gray-200 text-[#1B3A6B] -mb-px shadow-sm' 
                                        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                                }`}>
                                <Icon className="w-4 h-4" />
                                {t.label}
                            </button>
                        );
                    })}
                </div>

                {/* Rooms List Tab */}
                {activeTab === 'rooms' && (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        {rooms.length === 0 ? (
                            <div className="p-16 text-center text-gray-400">
                                <Inbox className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                                <p className="font-medium">No rooms found. Use "Add Room" to get started.</p>
                            </div>
                        ) : (
                            <table className="w-full text-sm">
                                <thead className="bg-gray-50 border-b border-gray-200 font-heading">
                                    <tr>
                                        {['Room No.', 'Hostel', 'Type', 'Price (₦)', 'Status', 'Action'].map(h => (
                                            <th key={h} className="text-left px-5 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wide">{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 font-body">
                                    {rooms.map(room => (
                                        <tr key={room.id} className="hover:bg-gray-50 transition">
                                            <td className="px-5 py-4 font-bold text-gray-900">Room {room.room_number}</td>
                                            <td className="px-5 py-4 text-gray-600">{getHostelName(room.hostel_id)}</td>
                                            <td className="px-5 py-4 capitalize text-gray-600">{room.type}</td>
                                            <td className="px-5 py-4 text-gray-600">{room.price ? Number(room.price).toLocaleString() : '—'}</td>
                                            <td className="px-5 py-4">
                                                <span className={`text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1.5 w-fit ${room.is_available ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                    {room.is_available ? <><CheckCircle2 className="w-3 h-3" /> Available</> : <><Lock className="w-3 h-3" /> Occupied</>}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4">
                                                <button onClick={() => toggleAvailability(room)}
                                                    className={`text-xs font-semibold px-4 py-2 rounded-lg transition-all duration-200 ${room.is_available ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-green-50 text-green-600 hover:bg-green-100'}`}>
                                                    {room.is_available ? 'Mark Occupied' : 'Mark Available'}
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                )}

                {/* Add Room Tab */}
                {activeTab === 'add-room' && (
                    <div className="max-w-xl bg-white rounded-xl shadow-sm border border-gray-200 p-8">
                        <h2 className="text-lg font-bold text-gray-900 mb-6 font-heading">Add New Room</h2>
                        <form onSubmit={handleAddRoom} className="space-y-5">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Hostel *</label>
                                    <select value={roomForm.hostel_id} onChange={e => setRoomForm(p => ({ ...p, hostel_id: e.target.value }))} className="input-field" required>
                                        <option value="">-- Select hostel --</option>
                                        {hostels.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Room Number *</label>
                                    <input type="text" value={roomForm.room_number} onChange={e => setRoomForm(p => ({ ...p, room_number: e.target.value }))} className="input-field" placeholder="e.g. A101" required />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Room Type *</label>
                                    <select value={roomForm.type} onChange={e => setRoomForm(p => ({ ...p, type: e.target.value }))} className="input-field" required>
                                        <option value="single">Single</option>
                                        <option value="double">Double</option>
                                        <option value="triple">Triple</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Price per Semester (₦)</label>
                                    <input type="number" value={roomForm.price} onChange={e => setRoomForm(p => ({ ...p, price: e.target.value }))} className="input-field" placeholder="e.g. 50000" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                                <textarea value={roomForm.description} onChange={e => setRoomForm(p => ({ ...p, description: e.target.value }))} className="input-field resize-none" rows={3} placeholder="Optional room details..." />
                            </div>
                            <button type="submit" disabled={loading} className="flex items-center justify-center gap-2 bg-[#1B3A6B] hover:bg-[#152d53] text-white font-semibold w-full py-3 rounded-xl transition-all duration-200 disabled:opacity-50 shadow-sm">
                                {loading ? 'Adding...' : <><Plus className="w-4 h-4" /> Add Room</>}
                            </button>
                        </form>
                    </div>
                )}

                {/* Add Hostel Tab */}
                {activeTab === 'add-hostel' && (
                    <div className="max-w-xl bg-white rounded-xl shadow-sm border border-gray-200 p-8">
                        <h2 className="text-lg font-bold text-gray-900 mb-6 font-heading">Add New Hostel</h2>
                        <form onSubmit={handleAddHostel} className="space-y-5">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Hostel Name *</label>
                                    <input type="text" value={hostelForm.name} onChange={e => setHostelForm(p => ({ ...p, name: e.target.value }))} className="input-field" placeholder="e.g. Grace Hall" required />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Type *</label>
                                    <select value={hostelForm.type} onChange={e => setHostelForm(p => ({ ...p, type: e.target.value }))} className="input-field">
                                        <option value="male">Male</option>
                                        <option value="female">Female</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Address / Block</label>
                                <input type="text" value={hostelForm.address} onChange={e => setHostelForm(p => ({ ...p, address: e.target.value }))} className="input-field" placeholder="e.g. Block A, North Campus" />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Total Capacity</label>
                                <input type="number" value={hostelForm.capacity} onChange={e => setHostelForm(p => ({ ...p, capacity: e.target.value }))} className="input-field" placeholder="e.g. 120" />
                            </div>
                            <button type="submit" disabled={loading} className="flex items-center justify-center gap-2 bg-[#1B3A6B] hover:bg-[#152d53] text-white font-semibold w-full py-3 rounded-xl transition-all duration-200 disabled:opacity-50 shadow-sm">
                                {loading ? 'Adding...' : <><Building2 className="w-4 h-4" /> Add Hostel</>}
                            </button>
                        </form>
                    </div>
                )}
            </main>
        </div>
    );
};

export default ManageRooms;
