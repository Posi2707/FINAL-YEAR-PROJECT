import {
    collection,
    addDoc,
    getDocs,
    query,
    where,
    orderBy,
    Timestamp
} from 'firebase/firestore';
import { db } from '../config/firebase';

/**
 * Record student attendance
 * @param {object} attendanceData - Attendance data
 * @returns {Promise} Document reference
 */
export const recordAttendance = async (attendanceData) => {
    try {
        const attendance = {
            ...attendanceData,
            check_in_time: Timestamp.now(),
            date: Timestamp.now(),
            // recorded_date is a plain YYYY-MM-DD string passed in from the form for grouping
            recorded_date: attendanceData.recorded_date || new Date().toISOString().split('T')[0],
        };

        return await addDoc(collection(db, 'attendance'), attendance);
    } catch (error) {
        console.error('Error recording attendance:', error);
        throw error;
    }
};

/**
 * Get attendance records for a specific student
 * @param {string} studentId - Student ID
 * @returns {Promise<Array>} Array of attendance records
 */
export const getStudentAttendance = async (studentId) => {
    try {
        const q = query(
            collection(db, 'attendance'),
            where('student_id', '==', studentId),
            orderBy('date', 'desc')
        );
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error('Error getting student attendance:', error);
        throw error;
    }
};

/**
 * Get all attendance records
 * @returns {Promise<Array>} Array of all attendance records
 */
export const getAllAttendance = async () => {
    try {
        const q = query(collection(db, 'attendance'), orderBy('date', 'desc'));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error('Error getting attendance records:', error);
        throw error;
    }
};

/**
 * Get attendance records for a specific room
 * @param {string} roomId - Room ID
 * @returns {Promise<Array>} Array of attendance records
 */
export const getRoomAttendance = async (roomId) => {
    try {
        const q = query(
            collection(db, 'attendance'),
            where('room_id', '==', roomId),
            orderBy('date', 'desc')
        );
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error('Error getting room attendance:', error);
        throw error;
    }
};
