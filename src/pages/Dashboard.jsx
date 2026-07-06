import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { logoutUser } from '../services/authService';
import { useNavigate } from 'react-router-dom';
import { getAllAllocations, getAllRooms } from '../services/hostelService';
import { getAllComplaints } from '../services/complaintService';

const Dashboard = () => {
    const { userData } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await logoutUser();
            navigate('/login');
        } catch (error) {
            console.error('Error logging out:', error);
        }
    };

    // Dashboard statistics state
    const [totalRooms, setTotalRooms] = useState(0);
    const [availableRooms, setAvailableRooms] = useState(0);
    const [occupiedRooms, setOccupiedRooms] = useState(0);
    const [pendingComplaints, setPendingComplaints] = useState(0);
    const [statsLoading, setStatsLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            setStatsLoading(true);
            try {
                // Fetch total rooms
                const rooms = await getAllRooms();
                const total = rooms?.length || 0;
                // Fetch allocations (active room assignments)
                const allocations = await getAllAllocations();
                const occupied = allocations?.filter(a => a.status === 'active').length || 0;
                const available = total - occupied;
                setTotalRooms(total);
                setOccupiedRooms(occupied);
                setAvailableRooms(available);
                // Fetch pending complaints
                const complaints = await getAllComplaints();
                const pending = complaints?.filter(c => c.status === 'pending').length || 0;
                setPendingComplaints(pending);
            } catch (e) {
                console.error('Failed to load dashboard stats', e);
            } finally {
                setStatsLoading(false);
            }
        };
        fetchStats();
    }, [userData?.uid]);

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">
                                Hostel Management System
                            </h1>
                            <p className="text-sm text-gray-600">Dominion University</p>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="text-right">
                                <p className="text-sm font-medium text-gray-900">{userData?.name}</p>
                                <p className="text-xs text-gray-600 capitalize">{userData?.role}</p>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="btn-secondary"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="mb-8">
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">
                        Welcome back, {userData?.name}!
                    </h2>
                    <p className="text-gray-600">
                        Here's what's happening with your hostel management today.
                    </p>
                </div>

                {/* Dashboard Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* Card 1 - View Allocations */}
                    <div className="card hover:shadow-lg transition-shadow cursor-pointer">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-900">Room Allocations</h3>
                            <div className="bg-primary-100 p-3 rounded-lg">
                                <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                                </svg>
                            </div>
                        </div>
                        <p className="text-gray-600 text-sm">View and manage room allocations</p>
                    </div>

                    {/* Card 2 - Apply for Hostel */}
                    {userData?.role === 'student' && (
                        <div className="card hover:shadow-lg transition-shadow cursor-pointer">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold text-gray-900">Apply for Hostel</h3>
                                <div className="bg-secondary-100 p-3 rounded-lg">
                                    <svg className="w-6 h-6 text-secondary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                    </svg>
                                </div>
                            </div>
                            <p className="text-gray-600 text-sm">Submit a new hostel application</p>
                        </div>
                    )}

                    {/* Card 3 - Report Issue */}
                    {userData?.role === 'student' && (
                        <div className="card hover:shadow-lg transition-shadow cursor-pointer">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold text-gray-900">Report Issue</h3>
                                <div className="bg-red-100 p-3 rounded-lg">
                                    <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                    </svg>
                                </div>
                            </div>
                            <p className="text-gray-600 text-sm">Submit a complaint or issue</p>
                        </div>
                    )}

                    {/* Card 4 - Manage Students (Admin/Warden) */}
                    {(userData?.role === 'admin' || userData?.role === 'warden') && (
                        <div className="card hover:shadow-lg transition-shadow cursor-pointer">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold text-gray-900">Manage Students</h3>
                                <div className="bg-green-100 p-3 rounded-lg">
                                    <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                                    </svg>
                                </div>
                            </div>
                            <p className="text-gray-600 text-sm">View and manage student records</p>
                        </div>
                    )}

                    {/* Card 5 - Manage Rooms (Admin/Warden) */}
                    {(userData?.role === 'admin' || userData?.role === 'warden') && (
                        <div className="card hover:shadow-lg transition-shadow cursor-pointer">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold text-gray-900">Manage Rooms</h3>
                                <div className="bg-yellow-100 p-3 rounded-lg">
                                    <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                    </svg>
                                </div>
                            </div>
                            <p className="text-gray-600 text-sm">Manage room inventory and availability</p>
                        </div>
                    )}

                    {/* Card 6 - View Complaints (Admin/Warden) */}
                    {(userData?.role === 'admin' || userData?.role === 'warden') && (
                        <div className="card hover:shadow-lg transition-shadow cursor-pointer">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold text-gray-900">View Complaints</h3>
                                <div className="bg-purple-100 p-3 rounded-lg">
                                    <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                    </svg>
                                </div>
                            </div>
                            <p className="text-gray-600 text-sm">Review and resolve student complaints</p>
                        </div>
                    )}
                </div>

                {/* Quick Stats */}
                <div className="mt-8">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Quick Statistics</h3>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        {/* Total Rooms */}
                        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                            <p className="text-sm text-gray-600 mb-1">Total Rooms</p>
                            <p className="text-3xl font-bold text-gray-900">
                                {statsLoading ? <span className="animate-pulse bg-gray-200 h-6 w-12 inline-block rounded"></span> : totalRooms}
                            </p>
                        </div>
                        {/* Available Rooms */}
                        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                            <p className="text-sm text-gray-600 mb-1">Available Rooms</p>
                            <p className="text-3xl font-bold text-green-600">
                                {statsLoading ? <span className="animate-pulse bg-gray-200 h-6 w-12 inline-block rounded"></span> : availableRooms}
                            </p>
                        </div>
                        {/* Occupied Rooms */}
                        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                            <p className="text-sm text-gray-600 mb-1">Occupied Rooms</p>
                            <p className="text-3xl font-bold text-blue-600">
                                {statsLoading ? <span className="animate-pulse bg-gray-200 h-6 w-12 inline-block rounded"></span> : occupiedRooms}
                            </p>
                        </div>
                        {/* Pending Complaints */}
                        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                            <p className="text-sm text-gray-600 mb-1">Pending Complaints</p>
                            <p className="text-3xl font-bold text-red-600">
                                {statsLoading ? <span className="animate-pulse bg-gray-200 h-6 w-12 inline-block rounded"></span> : pendingComplaints}
                            </p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Dashboard;
