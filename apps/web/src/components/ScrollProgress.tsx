import React, { useState, useEffect } from 'react';
import { ChevronUp } from 'lucide-react';

export function ScrollProgress() {
    const [scrollProgress, setScrollProgress] = useState(0);
    const [showScrollTop, setShowScrollTop] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            const windowHeight = window.innerHeight;
            const documentHeight = document.documentElement.scrollHeight - windowHeight;
            const scrolled = window.scrollY;

            const progress = Math.min((scrolled / documentHeight) * 100, 100);
            setScrollProgress(isNaN(progress) ? 0 : progress);
            setShowScrollTop(scrolled > 300);
        };

        // Add scroll event listener
        window.addEventListener('scroll', handleScroll);
        // Initial check
        handleScroll();

        // Also check on window resize
        window.addEventListener('resize', handleScroll);

        return () => {
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('resize', handleScroll);
        };
    }, []);

    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    return (
        <>
            {/* Progress Bar */}
            <div className="fixed right-4 top-1/2 -translate-y-1/2 h-1/3 w-1 bg-white/10 rounded-full z-[60]">
                <div
                    className="w-full bg-purple-500 rounded-full transition-all duration-300 ease-out"
                    style={{
                        height: `${scrollProgress}%`,
                        minHeight: scrollProgress > 0 ? '4px' : '0'
                    }}
                />
            </div>

            {/* Scroll to Top Button */}
            <div
                className={`
                    fixed right-2 bottom-8 z-[60] transition-all duration-300 ease-out
                    ${showScrollTop ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}
                `}
            >
                <button
                    onClick={scrollToTop}
                    className="p-3 bg-purple-500 hover:bg-purple-600 text-white rounded-xl transition-all duration-200 group hover:shadow-lg"
                >
                    <ChevronUp className="w-5 h-5 transition-transform group-hover:-translate-y-1" />
                </button>
            </div>
        </>
    );
} 