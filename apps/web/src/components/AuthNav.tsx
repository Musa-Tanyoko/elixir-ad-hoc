import { useState } from "react";
import { motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Link } from "react-router-dom";

export default function AuthNav() {
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <>
            {/* Navbar */}
            <header className="fixed top-0 left-0 right-0 flex items-center justify-between p-6 z-50">
                <Link to="/" className="text-2xl font-bold font-lastico text-white">HYTEL</Link>
                <button
                    onClick={() => setMenuOpen(true)}
                    className="p-2 text-white/80 hover:text-white transition-colors"
                    aria-label="Open menu"
                >
                    <Menu size={28} />
                </button>
            </header>

            {/* Hamburger Menu Overlay */}
            {menuOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black text-white flex flex-col p-8 z-50"
                >
                    {/* Close button */}
                    <button
                        onClick={() => setMenuOpen(false)}
                        className="absolute top-6 right-6 text-gray-300 hover:text-white"
                        aria-label="Close menu"
                    >
                        <X size={32} />
                    </button>

                    {/* Menu items */}
                    <nav className="flex-1 flex flex-col justify-center items-center space-y-8 text-2xl font-semibold">
                        <Link to="/features" onClick={() => setMenuOpen(false)} className="hover:text-gray-300 transition-colors">Features</Link>
                        <Link to="/pricing" onClick={() => setMenuOpen(false)} className="hover:text-gray-300 transition-colors">Pricing</Link>
                        <Link to="/about" onClick={() => setMenuOpen(false)} className="hover:text-gray-300 transition-colors">About</Link>
                        <Link to="/contact" onClick={() => setMenuOpen(false)} className="hover:text-gray-300 transition-colors">Contact</Link>
                    </nav>

                    {/* Auth buttons at bottom */}
                    <div className="mt-auto flex flex-col gap-4">
                        <Link
                            to="/login"
                            className="text-center px-6 py-3 rounded-full bg-white text-black font-medium hover:bg-gray-100 transition-colors"
                            onClick={() => setMenuOpen(false)}
                        >
                            Log In
                        </Link>
                        <Link
                            to="/signup"
                            className="text-center px-6 py-3 rounded-full border border-white font-medium hover:bg-white/10 transition-colors"
                            onClick={() => setMenuOpen(false)}
                        >
                            Sign Up
                        </Link>
                    </div>
                </motion.div>
            )}
        </>
    );
}
