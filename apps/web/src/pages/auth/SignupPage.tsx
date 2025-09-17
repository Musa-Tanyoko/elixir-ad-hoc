import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, Eye, EyeOff } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from '../../context/AuthContext';
import { BackgroundBlob } from '../../components/BackgroundBlob';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';

export function SignupPage() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState<string>('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { signup } = useAuth();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (!formData.name || !formData.email || !formData.password) {
                throw new Error('All fields are required');
            }
            if (formData.password !== formData.confirmPassword) {
                throw new Error('Passwords do not match');
            }
            if (formData.password.length < 6) {
                throw new Error('Password must be at least 6 characters long');
            }
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(formData.email)) {
                throw new Error('Please enter a valid email address');
            }

            await signup(formData.name, formData.email, formData.password);
            navigate('/home');
        } catch (err: any) {
            console.error('Signup error:', err);
            setError(err.message || 'Failed to create account');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-black relative overflow-hidden">
            <BackgroundBlob />

            {/* Navigation ... */}
            <nav className="absolute top-0 left-0 right-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center">
                            <Link to="/" className="text-white text-xl font-bold">
                                Hytel
                            </Link>
                        </div>
                        <div className="flex md:hidden">
                            <Button
                                variant="ghost"
                                onClick={() => setMenuOpen(!menuOpen)}
                                className="text-white/70 hover:text-white hover:bg-white/10"
                            >
                                {menuOpen ? (
                                    <X className="h-6 w-6" />
                                ) : (
                                    <Menu className="h-6 w-6" />
                                )}
                            </Button>
                        </div>
                        <div className="hidden md:flex items-center space-x-4">
                            <Link
                                to="/login"
                                className="text-white/70 hover:text-white hover:bg-white/10 px-3 py-2 rounded-lg transition-colors"
                            >
                                Sign In
                            </Link>
                        </div>
                    </div>
                </div>
                {menuOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="md:hidden bg-black/20 backdrop-blur-xl"
                    >
                        <div className="px-2 pt-2 pb-3 space-y-1">
                            <Link
                                to="/login"
                                className="text-white/70 hover:text-white hover:bg-white/10 block px-3 py-2 rounded-lg transition-colors"
                            >
                                Sign In
                            </Link>
                        </div>
                    </motion.div>
                )}
            </nav>

            {/* Signup Form */}
            <div className="min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8">
                <div className="max-w-md w-full">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-black/20 backdrop-blur-xl border border-white/10 rounded-xl p-8 shadow-2xl"
                    >
                        <div className="text-center mb-8">
                            <h1 className="text-2xl font-bold text-white mb-2">Create Account</h1>
                            <p className="text-white/70">Sign up to get started</p>
                        </div>

                        {error && (
                            <div className="mb-4 p-4 bg-rose-500/20 border border-rose-500/30 text-rose-300 rounded-lg">
                                <p className="text-sm">{error}</p>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Name and Email Inputs ... */}
                            <div>
                                <label className="block text-sm font-medium text-white/70 mb-2">
                                    Name
                                </label>
                                <Input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                                    className="bg-white/5 border-white/10 text-white"
                                    placeholder="Enter your name"
                                    required
                                    disabled={loading}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-white/70 mb-2">
                                    Email
                                </label>
                                <Input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                                    className="bg-white/5 border-white/10 text-white"
                                    placeholder="Enter your email"
                                    required
                                    disabled={loading}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-white/70 mb-2">
                                    Password
                                </label>
                                <div className="relative">
                                    <Input
                                        type={showPassword ? 'text' : 'password'}
                                        value={formData.password}
                                        onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                                        className="bg-white/5 border-white/10 text-white pr-10"
                                        placeholder="Enter your password"
                                        required
                                        disabled={loading}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        // --- CHANGE MADE HERE: Changed icon color to be visible ---
                                        className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-400 hover:text-gray-600"
                                        aria-label="Toggle password visibility"
                                    >
                                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-white/70 mb-2">
                                    Confirm Password
                                </label>
                                <div className="relative">
                                    <Input
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        value={formData.confirmPassword}
                                        onChange={(e) => setFormData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                                        className="bg-white/5 border-white/10 text-white pr-10"
                                        placeholder="Confirm your password"
                                        required
                                        disabled={loading}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        // --- CHANGE MADE HERE: Changed icon color to be visible ---
                                        className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-400 hover:text-gray-600"
                                        aria-label="Toggle confirm password visibility"
                                    >
                                        {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                    </button>
                                </div>
                            </div>

                            <Button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-white/10 text-white hover:bg-white/20"
                            >
                                {loading ? 'Creating Account...' : 'Create Account'}
                            </Button>
                        </form>

                        <div className="mt-6 text-center">
                            <p className="text-white/50">
                                Already have an account?{' '}
                                <Link to="/login" className="text-white/70 hover:text-white">
                                    Sign in
                                </Link>
                            </p>
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}