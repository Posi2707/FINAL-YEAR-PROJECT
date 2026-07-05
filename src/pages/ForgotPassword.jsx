import { useState } from 'react';
import { Link } from 'react-router-dom';
import { resetPassword } from '../services/authService';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');
        setLoading(true);
        try {
            await resetPassword(email);
            setMessage('Password reset email sent. Please check your inbox.');
        } catch (err) {
            const msgs = {
                'auth/user-not-found': '❌ No account found with this email address.',
                'auth/invalid-email':  '❌ Please enter a valid email address.',
                'auth/network-request-failed': '🌐 Network error — check your internet connection.',
            };
            setError(msgs[err.code] || '❌ Failed to send reset email. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-[#F8FAFC]">
            {/* Top decorative stripe */}
            <div className="fixed top-0 left-0 right-0 h-1.5 bg-[#1B3A6B] z-10"></div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 w-full max-w-md p-8 relative overflow-hidden">
                {/* Header */}
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm bg-[#1B3A6B] text-[#C9A034] shadow-sm">
                        DU
                    </div>
                    <div>
                        <p className="font-bold text-gray-900" style={{ fontFamily: '"Playfair Display", serif' }}>Dominion University</p>
                        <p className="text-[#1B3A6B] text-xs font-semibold italic">"Raising Generational Leaders"</p>
                    </div>
                </div>

                <h2 className="text-2xl font-bold mb-2 text-gray-900" style={{ fontFamily: '"Playfair Display", serif' }}>
                    Reset Password
                </h2>
                <p className="text-gray-500 text-sm mb-8">
                    Enter your registered email and we&apos;ll send you a reset link.
                </p>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-1.5">Email Address</label>
                        <input
                            id="email" type="email" value={email}
                            onChange={e => setEmail(e.target.value)}
                            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3A6B]/20 focus:border-[#1B3A6B] transition-all"
                            placeholder="your.email@dominion.edu.ng" required
                        />
                    </div>

                    {message && (
                        <div className="bg-emerald-50 border border-emerald-100 text-emerald-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
                            <span>✅</span> {message}
                        </div>
                    )}
                    {error && (
                        <div className="bg-rose-50 border border-rose-100 text-rose-600 px-4 py-3 rounded-xl text-sm">{error}</div>
                    )}

                    <button type="submit" disabled={loading}
                        className="w-full py-3.5 bg-[#1B3A6B] hover:bg-[#152d53] text-white font-bold rounded-xl text-sm transition-colors shadow-sm disabled:opacity-70 disabled:cursor-not-allowed mt-2 flex items-center justify-center gap-2">
                        {loading
                            ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Sending...</>
                            : 'Send Reset Link'}
                    </button>
                </form>

                <div className="mt-8 pt-6 border-t border-gray-100 text-center">
                    <Link to="/login" className="text-sm font-bold text-[#1B3A6B] hover:text-[#2e56a0] transition-colors flex items-center justify-center gap-1.5">
                        <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                            <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
                        </svg>
                        Back to Sign In
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;
