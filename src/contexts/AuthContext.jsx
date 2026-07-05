import { createContext, useContext, useState, useEffect } from 'react';
import { onAuthChange, getUserData } from '../services/authService';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '../config/firebase';

const AuthContext = createContext({});

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthChange(async (user) => {
            setCurrentUser(user);

            if (user) {
                try {
                    let data = await getUserData(user.uid);

                    // Self-healing: if no Firestore profile exists, try to create a minimal one
                    if (!data) {
                        console.warn('No Firestore profile found for user. Attempting auto-repair...');
                        // Try writing a minimal student profile so the user isn't stuck
                        try {
                            const minimalProfile = {
                                name: user.displayName || user.email.split('@')[0],
                                email: user.email,
                                role: 'student',   // default role — user can re-register with correct role
                                created_at: new Date(),
                                auto_created: true,  // flag so we know this was auto-created
                            };
                            await setDoc(doc(db, 'students', user.uid), minimalProfile);
                            data = { ...minimalProfile, id: user.uid };
                            console.info('Auto-created minimal profile for user:', user.uid);
                        } catch (writeErr) {
                            console.error('Auto-repair failed — could not write to Firestore. Check rules.', writeErr);
                        }
                    }

                    setUserData(data);
                } catch (error) {
                    console.error('Error fetching user data:', error);
                    setUserData(null);
                }
            } else {
                setUserData(null);
            }

            setLoading(false);
        });

        return unsubscribe;
    }, []);

    const value = {
        currentUser,
        userData,
        loading,
    };

    // Show full-screen spinner while auth state is resolving
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-gray-500 font-medium">Loading...</p>
                </div>
            </div>
        );
    }

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
