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
 * Send a notification to a specific user
 */
export const sendNotification = async (userId, message, type = 'info') => {
    try {
        return await addDoc(collection(db, 'notifications'), {
            userId,
            message,
            type,
            read: false,
            created_at: Timestamp.now()
        });
    } catch (error) {
        console.error('Error sending notification:', error);
        throw error;
    }
};

/**
 * Get all notifications for a user (unread first)
 */
export const getUserNotifications = async (userId) => {
    try {
        const q = query(
            collection(db, 'notifications'),
            where('userId', '==', userId),
            orderBy('created_at', 'desc')
        );
        const snapshot = await getDocs(q);
        return snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    } catch (error) {
        console.error('Error fetching notifications:', error);
        throw error;
    }
};

/**
 * Mark a notification as read
 */
export const markAsRead = async (notificationId) => {
    try {
        return await updateDoc(doc(db, 'notifications', notificationId), { read: true });
    } catch (error) {
        console.error('Error marking notification as read:', error);
        throw error;
    }
};

/**
 * Mark all notifications for a user as read
 */
export const markAllAsRead = async (userId) => {
    try {
        const notifications = await getUserNotifications(userId);
        const unread = notifications.filter(n => !n.read);
        await Promise.all(unread.map(n => markAsRead(n.id)));
    } catch (error) {
        console.error('Error marking all notifications as read:', error);
        throw error;
    }
};
