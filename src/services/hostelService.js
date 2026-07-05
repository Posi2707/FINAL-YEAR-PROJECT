import {
    collection,
    doc,
    getDocs,
    getDoc,
    addDoc,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    Timestamp
} from 'firebase/firestore';
import { db } from '../config/firebase';

/**
 * Add a new hostel
 */
export const addHostel = async (hostelData) => {
    try {
        return await addDoc(collection(db, 'hostels'), {
            ...hostelData,
            created_at: Timestamp.now()
        });
    } catch (error) {
        console.error('Error adding hostel:', error);
        throw error;
    }
};

/**
 * Add a new room to a hostel
 */
export const addRoom = async (roomData) => {
    try {
        return await addDoc(collection(db, 'rooms'), {
            ...roomData,
            is_available: true,
            created_at: Timestamp.now()
        });
    } catch (error) {
        console.error('Error adding room:', error);
        throw error;
    }
};

/**
 * Update a room's details
 */
export const updateRoom = async (roomId, data) => {
    try {
        return await updateDoc(doc(db, 'rooms', roomId), data);
    } catch (error) {
        console.error('Error updating room:', error);
        throw error;
    }
};

/**
 * Get all rooms (across all hostels)
 */
export const getAllRooms = async () => {
    try {
        const snapshot = await getDocs(collection(db, 'rooms'));
        return snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    } catch (error) {
        console.error('Error getting all rooms:', error);
        throw error;
    }
};

/**
 * Submit a booking request (student)
 */
export const submitBookingRequest = async (bookingData) => {
    try {
        return await addDoc(collection(db, 'bookings'), {
            ...bookingData,
            status: 'pending',
            created_at: Timestamp.now()
        });
    } catch (error) {
        console.error('Error submitting booking request:', error);
        throw error;
    }
};

/**
 * Get all booking requests (for warden/admin)
 */
export const getAllBookingRequests = async () => {
    try {
        const q = query(collection(db, 'bookings'), orderBy('created_at', 'desc'));
        const snapshot = await getDocs(q);
        return snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    } catch (error) {
        console.error('Error getting booking requests:', error);
        throw error;
    }
};

/**
 * Update status of a booking (approve/decline)
 */
export const updateBookingStatus = async (bookingId, status, roomId) => {
    try {
        await updateDoc(doc(db, 'bookings', bookingId), {
            status,
            updated_at: Timestamp.now()
        });
        
        // If approved, mark room as unavailable and create an allocation record
        if (status === 'approved') {
            if (roomId) {
                await updateDoc(doc(db, 'rooms', roomId), { is_available: false });
            }
            
            // Fetch booking details to create the allocation document
            const bookingDoc = await getDoc(doc(db, 'bookings', bookingId));
            if (bookingDoc.exists()) {
                const b = bookingDoc.data();
                await addDoc(collection(db, 'allocations'), {
                    student_id: b.student_id || '',
                    student_name: b.student_name || '',
                    student_email: b.student_email || '',
                    matric_number: b.matric_number || '',
                    room_id: b.room_id || '',
                    room_number: b.room_number || '',
                    hostel_id: b.hostel_id || '',
                    hostel_name: b.hostel_name || '',
                    status: 'active',
                    allocated_date: Timestamp.now()
                });
            }
        }
        
        // If declined, make room available again
        if (status === 'declined' && roomId) {
            await updateDoc(doc(db, 'rooms', roomId), { is_available: true });
        }
    } catch (error) {
        console.error('Error updating booking status:', error);
        throw error;
    }
};

/**
 * Get bookings for a specific student
 */
export const getStudentBookings = async (studentId) => {
    try {
        const q = query(
            collection(db, 'bookings'),
            where('student_id', '==', studentId),
            orderBy('created_at', 'desc')
        );
        const snapshot = await getDocs(q);
        return snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    } catch (error) {
        console.error('Error getting student bookings:', error);
        throw error;
    }
};

/**
 * Get all hostels
 * @returns {Promise<Array>} Array of hostels
 */
export const getAllHostels = async () => {
    try {
        const querySnapshot = await getDocs(collection(db, 'hostels'));
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error('Error getting hostels:', error);
        throw error;
    }
};

/**
 * Get rooms for a specific hostel
 * @param {string} hostelId - Hostel ID
 * @returns {Promise<Array>} Array of rooms
 */
export const getRoomsByHostel = async (hostelId) => {
    try {
        const q = query(collection(db, 'rooms'), where('hostel_id', '==', hostelId));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error('Error getting rooms:', error);
        throw error;
    }
};

/**
 * Get available rooms for a specific hostel
 * @param {string} hostelId - Hostel ID
 * @returns {Promise<Array>} Array of available rooms
 */
export const getAvailableRooms = async (hostelId) => {
    try {
        const q = query(
            collection(db, 'rooms'),
            where('hostel_id', '==', hostelId),
            where('is_available', '==', true)
        );
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error('Error getting available rooms:', error);
        throw error;
    }
};

/**
 * Create a new room allocation
 * @param {object} allocationData - Allocation data
 * @returns {Promise} Document reference
 */
export const createAllocation = async (allocationData) => {
    try {
        const allocation = {
            ...allocationData,
            allocated_date: Timestamp.now(),
            status: 'active'
        };

        const docRef = await addDoc(collection(db, 'allocations'), allocation);

        // Update room availability
        await updateDoc(doc(db, 'rooms', allocationData.room_id), {
            is_available: false
        });

        return docRef;
    } catch (error) {
        console.error('Error creating allocation:', error);
        throw error;
    }
};

/**
 * Get allocations for a specific student
 * @param {string} studentId - Student ID
 * @returns {Promise<Array>} Array of allocations
 */
export const getStudentAllocations = async (studentId) => {
    try {
        const q = query(
            collection(db, 'allocations'),
            where('student_id', '==', studentId),
            orderBy('allocated_date', 'desc')
        );
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error('Error getting student allocations:', error);
        throw error;
    }
};

/**
 * Get all allocations
 * @returns {Promise<Array>} Array of all allocations
 */
export const getAllAllocations = async () => {
    try {
        const querySnapshot = await getDocs(collection(db, 'allocations'));
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error('Error getting allocations:', error);
        throw error;
    }
};

/**
 * Update allocation status
 * @param {string} allocationId - Allocation ID
 * @param {string} status - New status
 * @returns {Promise}
 */
export const updateAllocationStatus = async (allocationId, status) => {
    try {
        return await updateDoc(doc(db, 'allocations', allocationId), { status });
    } catch (error) {
        console.error('Error updating allocation status:', error);
        throw error;
    }
};

/**
 * Delete an allocation
 * @param {string} allocationId - Allocation ID
 * @param {string} roomId - Room ID
 * @returns {Promise}
 */
export const deleteAllocation = async (allocationId, roomId) => {
    try {
        await deleteDoc(doc(db, 'allocations', allocationId));

        // Make room available again
        await updateDoc(doc(db, 'rooms', roomId), {
            is_available: true
        });
    } catch (error) {
        console.error('Error deleting allocation:', error);
        throw error;
    }
};
