import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getAllHostels, getAvailableRooms, submitBookingRequest, getStudentBookings } from '../../services/hostelService';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import { BedDouble, AlertTriangle, CheckCircle2, XCircle, Info, Inbox } from 'lucide-react';

const BookRoom = () => {
    const { currentUser, userData } = useAuth();
    const [hostels, setHostels] = useState([]);
    const [selectedHostel, setSelectedHostel] = useState('');
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadingRooms, setLoadingRooms] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');
    const [existingBooking, setExistingBooking] = useState(null);

    useEffect(() => {
        getAllHostels().then(setHostels).catch(console.error);
        getStudentBookings(currentUser.uid).then(b => b.length > 0 && setExistingBooking(b[0])).catch(() => { });
    }, [currentUser.uid]);

    const handleHostelChange = async (e) => {
        const id = e.target.value;
        setSelectedHostel(id);
        setRooms([]);
        if (!id) return;
        setLoadingRooms(true);
        try {
            const r = await getAvailableRooms(id);
            setRooms(r);
        } catch { setError('Failed to load rooms.'); }
        finally { setLoadingRooms(false); }
    };

    const handleBook = async (room) => {
        if (existingBooking && existingBooking.status !== 'declined') {
            setError('You already have an active or pending booking.');
            return;
        }
        setLoading(true);
        setError('');
        setSuccess('');
        try {
            const hostel = hostels.find(h => h.id === selectedHostel);
            await submitBookingRequest({
                student_id: currentUser.uid,
                student_name: userData.name,
                student_email: userData.email,
                matric_number: userData.student_id || '', // Using student_id consistently
                room_id: room.id,
                room_number: room.room_number,
                room_type: room.type,
                hostel_id: selectedHostel,
                hostel_name: hostel?.name || '',
            });
            setSuccess(`Booking request for Room ${room.room_number} submitted. Awaiting warden approval.`);
            setRooms(prev => prev.filter(r => r.id !== room.id));
        } catch (e) {
            setError(e.message || 'Failed to submit booking request.');
        } finally {
            setLoading(false);
        }
    };

    const typeColor = { single: 'bg-blue-100 text-blue-700', double: 'bg-purple-100 text-purple-700', triple: 'bg-green-100 text-green-700' };

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            <Topbar />
            <Sidebar />
            <main className="pt-[70px] pl-64 p-8 transition-all duration-300">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-gray-900 mb-1 font-heading">Book a Room</h1>
                    <p className="text-gray-500 text-sm font-body">Select a hostel to view available rooms</p>
                </div>

                {existingBooking && existingBooking.status !== 'declined' && (
                    <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-4 mb-6 flex items-center gap-3">
                        <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                        <p className="text-sm">You already have a <strong>{existingBooking.status}</strong> booking for Room <strong>{existingBooking.room_number}</strong>. Cancel or wait for it to be processed before booking another.</p>
                    </div>
                )}

                {success && (
                    <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl p-4 mb-6 flex items-center gap-3">
                        <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                        <p className="text-sm">{success}</p>
                    </div>
                )}
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-6 flex items-center gap-3">
                        <XCircle className="w-5 h-5 flex-shrink-0" />
                        <p className="text-sm">{error}</p>
                    </div>
                )}

                {/* Hostel Selector */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Select Hostel</label>
                    <select
                        value={selectedHostel}
                        onChange={handleHostelChange}
                        className="input-field max-w-md"
                    >
                        <option value="">-- Choose a hostel --</option>
                        {hostels.map(h => (
                            <option key={h.id} value={h.id}>{h.name} ({h.type})</option>
                        ))}
                    </select>
                    {hostels.length === 0 && <p className="text-sm text-gray-400 mt-2 flex items-center gap-1.5"><Info className="w-4 h-4" /> No hostels available yet. Please contact the warden.</p>}
                </div>

                {/* Rooms Grid */}
                {loadingRooms && (
                    <div className="flex items-center gap-2 text-gray-500">
                        <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                        Loading rooms...
                    </div>
                )}
                {!loadingRooms && selectedHostel && rooms.length === 0 && (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-16 text-center text-gray-400">
                        <Inbox className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                        <p className="font-medium">No available rooms in this hostel at the moment.</p>
                    </div>
                )}
                {rooms.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {rooms.map(room => (
                            <div key={room.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition duration-200 group">
                                <div className="bg-[#1B3A6B]/10 group-hover:bg-[#1B3A6B]/20 h-2 transition-colors" />
                                <div className="p-5">
                                    <div className="flex items-start justify-between mb-3">
                                        <h3 className="text-lg font-bold text-gray-900 font-heading">Room {room.room_number}</h3>
                                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${typeColor[room.type] || 'bg-gray-100 text-gray-600'}`}>{room.type}</span>
                                    </div>
                                    {room.price && <p className="text-sm text-gray-500 mb-1 font-body font-semibold">₦{Number(room.price).toLocaleString()} / semester</p>}
                                    {room.description && <p className="text-sm text-gray-400 mb-4 font-body line-clamp-2">{room.description}</p>}
                                    <div className="flex items-center justify-between mt-4">
                                        <span className="text-xs font-bold text-green-600 flex items-center gap-1.5">
                                            <CheckCircle2 className="w-3.5 h-3.5" /> Available
                                        </span>
                                        <button
                                            onClick={() => handleBook(room)}
                                            disabled={loading}
                                            className="bg-[#1B3A6B] hover:bg-[#152d53] text-white font-bold px-4 py-2 rounded-lg text-sm transition-colors shadow-sm disabled:opacity-50"
                                        >
                                            {loading ? 'Booking...' : 'Book Now'}
                                        </button>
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

export default BookRoom;
