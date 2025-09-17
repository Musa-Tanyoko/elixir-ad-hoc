import React from 'react';

interface HamburgerIconProps {
  isOpen: boolean;
  onClick: () => void;
  className?: string;
}

export function HamburgerIcon({ isOpen, onClick, className = '' }: HamburgerIconProps) {
  return (
    <button
      onClick={onClick}
      className={`
        relative w-8 h-8 flex flex-col justify-center items-center
        focus:outline-none focus:ring-2 focus:ring-white/30 focus:ring-offset-2 focus:ring-offset-transparent
        transition-all duration-200 ease-out
        ${className}
      `}
      aria-label={isOpen ? 'Close menu' : 'Open menu'}
      aria-expanded={isOpen}
      type="button"
    >
      {/* Top bar */}
      <span
        className={`
          block w-6 h-0.5 bg-white transform transition-all duration-700 ease-out
          ${isOpen 
            ? 'rotate-45 translate-y-1.5' 
            : 'rotate-0 translate-y-0'
          }
        `}
      />
      
      {/* Middle bar */}
      <span
        className={`
          block w-6 h-0.5 bg-white transform transition-all duration-700 ease-out mt-1
          ${isOpen 
            ? 'opacity-0 scale-0' 
            : 'opacity-100 scale-100'
          }
        `}
      />
      
      {/* Bottom bar */}
      <span
        className={`
          block w-6 h-0.5 bg-white transform transition-all duration-700 ease-out mt-1
          ${isOpen 
            ? '-rotate-45 -translate-y-1.5' 
            : 'rotate-0 translate-y-0'
          }
        `}
      />
    </button>
  );
}
