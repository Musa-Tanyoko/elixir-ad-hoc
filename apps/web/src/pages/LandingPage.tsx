import { useState, FormEvent } from "react";
import { motion } from "framer-motion";
import { Menu, X, CheckCircle, AlertCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { ContactService } from "../services/contact";
import { BackgroundBlob } from "../components/BackgroundBlob";

export function LandingPage() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        message: ""
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);

        try {
            await ContactService.submitContactForm({
                ...formData,
                subject: 'Contact Form Submission'
            });

            // Show success message
            setShowSuccess(true);

            // Reset form
            setFormData({ name: "", email: "", message: "" });

            // Hide success message after 5 seconds
            setTimeout(() => {
                setShowSuccess(false);
            }, 5000);
        } catch (error) {
            console.error("Error sending message:", error);
            setError(error instanceof Error ? error.message : 'Failed to send message. Please try again.');

            // Hide error message after 5 seconds
            setTimeout(() => {
                setError(null);
            }, 5000);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="relative min-h-screen bg-[#0F0B1E] overflow-hidden">
            {/* Background Blob */}
            <BackgroundBlob />

            {/* Navbar */}
            <header className="fixed top-0 left-0 right-0 flex items-center justify-between p-6 z-40 bg-gradient-to-r from-bg-start/80 to-bg-end/80 backdrop-blur-sm">
                <h1 className="text-2xl font-bold font-lastico text-white">HYTEL ELIXIR</h1>
                <button
                    onClick={() => setMenuOpen(true)}
                    className="p-2 text-white/80 hover:text-white transition-colors"
                    aria-label="Open menu"
                >
                    <Menu size={28} />
                </button>
            </header>

            {/* Add padding to account for fixed header */}
            <div className="h-20"></div>

            {/* Hero Section */}
            {/* --- CHANGE MADE HERE --- */}
            {/* Reduced height from h-[80vh] to h-[75vh] */}
            <main className="flex flex-col items-center justify-center text-center h-[50vh] px-4">
                <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={{
                        hidden: { opacity: 0 },
                        visible: { opacity: 1 }
                    }}
                    className="relative"
                >
                    <motion.h2
                        variants={{
                            hidden: { opacity: 0, y: 50 },
                            visible: { opacity: 1, y: 0 }
                        }}
                        transition={{
                            duration: 1.2,
                            ease: "easeOut"
                        }}
                        className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white"
                    >
                        <motion.span
                            variants={{
                                hidden: { opacity: 0, x: -20 },
                                visible: { opacity: 1, x: 0 }
                            }}
                            transition={{ delay: 0.2, duration: 1 }}
                        >
                            Create
                        </motion.span>{" "}
                        <motion.span
                            variants={{
                                hidden: { opacity: 0, x: 20 },
                                visible: { opacity: 1, x: 0 }
                            }}
                            transition={{ delay: 0.4, duration: 1 }}
                        >
                            Without
                        </motion.span>{" "}
                        <motion.span
                            variants={{
                                hidden: { opacity: 0, y: 20 },
                                visible: { opacity: 1, y: 0 }
                            }}
                            transition={{ delay: 0.6, duration: 1 }}
                        >
                            Limits
                        </motion.span>
                    </motion.h2>
                    <motion.p
                        variants={{
                            hidden: { opacity: 0, y: 20 },
                            visible: { opacity: 1, y: 0 }
                        }}
                        transition={{
                            delay: 0.8,
                            duration: 1,
                            ease: "easeOut"
                        }}
                        className="mt-4 text-lg sm:text-xl text-white/80 max-w-xl"
                    >
                        Empowering Innovation Through Elixir
                    </motion.p>
                    <motion.div
                        variants={{
                            hidden: { opacity: 0, scale: 0.8 },
                            visible: { opacity: 1, scale: 1 }
                        }}
                        transition={{
                            delay: 1.2,
                            duration: 0.8,
                            ease: "easeOut"
                        }}
                    >
                        <motion.button
                            whileHover={{
                                scale: 1.05,
                                boxShadow: "0 0 25px rgba(156, 39, 176, 0.3)"
                            }}
                            whileTap={{ scale: 0.95 }}
                            transition={{
                                duration: 0.4,
                                ease: "easeInOut"
                            }}
                            className="mt-8 px-6 py-3 bg-blob-purple/20 backdrop-blur-md text-white rounded-full text-lg font-semibold shadow-lg border border-white/20 hover:bg-blob-purple/30 transition-all"
                            onClick={() => setMenuOpen(true)}
                        >
                            Get Started
                        </motion.button>
                    </motion.div>
                </motion.div>
            </main>

            {/* About Section */}
            <motion.section
                id="about"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-100px" }}
                // --- CHANGE MADE HERE ---
                // Reduced vertical padding from py-32 to py-20
                className="py-19.5 px-4"
            >
                <div className="max-w-4xl mx-auto text-center">
                    <motion.h2
                        variants={{
                            hidden: { opacity: 0, y: 50 },
                            visible: { opacity: 1, y: 0 }
                        }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className="text-3xl sm:text-4xl font-bold text-white mb-8"
                    >
                        About Us
                    </motion.h2>
                    <motion.div
                        variants={{
                            hidden: { opacity: 0, scale: 0.95 },
                            visible: { opacity: 1, scale: 1 }
                        }}
                        transition={{ duration: 1.2, delay: 0.2, ease: "easeOut" }}
                        className="bg-white/10 backdrop-blur-md rounded-xl p-8 border border-white/20 transform-gpu"
                    >
                        <motion.p
                            variants={{
                                hidden: { opacity: 0, y: 20 },
                                visible: { opacity: 1, y: 0 }
                            }}
                            transition={{ duration: 0.8, delay: 0.4 }}
                            className="text-lg text-white/80 mb-6"
                        >
                            HYTEL ELIXIR is at the forefront of innovation, leveraging the power of Elixir to create scalable,
                            reliable, and efficient solutions for modern development challenges.
                        </motion.p>
                        <motion.p
                            variants={{
                                hidden: { opacity: 0, y: 20 },
                                visible: { opacity: 1, y: 0 }
                            }}
                            transition={{ duration: 0.8, delay: 0.6 }}
                            className="text-lg text-white/80 mb-8"
                        >
                            Our mission is to empower developers and businesses with cutting-edge tools and technologies
                            that make development not just easier, but more enjoyable.
                        </motion.p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12 text-left">
                            <motion.div
                                variants={{
                                    hidden: { opacity: 0, x: -20 },
                                    visible: { opacity: 1, x: 0 }
                                }}
                                transition={{ duration: 0.8, delay: 0.8 }}
                            >
                                <h3 className="text-xl font-semibold text-white mb-4">Our Location</h3>
                                <p className="text-white/80 mb-4">
                                    Innovation Hub, Block A<br />
                                    123 Tech Park Drive<br />
                                    Silicon Valley, CA 94025<br />
                                    United States
                                </p>
                                <div className="space-y-2">
                                    <p className="text-white/80">
                                        <span className="font-semibold">Phone:</span> +1 (555) 123-4567
                                    </p>
                                    <p className="text-white/80">
                                        <span className="font-semibold">Email:</span> contact@hytelelixir.com
                                    </p>
                                    <p className="text-white/80">
                                        <span className="font-semibold">Hours:</span> Mon-Fri: 9AM-6PM PST
                                    </p>
                                </div>
                            </motion.div>
                            <motion.div
                                variants={{
                                    hidden: { opacity: 0, x: 20 },
                                    visible: { opacity: 1, x: 0 }
                                }}
                                transition={{ duration: 0.8, delay: 1 }}
                            >
                                <h3 className="text-xl font-semibold text-white mb-4">Why Choose Us</h3>
                                <ul className="text-white/80 space-y-3">
                                    <li className="flex items-center">
                                        <span className="mr-2">•</span>
                                        24/7 Technical Support & Monitoring
                                    </li>
                                    <li className="flex items-center">
                                        <span className="mr-2">•</span>
                                        99.9% Uptime Guarantee
                                    </li>
                                    <li className="flex items-center">
                                        <span className="mr-2">•</span>
                                        Custom Enterprise Solutions
                                    </li>
                                    <li className="flex items-center">
                                        <span className="mr-2">•</span>
                                        Agile Development Process
                                    </li>
                                    <li className="flex items-center">
                                        <span className="mr-2">•</span>
                                        State-of-the-art Security Measures
                                    </li>
                                    <li className="flex items-center">
                                        <span className="mr-2">•</span>
                                        Scalable Cloud Infrastructure
                                    </li>
                                </ul>
                            </motion.div>
                        </div>
                    </motion.div>
                </div>
            </motion.section>

            {/* Contact Section */}
            <motion.section
                id="contact"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-100px" }}
                // --- CHANGE MADE HERE ---
                // Reduced vertical padding from py-32 to py-20
                className="py-20 px-4"
            >
                <div className="max-w-4xl mx-auto text-center">
                    <motion.h2
                        variants={{
                            hidden: { opacity: 0, y: 50 },
                            visible: { opacity: 1, y: 0 }
                        }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className="text-3xl sm:text-4xl font-bold text-white mb-8"
                    >
                        Contact Us
                    </motion.h2>
                    <motion.div
                        variants={{
                            hidden: { opacity: 0, scale: 0.95 },
                            visible: { opacity: 1, scale: 1 }
                        }}
                        transition={{ duration: 1.2, delay: 0.2, ease: "easeOut" }}
                        className="bg-white/10 backdrop-blur-md rounded-xl p-8 border border-white/20 transform-gpu"
                    >
                        <motion.form
                            variants={{
                                hidden: { opacity: 0 },
                                visible: { opacity: 1 }
                            }}
                            transition={{ duration: 0.8, delay: 0.4 }}
                            className="space-y-4"
                            onSubmit={handleSubmit}
                        >
                            <motion.div
                                variants={{
                                    hidden: { opacity: 0, x: -20 },
                                    visible: { opacity: 1, x: 0 }
                                }}
                                transition={{ duration: 0.6, delay: 0.6 }}
                            >
                                <motion.input
                                    type="text"
                                    placeholder="Your Name"
                                    required
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    whileFocus={{ scale: 1.02, boxShadow: "0 0 20px rgba(255, 255, 255, 0.2)" }}
                                    whileHover={{ scale: 1.01, boxShadow: "0 0 15px rgba(255, 255, 255, 0.1)" }}
                                    className="w-full px-4 py-3 bg-white/10 backdrop-blur-md rounded-full border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/30 transition-all duration-300 transform-gpu"
                                />
                            </motion.div>
                            <motion.div
                                variants={{
                                    hidden: { opacity: 0, x: 20 },
                                    visible: { opacity: 1, x: 0 }
                                }}
                                transition={{ duration: 0.6, delay: 0.8 }}
                            >
                                <motion.input
                                    type="email"
                                    placeholder="Your Email"
                                    required
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    whileFocus={{ scale: 1.02, boxShadow: "0 0 20px rgba(255, 255, 255, 0.2)" }}
                                    whileHover={{ scale: 1.01, boxShadow: "0 0 15px rgba(255, 255, 255, 0.1)" }}
                                    className="w-full px-4 py-3 bg-white/10 backdrop-blur-md rounded-full border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/30 transition-all duration-300 transform-gpu"
                                />
                            </motion.div>
                            <motion.div
                                variants={{
                                    hidden: { opacity: 0, y: 20 },
                                    visible: { opacity: 1, y: 0 }
                                }}
                                transition={{ duration: 0.6, delay: 1 }}
                            >
                                <motion.textarea
                                    placeholder="Your Message"
                                    rows={4}
                                    required
                                    value={formData.message}
                                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                    whileFocus={{ scale: 1.02, boxShadow: "0 0 20px rgba(255, 255, 255, 0.2)" }}
                                    whileHover={{ scale: 1.01, boxShadow: "0 0 15px rgba(255, 255, 255, 0.1)" }}
                                    className="w-full px-4 py-3 bg-white/10 backdrop-blur-md rounded-xl border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/30 transition-all duration-300 transform-gpu"
                                ></motion.textarea>
                            </motion.div>

                            {showSuccess && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="flex items-center justify-center text-green-400 bg-green-400/10 rounded-full py-2"
                                >
                                    <CheckCircle className="w-5 h-5 mr-2" />
                                    Message sent successfully!
                                </motion.div>
                            )}

                            {error && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="flex items-center justify-center text-red-400 bg-red-400/10 rounded-full py-2"
                                >
                                    <AlertCircle className="w-5 h-5 mr-2" />
                                    {error}
                                </motion.div>
                            )}

                            <motion.button
                                type="submit"
                                disabled={isSubmitting}
                                variants={{
                                    hidden: { opacity: 0, y: 20 },
                                    visible: { opacity: 1, y: 0 }
                                }}
                                transition={{ duration: 0.6, delay: 1.2 }}
                                whileHover={{
                                    scale: 1.03,
                                    boxShadow: "0 0 30px rgba(156, 39, 176, 0.4)"
                                }}
                                whileTap={{ scale: 0.97 }}
                                className={`w-full px-6 py-3 bg-blob-purple/20 backdrop-blur-md text-white rounded-full font-semibold shadow-lg border border-white/20 hover:bg-blob-purple/30 transition-all duration-300 transform-gpu ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                {isSubmitting ? 'Sending...' : 'Send Message'}
                            </motion.button>
                        </motion.form>
                    </motion.div>
                </div>
            </motion.section>

            {/* Hamburger Menu Overlay */}
            {menuOpen && (
                <div className="fixed inset-0 bg-gradient-to-br from-bg-start/95 to-bg-end/95 backdrop-blur-md text-white z-50">
                    <div className="relative w-full h-full flex flex-col p-8">
                        {/* Close button */}
                        <button
                            onClick={() => setMenuOpen(false)}
                            className="absolute top-6 right-6 text-white/80 hover:text-white hover:scale-110 transition-all"
                            aria-label="Close menu"
                        >
                            <X size={32} />
                        </button>

                        {/* Menu items */}
                        <nav className="flex-1 flex flex-col justify-center items-center space-y-12 text-3xl font-semibold mt-16">
                            <button
                                onClick={() => {
                                    setMenuOpen(false);
                                    document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
                                }}
                                className="hover:text-white/80 hover:scale-110 transition-all"
                            >
                                About
                            </button>
                            <button
                                onClick={() => {
                                    setMenuOpen(false);
                                    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
                                }}
                                className="hover:text-white/80 hover:scale-110 transition-all"
                            >
                                Contact
                            </button>
                        </nav>

                        {/* Auth buttons at bottom */}
                        <div className="mt-auto flex flex-col gap-6 w-full max-w-md mx-auto">
                            <Link
                                to="/login"
                                className="block text-center px-6 py-3 rounded-full bg-blob-purple/20 backdrop-blur-md border border-white/20 font-medium hover:bg-blob-purple/30 hover:scale-105 transition-all"
                                onClick={() => setMenuOpen(false)}
                            >
                                Log In
                            </Link>
                            <Link
                                to="/signup"
                                className="block text-center px-6 py-3 rounded-full bg-blob-teal/20 backdrop-blur-md border border-white/20 font-medium hover:bg-blob-teal/30 hover:scale-105 transition-all"
                                onClick={() => setMenuOpen(false)}
                            >
                                Sign Up
                            </Link>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
