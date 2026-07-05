import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from '../services/authService';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '', email: '', password: '', confirmPassword: '',
        role: 'student', studentId: '', course: '', phone: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const getErrorMessage = (code) => {
        const messages = {
            'auth/email-already-in-use':   '❌ An account with this email already exists. Try logging in instead.',
            'auth/invalid-email':          '❌ Please enter a valid email address.',
            'auth/weak-password':          '❌ Password is too weak. Use at least 6 characters.',
            'auth/network-request-failed': '🌐 Network error — please check your internet connection and try again.',
        };
        return messages[code] || '❌ Registration failed. Please try again.';
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (formData.password !== formData.confirmPassword) { setError('Passwords do not match'); return; }
        if (formData.password.length < 6) { setError('Password must be at least 6 characters'); return; }
        setLoading(true);
        try {
            const userData = { name: formData.name, role: formData.role, phone: formData.phone };
            if (formData.role === 'student') { userData.student_id = formData.studentId; userData.course = formData.course; }
            await registerUser(formData.email, formData.password, userData);
            navigate('/');
        } catch (error) {
            setError(getErrorMessage(error.code));
        } finally {
            setLoading(false);
        }
    };

    const roleColors = { student: '#1B3A6B', warden: '#166534', admin: '#6B21A8' };
    const roleLabels = { student: 'Student', warden: 'Hall Warden', admin: 'Administrator' };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-[#F8FAFC]">
            {/* Top decorative stripe */}
            <div className="fixed top-0 left-0 right-0 h-1.5 bg-[#1B3A6B] z-10"></div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 w-full max-w-2xl overflow-hidden mt-6 mb-6">

                {/* Header Banner - Clean white style instead of colored block */}
                <div className="px-8 pt-8 pb-6 border-b border-gray-100 relative">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm bg-[#1B3A6B] text-[#C9A034] shadow-sm">DU</div>
                            <div>
                                <p className="font-bold text-gray-900" style={{ fontFamily: '"Playfair Display", serif' }}>Dominion University</p>
                                <p className="text-[#1B3A6B] text-xs font-semibold italic">"Raising Generational Leaders"</p>
                            </div>
                        </div>
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900" style={{ fontFamily: '"Playfair Display", serif' }}>Create Your Account</h2>
                    <p className="text-gray-500 text-sm mt-1">Register for the official hostel accommodation portal</p>
                </div>

                <div className="p-8">
                    {/* Role selector - Clean modern pills */}
                    <div className="mb-8">
                        <label className="block text-sm font-semibold text-gray-700 mb-3">Registering Role:</label>
                        <div className="flex flex-wrap gap-2">
                            {['student', 'warden', 'admin'].map(r => (
                                <button key={r} type="button"
                                    onClick={() => setFormData(p => ({ ...p, role: r }))}
                                    className={`py-2 px-5 rounded-full border text-sm font-semibold transition-all ${
                                        formData.role === r 
                                            ? 'bg-[#1B3A6B] border-[#1B3A6B] text-white shadow-sm' 
                                            : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
                                    }`}>
                                    {roleLabels[r]}
                                </button>
                            ))}
                        </div>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name *</label>
                                <input name="name" type="text" value={formData.name} onChange={handleChange} 
                                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3A6B]/20 focus:border-[#1B3A6B] transition-all" 
                                    placeholder="e.g. Oluwaseun Badiya" required />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email Address *</label>
                                <input name="email" type="email" value={formData.email} onChange={handleChange} 
                                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3A6B]/20 focus:border-[#1B3A6B] transition-all" 
                                    placeholder="name@dominion.edu.ng" required />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone Number *</label>
                                <input name="phone" type="tel" value={formData.phone} onChange={handleChange} 
                                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3A6B]/20 focus:border-[#1B3A6B] transition-all" 
                                    placeholder="+234 801 234 5678" required />
                            </div>

                            {formData.role === 'student' && (
                                <>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Matric / Student ID *</label>
                                        <input name="studentId" type="text" value={formData.studentId} onChange={handleChange} 
                                            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3A6B]/20 focus:border-[#1B3A6B] transition-all" 
                                            placeholder="e.g. DU/2023/0489" required />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Course of Study *</label>
                                        <input name="course" type="text" value={formData.course} onChange={handleChange} 
                                            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3A6B]/20 focus:border-[#1B3A6B] transition-all" 
                                            placeholder="e.g. Computer Science" required />
                                    </div>
                                </>
                            )}

                            <div className="md:col-span-2 border-t border-gray-100 my-1 pt-4"></div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password *</label>
                                <input name="password" type="password" value={formData.password} onChange={handleChange} 
                                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3A6B]/20 focus:border-[#1B3A6B] transition-all" 
                                    placeholder="Min. 6 characters" required />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Confirm Password *</label>
                                <input name="confirmPassword" type="password" value={formData.confirmPassword} onChange={handleChange} 
                                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3A6B]/20 focus:border-[#1B3A6B] transition-all" 
                                    placeholder="Repeat password" required />
                            </div>
                        </div>

                        {error && <div className="bg-rose-50 border border-rose-100 text-rose-600 px-4 py-3 rounded-xl text-sm mt-6">{error}</div>}

                        <div className="mt-8">
                            <button type="submit" disabled={loading}
                                className="w-full py-3.5 bg-[#1B3A6B] hover:bg-[#152d53] text-white font-bold rounded-xl text-sm transition-colors shadow-sm disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                                {loading
                                    ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Creating account...</>
                                    : 'Register Account'}
                            </button>
                        </div>

                        <div className="mt-8 text-center">
                            <p className="text-gray-500 text-sm">
                                Already have an account?{' '}
                                <Link to="/login" className="font-bold text-[#1B3A6B] hover:text-[#2e56a0] transition-colors">Sign in here</Link>
                            </p>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Register;
