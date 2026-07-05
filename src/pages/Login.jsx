import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loginUser } from '../services/authService';
import { seedDemoDatabase, DEMO_CREDENTIALS } from '../services/seedService';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [seeding, setSeeding] = useState(false);
    const [seedMessage, setSeedMessage] = useState('');
    const navigate = useNavigate();

    const handleQuickLogin = (role) => {
        const creds = DEMO_CREDENTIALS[role];
        if (creds) {
            setEmail(creds.email);
            setPassword(creds.password);
        }
    };

    const handleSeedDatabase = async () => {
        setSeeding(true);
        setSeedMessage('');
        setError('');
        try {
            await seedDemoDatabase();
            setSeedMessage('✅ Database seeded! Use Quick Login options.');
        } catch (err) {
            setError(`❌ Seeding failed: ${err.message}`);
        } finally {
            setSeeding(false);
        }
    };

    const getErrorMessage = (code) => {
        const messages = {
            'auth/invalid-credential':        '❌ Incorrect email or password. Please check and try again.',
            'auth/user-not-found':            '❌ No account found with this email. Please register first.',
            'auth/wrong-password':            '❌ Incorrect password. Try again or use "Forgot password?".',
            'auth/invalid-email':             '❌ Please enter a valid email address.',
            'auth/user-disabled':             '❌ This account has been disabled. Contact the administrator.',
            'auth/too-many-requests':         '⚠️ Too many failed attempts. Please wait a few minutes and try again.',
            'auth/network-request-failed':    '🌐 Network error — please check your internet connection and try again.',
        };
        return messages[code] || '❌ Login failed. Please try again.';
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await loginUser(email, password);
            navigate('/');
        } catch (error) {
            setError(getErrorMessage(error.code));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-gray-50">
            {/* Left panel — clean branding matching dashboard */}
            <div className="hidden lg:flex flex-col justify-between w-[45%] p-12 bg-white border-r border-gray-200 relative overflow-hidden">
                {/* Subtle top accent */}
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#1B3A6B]"></div>
                
                {/* Logo / Brand */}
                <div className="relative z-10">
                    <div className="flex items-center gap-4 mb-10">
                        <div className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl font-bold bg-[#1B3A6B] text-[#C9A034] shadow-sm">
                            DU
                        </div>
                        <div>
                            <p className="text-[#1B3A6B] font-bold text-xl leading-tight" style={{ fontFamily: '"Playfair Display", serif' }}>
                                Dominion University
                            </p>
                            <p className="text-gray-500 text-sm font-medium">Ibadan, Nigeria</p>
                        </div>
                    </div>
                    
                    <h1 className="text-4xl font-bold text-gray-900 leading-snug mb-4" style={{ fontFamily: '"Playfair Display", serif' }}>
                        Hostel Management Portal
                    </h1>
                    
                    {/* Incorporating School Motto */}
                    <div className="inline-block px-4 py-2 bg-blue-50 border border-blue-100 rounded-lg mb-8">
                        <p className="text-[#1B3A6B] font-semibold text-sm italic">
                            "Raising Generational Leaders"
                        </p>
                    </div>

                    <p className="text-gray-600 text-base leading-relaxed max-w-sm">
                        Welcome to the official accommodation portal. A streamlined platform for managing seamless university hostel experiences.
                    </p>
                </div>

                {/* Feature highlights without emojis - clean and professional */}
                <div className="relative z-10 space-y-5">
                    {[
                        { title: 'Room Allocation', desc: 'Digital assignments and management' },
                        { title: 'Booking Requests', desc: 'Streamlined approval workflows' },
                        { title: 'Student Welfare', desc: 'Centralized complaint resolution' },
                    ].map(f => (
                        <div key={f.title} className="flex items-start gap-4">
                            <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                                <div className="w-2.5 h-2.5 rounded-full bg-[#1B3A6B]"></div>
                            </div>
                            <div>
                                <p className="text-gray-900 font-semibold text-sm">{f.title}</p>
                                <p className="text-gray-500 text-xs mt-0.5">{f.desc}</p>
                            </div>
                        </div>
                    ))}
                    
                    <p className="text-gray-400 text-xs mt-8 pt-6 border-t border-gray-100">
                        © {new Date().getFullYear()} Dominion University · ICT Directorate
                    </p>
                </div>
            </div>

            {/* Right panel — login form */}
            <div className="flex-1 flex items-center justify-center p-6 bg-[#F8FAFC]">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 w-full max-w-md p-8 lg:p-10 relative">
                    
                    {/* Mobile logo */}
                    <div className="flex items-center gap-3 mb-8 lg:hidden">
                        <div className="w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm bg-[#1B3A6B] text-[#C9A034]">DU</div>
                        <div>
                            <p className="font-bold text-gray-900 text-sm" style={{ fontFamily: '"Playfair Display", serif' }}>Dominion University</p>
                            <p className="text-[#1B3A6B] text-xs italic">Raising Generational Leaders</p>
                        </div>
                    </div>

                    <div className="mb-8">
                        <h2 className="text-2xl font-bold mb-2 text-gray-900" style={{ fontFamily: '"Playfair Display", serif' }}>Sign In</h2>
                        <p className="text-gray-500 text-sm">Enter your credentials to access the portal</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-1.5">Email Address</label>
                            <input
                                id="email" type="email" value={email}
                                onChange={e => setEmail(e.target.value)}
                                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3A6B]/20 focus:border-[#1B3A6B] transition-all" 
                                placeholder="name@dominion.edu.ng" required
                            />
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-1.5">
                                <label htmlFor="password" className="block text-sm font-semibold text-gray-700">Password</label>
                                <Link to="/forgot-password" className="text-xs font-semibold text-[#1B3A6B] hover:text-[#2e56a0] transition-colors">Forgot password?</Link>
                            </div>
                            <input
                                id="password" type="password" value={password}
                                onChange={e => setPassword(e.target.value)}
                                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3A6B]/20 focus:border-[#1B3A6B] transition-all" 
                                placeholder="••••••••" required
                            />
                        </div>

                        {error && (
                            <div className="bg-rose-50 border border-rose-100 text-rose-600 px-4 py-3 rounded-lg text-sm">{error}</div>
                        )}

                        <button type="submit" disabled={loading}
                            className="w-full py-3 bg-[#1B3A6B] hover:bg-[#152d53] text-white font-bold rounded-xl text-sm transition-colors shadow-sm disabled:opacity-70 disabled:cursor-not-allowed mt-2 flex items-center justify-center gap-2">
                            {loading
                                ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Authenticating...</>
                                : 'Sign In to Portal'}
                        </button>
                    </form>

                    <div className="mt-8 pt-6 border-t border-gray-100 text-center">
                        <p className="text-gray-500 text-sm">
                            New to the portal?{' '}
                            <Link to="/register" className="font-bold text-[#1B3A6B] hover:text-[#2e56a0] transition-colors">Register here</Link>
                        </p>
                    </div>

                    {/* Presentation & Demo Tools */}
                    <div className="mt-6 pt-6 border-t border-gray-100">
                        <div className="bg-blue-50/50 rounded-2xl p-5 border border-blue-100/60 text-left">
                            <p className="text-xs font-bold text-[#1B3A6B] mb-2 uppercase tracking-wider flex items-center gap-1.5 font-heading">
                                🛠️ Presentation &amp; Demo Tools
                            </p>
                            <p className="text-gray-500 text-[11px] mb-4 font-body">
                                Populate Firestore with sample hostels, rooms, complaints, allocations, and attendance logs. Then quick fill:
                            </p>
                            
                            <div className="grid grid-cols-3 gap-2 mb-4">
                                <button 
                                    type="button" 
                                    onClick={() => handleQuickLogin('student')}
                                    className="bg-white hover:bg-blue-50 border border-gray-200 hover:border-[#1B3A6B] text-gray-700 hover:text-[#1B3A6B] text-xs font-bold py-2 rounded-lg transition-all shadow-sm cursor-pointer"
                                >
                                    Student
                                </button>
                                <button 
                                    type="button" 
                                    onClick={() => handleQuickLogin('warden')}
                                    className="bg-white hover:bg-blue-50 border border-gray-200 hover:border-[#1B3A6B] text-gray-700 hover:text-[#1B3A6B] text-xs font-bold py-2 rounded-lg transition-all shadow-sm cursor-pointer"
                                >
                                    Warden
                                </button>
                                <button 
                                    type="button" 
                                    onClick={() => handleQuickLogin('admin')}
                                    className="bg-white hover:bg-blue-50 border border-gray-200 hover:border-[#1B3A6B] text-gray-700 hover:text-[#1B3A6B] text-xs font-bold py-2 rounded-lg transition-all shadow-sm cursor-pointer"
                                >
                                    Admin
                                </button>
                            </div>

                            <button
                                type="button"
                                disabled={seeding}
                                onClick={handleSeedDatabase}
                                className="w-full bg-[#1B3A6B] hover:bg-[#152d53] text-white text-xs font-bold py-2.5 rounded-xl transition-colors flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-50 cursor-pointer"
                            >
                                {seeding ? (
                                    <>
                                        <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        Seeding Demo Data...
                                    </>
                                ) : (
                                    'Reset & Seed Demo Database'
                                )}
                            </button>
                            {seedMessage && (
                                <p className="text-[11px] font-bold text-emerald-600 mt-3 text-center">
                                    {seedMessage}
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
