import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    sendPasswordResetEmail
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

/**
 * Register a new user with email and password
 * @param {string} email - User's email
 * @param {string} password - User's password
 * @param {object} userData - Additional user data (name, role, etc.)
 * @returns {Promise} User credential
 */
export const registerUser = async (email, password, userData) => {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Store additional user data in Firestore
        const userCollection = userData.role === 'student' ? 'students' : 'staff';
        await setDoc(doc(db, userCollection, user.uid), {
            ...userData,
            email: user.email,
            created_at: new Date(),
        });

        return userCredential;
    } catch (error) {
        console.error('Error registering user:', error);
        throw error;
    }
};

/**
 * Sign in an existing user
 * @param {string} email - User's email
 * @param {string} password - User's password
 * @returns {Promise} User credential
 */
export const loginUser = async (email, password) => {
    try {
        return await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
        console.error('Error logging in:', error);
        throw error;
    }
};

/**
 * Sign out the current user
 * @returns {Promise}
 */
export const logoutUser = async () => {
    try {
        return await signOut(auth);
    } catch (error) {
        console.error('Error logging out:', error);
        throw error;
    }
};

/**
 * Send password reset email
 * @param {string} email - User's email
 * @returns {Promise}
 */
export const resetPassword = async (email) => {
    try {
        return await sendPasswordResetEmail(auth, email);
    } catch (error) {
        console.error('Error sending password reset email:', error);
        throw error;
    }
};

/**
 * Get current user data from Firestore
 * @param {string} userId - User's ID
 * @returns {Promise} User data
 */
export const getUserData = async (userId) => {
    try {
        // Check in students collection first
        let userDoc = await getDoc(doc(db, 'students', userId));

        if (userDoc.exists()) {
            return { ...userDoc.data(), role: 'student', id: userId };
        }

        // Check in staff collection
        userDoc = await getDoc(doc(db, 'staff', userId));

        if (userDoc.exists()) {
            return { ...userDoc.data(), id: userId };
        }

        return null;
    } catch (error) {
        if (error.code === 'permission-denied') {
            console.warn('Firestore permission denied reading user data — check your Firestore security rules.');
            return null;
        }
        console.error('Error getting user data:', error);
        return null;
    }
};

/**
 * Listen to authentication state changes
 * @param {function} callback - Callback function to handle auth state changes
 * @returns {function} Unsubscribe function
 */
export const onAuthChange = (callback) => {
    return onAuthStateChanged(auth, callback);
};

/**
 * Get all students
 */
export const getAllStudents = async () => {
    try {
        const { getDocs, collection } = await import('firebase/firestore');
        const snapshot = await getDocs(collection(db, 'students'));
        return snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    } catch (error) {
        console.error('Error getting students:', error);
        return [];
    }
};
