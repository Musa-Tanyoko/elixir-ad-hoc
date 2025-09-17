import { useCallback } from 'react';
import {
  HomeIcon,
  ChartBarIcon,
  Squares2X2Icon,
  SparklesIcon,
  ArrowLeftOnRectangleIcon
} from '@heroicons/react/24/outline';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface LeftNavigationProps {
  isExpanded: boolean;
  onToggle: () => void;
}

export default function LeftNavigation({ isExpanded, onToggle }: LeftNavigationProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut } = useAuth();

  const navItems = [
    { icon: HomeIcon, label: 'Home', path: '/home', active: location.pathname === '/home' },
    { icon: Squares2X2Icon, label: 'Client Dashboard', path: '/dashboard', active: location.pathname === '/dashboard' },
    { icon: ChartBarIcon, label: 'Development', path: '/development', active: location.pathname === '/development' },
    { icon: SparklesIcon, label: 'Project Wizard', path: '/wizard/1', active: location.pathname.startsWith('/wizard') },
  ];

  const handleLogout = async () => {
    try {
      await signOut();
      window.location.href = '/';
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <>
      <div
        className={`${isExpanded ? 'fixed' : 'absolute'} top-0 left-0 h-full z-50 border-r border-white/10 flex flex-col py-6 transition-all duration-500 ease-out ${isExpanded ? 'w-80 backdrop-blur-2xl shadow-2xl' : 'w-20 backdrop-blur-md'
          }`}
        style={{
          background: isExpanded
            ? 'linear-gradient(135deg, rgba(17,7,42,0.95) 0%, rgba(17,7,42,0.85) 15%, rgba(60,20,80,0.8) 35%, rgba(80,30,95,0.75) 55%, rgba(110,3,118,0.75) 75%, rgba(110,3,118,0.9) 100%)'
            : 'rgba(0,0,0,0.2)',
          backdropFilter: isExpanded ? 'blur(50px) saturate(130%) brightness(0.85)' : 'blur(10px)',
          boxShadow: isExpanded
            ? '0 15px 60px rgba(0, 0, 0, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.12), inset 0 0 40px rgba(17,7,42,0.4), 0 0 0 1px rgba(110,3,118,0.3)'
            : '0 4px 20px rgba(0, 0, 0, 0.2)',
          border: isExpanded ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(255, 255, 255, 0.1)',
          transform: isExpanded ? 'translateX(0)' : 'translateX(0)',
          willChange: 'transform, backdrop-filter',
        }}
      >
        {/* Hamburger Menu Button */}
        <div className="flex justify-center mb-8">
          <button
            onClick={onToggle}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            <svg
              className="w-6 h-6 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
        </div>

        {/* Logo */}
        {isExpanded && (
          <div className="mb-12 flex justify-center">
            <h1
              className="text-white text-lg tracking-wider font-bold opacity-0 animate-fade-in"
              style={{
                fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
                animationDelay: '0.1s',
                animationFillMode: 'forwards',
                animationDuration: '0.3s'
              }}
            >
              HYTEL ELIXIR
            </h1>
          </div>
        )}

        {/* Navigation Items */}
        <div className="flex-1 flex flex-col gap-4 px-4">
          {navItems.map((item, index) => {
            const IconComponent = item.icon;
            return (
              <Link
                key={index}
                to={item.path}
                className={`flex items-center gap-3 p-3 rounded-lg transition-all duration-200 ${item.active ? 'bg-white/20 text-white' : 'text-white/60 hover:text-white hover:bg-white/10'
                  } ${isExpanded ? 'justify-start' : 'justify-center'}`}
              >
                <IconComponent className="w-5 h-5" />
                {isExpanded && (
                  <span
                    className="text-sm font-medium opacity-0 animate-fade-in whitespace-nowrap"
                    style={{
                      fontFamily: 'Inter, system-ui, sans-serif',
                      animationDelay: `${0.15 + index * 0.05}s`,
                      animationFillMode: 'forwards',
                      animationDuration: '0.3s'
                    }}
                  >
                    {item.label}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        {/* Logout Button */}
        <div className="mt-auto px-4 pt-4 border-t border-white/10">
          <button
            onClick={handleLogout}
            className={`w-full flex items-center gap-3 p-3 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-all duration-200 ${isExpanded ? 'justify-start' : 'justify-center'}`}
          >
            <ArrowLeftOnRectangleIcon className="w-5 h-5" />
            {isExpanded && (
              <span
                className="text-sm font-medium opacity-0 animate-fade-in whitespace-nowrap"
                style={{
                  fontFamily: 'Inter, system-ui, sans-serif',
                  animationDelay: '0.4s',
                  animationFillMode: 'forwards',
                  animationDuration: '0.3s'
                }}
              >
                Sign Out
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Backdrop */}
      {isExpanded && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          onClick={onToggle}
        />
      )}
    </>
  );
}