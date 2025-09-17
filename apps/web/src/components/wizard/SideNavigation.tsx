import React, { useState } from 'react';
import { 
  HomeIcon, 
  UserGroupIcon, 
  ChartBarIcon, 
  SparklesIcon 
} from '@heroicons/react/24/outline';

interface NavigationItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  isActive?: boolean;
}

const NAVIGATION_ITEMS: NavigationItem[] = [
  { id: 'home', label: 'Home', icon: HomeIcon },
  { id: 'client-dashboard', label: 'Client Dashboard', icon: UserGroupIcon },
  { id: 'governance-dashboard', label: 'Governance Dashboard', icon: ChartBarIcon },
  { id: 'project-wizard', label: 'Project Wizard', icon: SparklesIcon, isActive: true },
];

interface SideNavigationProps {
  onBackdropBlur?: (isExpanded: boolean) => void;
}

export const SideNavigation: React.FC<SideNavigationProps> = ({ onBackdropBlur }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const toggleMenu = () => {
    const newState = !isExpanded;
    setIsExpanded(newState);
    onBackdropBlur?.(newState);
  };

  return (
    <>
      {/* Navigation Container */}
      <div
        className={`fixed top-0 left-0 h-full z-[1001] transition-all duration-400 ease-in-out ${
          isExpanded ? 'w-80' : 'w-16'
        }`}
      >
        {/* Glassmorphism Background */}
        <div
          className={`h-full backdrop-blur-xl border-r transition-all duration-400 ease-in-out ${
            isExpanded 
              ? 'bg-white/15 border-white/30 shadow-[0_8px_32px_rgba(0,0,0,0.3)]' 
              : 'bg-white/10 border-white/20'
          }`}
        >
          {/* Header Section */}
          <div className="p-4 border-b border-white/20">
            {/* Hamburger Menu Button */}
            <button
              onClick={toggleMenu}
              className="w-8 h-8 flex flex-col justify-center items-center space-y-1 hover:bg-white/10 rounded-lg transition-all duration-300 mb-4"
              aria-label="Toggle Menu"
            >
              {/* Hamburger Lines with Animation */}
              <span
                className={`block h-0.5 w-5 bg-white/70 transition-all duration-300 ease-in-out ${
                  isExpanded ? 'rotate-45 translate-y-1.5' : ''
                }`}
              />
              <span
                className={`block h-0.5 w-5 bg-white/70 transition-all duration-300 ease-in-out ${
                  isExpanded ? 'opacity-0' : ''
                }`}
              />
              <span
                className={`block h-0.5 w-5 bg-white/70 transition-all duration-300 ease-in-out ${
                  isExpanded ? '-rotate-45 -translate-y-1.5' : ''
                }`}
              />
            </button>

            {/* HYTEL ELIXIR Brand - Only show when expanded */}
            {isExpanded && (
              <div
                className={`text-white font-medium tracking-wider transition-all duration-400 ease-in-out ${
                  isExpanded 
                    ? 'opacity-100 translate-x-0' 
                    : 'opacity-0 -translate-x-4 pointer-events-none'
                }`}
              >
                HYTEL ELIXIR
              </div>
            )}
          </div>

          {/* Navigation Items - Only show when expanded */}
          {isExpanded && (
            <nav className="flex-1 p-4">
              <ul className="space-y-2">
                {NAVIGATION_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.id}>
                      <button
                        className={`w-full flex items-center justify-start transition-all duration-300 rounded-xl p-3 group ${
                          item.isActive
                            ? 'bg-white/20 text-white shadow-[0_4px_16px_rgba(255,255,255,0.1)]'
                            : 'text-white/70 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        <Icon className="w-5 h-5 flex-shrink-0" />
                        
                        {/* Label with slide-in animation */}
                        <span
                          className={`ml-3 font-medium transition-all duration-400 ease-in-out ${
                            isExpanded
                              ? 'opacity-100 translate-x-0'
                              : 'opacity-0 -translate-x-4 pointer-events-none'
                          }`}
                        >
                          {item.label}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
          )}
        </div>
      </div>

      {/* Backdrop Overlay (only when expanded) */}
      {isExpanded && (
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-[1000] transition-all duration-400 ease-in-out"
          onClick={toggleMenu}
        />
      )}
    </>
  );
};
