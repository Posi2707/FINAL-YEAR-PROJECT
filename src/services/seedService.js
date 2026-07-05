import {
    collection,
    addDoc,
    getDocs,
    setDoc,
    doc,
    query,
    where,
    Timestamp,
    deleteDoc,
    updateDoc
} from 'firebase/firestore';
import { 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut 
} from 'firebase/auth';
import { db, auth } from '../config/firebase';

// Pre-configured demo credentials
export const DEMO_CREDENTIALS = {
    admin: { email: 'admin@dominion.edu.ng', password: 'password123', name: 'Dr. Samuel Alao (Admin)', role: 'admin' },
    warden: { email: 'warden@dominion.edu.ng', password: 'password123', name: 'Mrs. Funke Oladele (Warden)', role: 'warden' },
    student: { email: 'student@dominion.edu.ng', password: 'password123', name: 'Olamiposi Badiya', role: 'student', student_id: 'DU/2023/0489', course: 'Computer Science', phone: '08123456789' },
    adewale: { email: 'adewale@dominion.edu.ng', password: 'password123', name: 'Adewale Yusuf', role: 'student', student_id: 'DU/2023/0012', course: 'Computer Science', phone: '08023456789' },
    fatima: { email: 'fatima@dominion.edu.ng', password: 'password123', name: 'Fatima Bello', role: 'student', student_id: 'DU/2023/0145', course: 'Biochemistry', phone: '08134567890' },
    chidi: { email: 'chidi@dominion.edu.ng', password: 'password123', name: 'Chidi Okafor', role: 'student', student_id: 'DU/2023/0389', course: 'Software Engineering', phone: '09056789012' }
};

/**
 * Helper to register or sign-in a demo user in Firebase Authentication 
 * and set their Firestore profile.
 */
const getOrCreateUser = async (email, password, userData) => {
    try {
        // Try creating the user
        const credential = await createUserWithEmailAndPassword(auth, email, password);
        const uid = credential.user.uid;
        
        // Write profile
        const userCollection = userData.role === 'student' ? 'students' : 'staff';
        await setDoc(doc(db, userCollection, uid), {
            ...userData,
            email: email,
            created_at: Timestamp.now()
        });
        return uid;
    } catch (error) {
        if (error.code === 'auth/email-already-in-use') {
            // If already exists, sign in to retrieve their UID
            const credential = await signInWithEmailAndPassword(auth, email, password);
            const uid = credential.user.uid;
            
            // Overwrite/update Firestore profile to ensure clean state
            const userCollection = userData.role === 'student' ? 'students' : 'staff';
            await setDoc(doc(db, userCollection, uid), {
                ...userData,
                email: email,
                created_at: Timestamp.now()
            });
            return uid;
        } else {
            console.error(`Error in getOrCreateUser for ${email}:`, error);
            throw error;
        }
    }
};

/**
 * Clear existing collections to prevent duplicate garbage data
 */
const clearCollection = async (collectionName) => {
    try {
        const snap = await getDocs(collection(db, collectionName));
        for (const d of snap.docs) {
            await deleteDoc(doc(db, collectionName, d.id));
        }
        console.log(`Cleared collection: ${collectionName}`);
    } catch (e) {
        console.error(`Error clearing ${collectionName}:`, e);
    }
};

/**
 * Seed Firestore with demo data (Hostels, Rooms, Bookings, Complaints, Attendance)
 */
export const seedDemoDatabase = async () => {
    try {
        console.log("Starting database seeding...");

        // 1. Get or create UIDs in Firebase Auth for all accounts
        const adminUid = await getOrCreateUser(DEMO_CREDENTIALS.admin.email, DEMO_CREDENTIALS.admin.password, {
            name: DEMO_CREDENTIALS.admin.name,
            role: 'admin',
            phone: '08011223344'
        });

        const wardenUid = await getOrCreateUser(DEMO_CREDENTIALS.warden.email, DEMO_CREDENTIALS.warden.password, {
            name: DEMO_CREDENTIALS.warden.name,
            role: 'warden',
            phone: '08099887766'
        });

        const studentUid = await getOrCreateUser(DEMO_CREDENTIALS.student.email, DEMO_CREDENTIALS.student.password, {
            name: DEMO_CREDENTIALS.student.name,
            role: 'student',
            student_id: DEMO_CREDENTIALS.student.student_id,
            course: DEMO_CREDENTIALS.student.course,
            phone: DEMO_CREDENTIALS.student.phone
        });

        const adewaleUid = await getOrCreateUser(DEMO_CREDENTIALS.adewale.email, DEMO_CREDENTIALS.adewale.password, {
            name: DEMO_CREDENTIALS.adewale.name,
            role: 'student',
            student_id: DEMO_CREDENTIALS.adewale.student_id,
            course: DEMO_CREDENTIALS.adewale.course,
            phone: DEMO_CREDENTIALS.adewale.phone
        });

        const fatimaUid = await getOrCreateUser(DEMO_CREDENTIALS.fatima.email, DEMO_CREDENTIALS.fatima.password, {
            name: DEMO_CREDENTIALS.fatima.name,
            role: 'student',
            student_id: DEMO_CREDENTIALS.fatima.student_id,
            course: DEMO_CREDENTIALS.fatima.course,
            phone: DEMO_CREDENTIALS.fatima.phone
        });

        const chidiUid = await getOrCreateUser(DEMO_CREDENTIALS.chidi.email, DEMO_CREDENTIALS.chidi.password, {
            name: DEMO_CREDENTIALS.chidi.name,
            role: 'student',
            student_id: DEMO_CREDENTIALS.chidi.student_id,
            course: DEMO_CREDENTIALS.chidi.course,
            phone: DEMO_CREDENTIALS.chidi.phone
        });

        // 2. Clear transactional data
        await clearCollection('hostels');
        await clearCollection('rooms');
        await clearCollection('complaints');
        await clearCollection('attendance');
        await clearCollection('bookings');
        await clearCollection('allocations');
        await clearCollection('notifications');

        // 3. Create Hostels
        const hostelsRef = collection(db, 'hostels');
        const hostels = [
            { name: 'Grace Hall (Female)', type: 'female', address: 'Block A, East Campus', capacity: 100 },
            { name: 'El-Shaddai Hall (Female)', type: 'female', address: 'Block B, East Campus', capacity: 120 },
            { name: 'Mercy Hall (Male)', type: 'male', address: 'Block C, West Campus', capacity: 100 },
            { name: 'Legacy Hall (Male)', type: 'male', address: 'Block D, West Campus', capacity: 80 }
        ];

        const hostelIds = {};
        for (const h of hostels) {
            const docRef = await addDoc(hostelsRef, {
                ...h,
                created_at: Timestamp.now()
            });
            hostelIds[h.name] = docRef.id;
        }

        // 4. Create Rooms for Hostels
        const roomsRef = collection(db, 'rooms');
        const roomList = [
            // Grace Hall Rooms
            { hostel_name: 'Grace Hall (Female)', room_number: '101', type: 'double', price: 150000, capacity: 2, description: 'Ground floor double room near the main lobby.' },
            { hostel_name: 'Grace Hall (Female)', room_number: '102', type: 'single', price: 250000, capacity: 1, description: 'Premium single occupant room with private study desk.' },
            { hostel_name: 'Grace Hall (Female)', room_number: '103', type: 'triple', price: 100000, capacity: 3, description: 'Triple occupancy sharing room.' },
            { hostel_name: 'Grace Hall (Female)', room_number: '201', type: 'double', price: 160000, capacity: 2, description: 'First floor double room with balcony view.' },
            
            // El-Shaddai Hall Rooms
            { hostel_name: 'El-Shaddai Hall (Female)', room_number: '101', type: 'double', price: 150000, capacity: 2, description: 'Spacious double occupancy room.' },
            { hostel_name: 'El-Shaddai Hall (Female)', room_number: '102', type: 'single', price: 250000, capacity: 1, description: 'Ensuite single study room.' },
            
            // Mercy Hall Rooms
            { hostel_name: 'Mercy Hall (Male)', room_number: '101', type: 'double', price: 150000, capacity: 2, description: 'Standard male double room close to facilities.' },
            { hostel_name: 'Mercy Hall (Male)', room_number: '102', type: 'single', price: 250000, capacity: 1, description: 'Quiet single room perfect for final years.' },
            { hostel_name: 'Mercy Hall (Male)', room_number: '103', type: 'triple', price: 100000, capacity: 3, description: 'Three bed sharing unit with cupboards.' },
            { hostel_name: 'Mercy Hall (Male)', room_number: '201', type: 'double', price: 160000, capacity: 2, description: 'First floor double bed space.' },

            // Legacy Hall Rooms
            { hostel_name: 'Legacy Hall (Male)', room_number: '101', type: 'double', price: 150000, capacity: 2, description: 'Double sharing workspace.' },
            { hostel_name: 'Legacy Hall (Male)', room_number: '102', type: 'single', price: 250000, capacity: 1, description: 'Deluxe private room.' }
        ];

        const roomIds = {};
        for (const r of roomList) {
            const hId = hostelIds[r.hostel_name];
            const docRef = await addDoc(roomsRef, {
                hostel_id: hId,
                hostel_name: r.hostel_name,
                room_number: r.room_number,
                type: r.type,
                price: r.price,
                capacity: r.capacity,
                description: r.description,
                is_available: true,
                created_at: Timestamp.now()
            });
            roomIds[`${r.hostel_name}_Room_${r.room_number}`] = docRef.id;
        }

        // 5. Seed Bookings & Allocations (approved or pending)
        // A. Adewale Yusuf gets Mercy Hall 101 - Approved
        const adewaleRoomId = roomIds['Mercy Hall (Male)_Room_101'];
        await addDoc(collection(db, 'bookings'), {
            student_id: adewaleUid,
            student_name: DEMO_CREDENTIALS.adewale.name,
            student_email: DEMO_CREDENTIALS.adewale.email,
            matric_number: DEMO_CREDENTIALS.adewale.student_id,
            room_id: adewaleRoomId,
            room_number: '101',
            room_type: 'double',
            hostel_id: hostelIds['Mercy Hall (Male)'],
            hostel_name: 'Mercy Hall (Male)',
            status: 'approved',
            created_at: Timestamp.fromDate(new Date(Date.now() - 5 * 24 * 60 * 60 * 1000))
        });
        await addDoc(collection(db, 'allocations'), {
            student_id: adewaleUid,
            student_name: DEMO_CREDENTIALS.adewale.name,
            student_email: DEMO_CREDENTIALS.adewale.email,
            matric_number: DEMO_CREDENTIALS.adewale.student_id,
            room_id: adewaleRoomId,
            room_number: '101',
            hostel_id: hostelIds['Mercy Hall (Male)'],
            hostel_name: 'Mercy Hall (Male)',
            status: 'active',
            allocated_date: Timestamp.fromDate(new Date(Date.now() - 5 * 24 * 60 * 60 * 1000))
        });
        await updateDoc(doc(db, 'rooms', adewaleRoomId), { is_available: false });

        // B. Fatima Bello gets Grace Hall 102 - Approved
        const fatimaRoomId = roomIds['Grace Hall (Female)_Room_102'];
        await addDoc(collection(db, 'bookings'), {
            student_id: fatimaUid,
            student_name: DEMO_CREDENTIALS.fatima.name,
            student_email: DEMO_CREDENTIALS.fatima.email,
            matric_number: DEMO_CREDENTIALS.fatima.student_id,
            room_id: fatimaRoomId,
            room_number: '102',
            room_type: 'single',
            hostel_id: hostelIds['Grace Hall (Female)'],
            hostel_name: 'Grace Hall (Female)',
            status: 'approved',
            created_at: Timestamp.fromDate(new Date(Date.now() - 4 * 24 * 60 * 60 * 1000))
        });
        await addDoc(collection(db, 'allocations'), {
            student_id: fatimaUid,
            student_name: DEMO_CREDENTIALS.fatima.name,
            student_email: DEMO_CREDENTIALS.fatima.email,
            matric_number: DEMO_CREDENTIALS.fatima.student_id,
            room_id: fatimaRoomId,
            room_number: '102',
            hostel_id: hostelIds['Grace Hall (Female)'],
            hostel_name: 'Grace Hall (Female)',
            status: 'active',
            allocated_date: Timestamp.fromDate(new Date(Date.now() - 4 * 24 * 60 * 60 * 1000))
        });
        await updateDoc(doc(db, 'rooms', fatimaRoomId), { is_available: false });

        // C. Chidi Okafor requests Legacy Hall 101 - Pending
        const chidiRoomId = roomIds['Legacy Hall (Male)_Room_101'];
        await addDoc(collection(db, 'bookings'), {
            student_id: chidiUid,
            student_name: DEMO_CREDENTIALS.chidi.name,
            student_email: DEMO_CREDENTIALS.chidi.email,
            matric_number: DEMO_CREDENTIALS.chidi.student_id,
            room_id: chidiRoomId,
            room_number: '101',
            room_type: 'double',
            hostel_id: hostelIds['Legacy Hall (Male)'],
            hostel_name: 'Legacy Hall (Male)',
            status: 'pending',
            created_at: Timestamp.fromDate(new Date(Date.now() - 1 * 24 * 60 * 60 * 1000))
        });

        // D. Main Demo Student (Olamiposi Badiya) gets Legacy Hall 102 - Approved
        const studentRoomId = roomIds['Legacy Hall (Male)_Room_102'];
        await addDoc(collection(db, 'bookings'), {
            student_id: studentUid,
            student_name: DEMO_CREDENTIALS.student.name,
            student_email: DEMO_CREDENTIALS.student.email,
            matric_number: DEMO_CREDENTIALS.student.student_id,
            room_id: studentRoomId,
            room_number: '102',
            room_type: 'single',
            hostel_id: hostelIds['Legacy Hall (Male)'],
            hostel_name: 'Legacy Hall (Male)',
            status: 'approved',
            created_at: Timestamp.fromDate(new Date(Date.now() - 2 * 24 * 60 * 60 * 1000))
        });
        await addDoc(collection(db, 'allocations'), {
            student_id: studentUid,
            student_name: DEMO_CREDENTIALS.student.name,
            student_email: DEMO_CREDENTIALS.student.email,
            matric_number: DEMO_CREDENTIALS.student.student_id,
            room_id: studentRoomId,
            room_number: '102',
            hostel_id: hostelIds['Legacy Hall (Male)'],
            hostel_name: 'Legacy Hall (Male)',
            status: 'active',
            allocated_date: Timestamp.fromDate(new Date(Date.now() - 2 * 24 * 60 * 60 * 1000))
        });
        await updateDoc(doc(db, 'rooms', studentRoomId), { is_available: false });

        // 6. Seed Complaints
        const complaintsRef = collection(db, 'complaints');
        const complaints = [
            {
                student_id: adewaleUid,
                student_name: DEMO_CREDENTIALS.adewale.name,
                title: 'Restroom Water Leakage',
                description: 'The sink pipe in the west wing toilet is leaking, flooding the entrance.',
                category: 'plumbing',
                hostel_name: 'Mercy Hall (Male)',
                room_number: '101',
                status: 'pending',
                created_at: Timestamp.fromDate(new Date(Date.now() - 3 * 24 * 60 * 60 * 1000))
            },
            {
                student_id: fatimaUid,
                student_name: DEMO_CREDENTIALS.fatima.name,
                title: 'Broken Reading Desk Lamp',
                description: 'The study lamp switch is broken and sparking when turned on.',
                category: 'electrical',
                hostel_name: 'Grace Hall (Female)',
                room_number: '102',
                status: 'in-progress',
                created_at: Timestamp.fromDate(new Date(Date.now() - 2 * 24 * 60 * 60 * 1000))
            },
            {
                student_id: adewaleUid,
                student_name: DEMO_CREDENTIALS.adewale.name,
                title: 'Window Pane Damaged',
                description: 'A glass pane on the window was shattered during yesterday\'s storm.',
                category: 'carpentry',
                hostel_name: 'Mercy Hall (Male)',
                room_number: '101',
                status: 'resolved',
                created_at: Timestamp.fromDate(new Date(Date.now() - 4 * 24 * 60 * 60 * 1000)),
                resolved_at: Timestamp.fromDate(new Date(Date.now() - 2 * 24 * 60 * 60 * 1000))
            },
            {
                student_id: studentUid,
                student_name: DEMO_CREDENTIALS.student.name,
                title: 'Wardrobe Door Lock Jammed',
                description: 'The key won\'t turn in the lock of my room wardrobe cabinet.',
                category: 'carpentry',
                hostel_name: 'Legacy Hall (Male)',
                room_number: '102',
                status: 'pending',
                created_at: Timestamp.fromDate(new Date(Date.now() - 1 * 24 * 60 * 60 * 1000))
            }
        ];

        for (const c of complaints) {
            await addDoc(complaintsRef, c);
        }

        // 7. Seed Attendance Logs
        const attendanceRef = collection(db, 'attendance');
        const attendanceLogs = [];
        const studentList = [
            { uid: studentUid, info: DEMO_CREDENTIALS.student, room: '102' },
            { uid: adewaleUid, info: DEMO_CREDENTIALS.adewale, room: '101' },
            { uid: fatimaUid, info: DEMO_CREDENTIALS.fatima, room: '102' },
            { uid: chidiUid, info: DEMO_CREDENTIALS.chidi, room: '101' }
        ];

        // Generate attendance history over the last 5 days
        for (let i = 0; i < 5; i++) {
            const dateObj = new Date();
            dateObj.setDate(dateObj.getDate() - i);
            
            for (const s of studentList) {
                // Determine status for charts variety
                let status = 'present';
                if (s.uid === chidiUid && i % 2 === 0) {
                    status = 'absent';
                } else if (i === 4 && s.uid === adewaleUid) {
                    status = 'absent'; 
                } else if (i === 2 && s.uid === studentUid) {
                    status = 'absent';
                }

                attendanceLogs.push({
                    student_id: s.uid,
                    student_name: s.info.name,
                    matric_number: s.info.student_id,
                    room_number: s.room,
                    status,
                    marked_by: 'Mrs. Funke Oladele (Warden)',
                    check_in_time: Timestamp.fromDate(dateObj),
                    date: Timestamp.fromDate(dateObj)
                });
            }
        }

        for (const a of attendanceLogs) {
            await addDoc(attendanceRef, a);
        }

        // 8. Sign out the auth account we were logged into during registration
        await signOut(auth);
        console.log("Seeding complete! Logged out successfully.");
        return true;
    } catch (e) {
        console.error("Seeding failed with error:", e);
        // Make sure we sign out in case of errors
        try { await signOut(auth); } catch(err) {}
        throw e;
    }
};
