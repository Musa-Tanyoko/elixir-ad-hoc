import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function PreLoginNav() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const location = useLocation();

    return (
        <nav className="fixed top-0 right-0 z-50 p-6">
            {/* Hamburger Menu Button */}
            <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="text-white p-2 hover:bg-white/10 rounded-lg transition-colors backdrop-blur-md"
                aria-label="Toggle menu"
            >
                <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d={isMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"}
                    />
                </svg>
            </button>

            {/* Navigation Menu */}
            <div
                className={`absolute top-full right-0 mt-2 w-48 py-2 bg-white/10 backdrop-blur-md backdrop-filter border border-white/20 rounded-lg shadow-xl transition-all transform origin-top-right ${isMenuOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'
                    }`}
            >
                <Link
                    to="/login"
                    className={`block px-4 py-2 text-sm text-white hover:bg-white/10 transition-colors ${location.pathname === '/login' ? 'bg-white/20' : ''
                        }`}
                >
                    Login
                </Link>
                <Link
                    to="/signup"
                    className={`block px-4 py-2 text-sm text-white hover:bg-white/10 transition-colors ${location.pathname === '/signup' ? 'bg-white/20' : ''
                        }`}
                >
                    Sign Up
                </Link>
            </div>
        </nav>
    );
}
