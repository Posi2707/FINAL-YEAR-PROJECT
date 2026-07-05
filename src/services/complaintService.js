import {
    collection,
    addDoc,
    getDocs,
    updateDoc,
    doc,
    query,
    where,
    orderBy,
    Timestamp
} from 'firebase/firestore';
import { db } from '../config/firebase';

/**
 * Submit a new complaint
 * @param {object} complaintData - Complaint data
 * @returns {Promise} Document reference
 */
export const submitComplaint = async (complaintData) => {
    try {
        const complaint = {
            ...complaintData,
            status: 'pending',
            created_at: Timestamp.now()
        };

        return await addDoc(collection(db, 'complaints'), complaint);
    } catch (error) {
        console.error('Error submitting complaint:', error);
        throw error;
    }
};

/**
 * Get complaints for a specific student
 * @param {string} studentId - Student ID
 * @returns {Promise<Array>} Array of complaints
 */
export const getStudentComplaints = async (studentId) => {
    try {
        const q = query(
            collection(db, 'complaints'),
            where('student_id', '==', studentId),
            orderBy('created_at', 'desc')
        );
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error('Error getting student complaints:', error);
        throw error;
    }
};

/**
 * Get all complaints
 * @returns {Promise<Array>} Array of all complaints
 */
export const getAllComplaints = async () => {
    try {
        const q = query(collection(db, 'complaints'), orderBy('created_at', 'desc'));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error('Error getting complaints:', error);
        throw error;
    }
};

/**
 * Update complaint status
 * @param {string} complaintId - Complaint ID
 * @param {string} status - New status ('pending', 'in-progress', 'resolved')
 * @returns {Promise}
 */
export const updateComplaintStatus = async (complaintId, status) => {
    try {
        const updateData = { status };

        if (status === 'resolved') {
            updateData.resolved_at = Timestamp.now();
        }

        return await updateDoc(doc(db, 'complaints', complaintId), updateData);
    } catch (error) {
        console.error('Error updating complaint status:', error);
        throw error;
    }
};
