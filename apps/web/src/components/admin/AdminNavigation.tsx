import { useLocation, useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';
import {
    ClipboardDocumentListIcon,
    SwatchIcon,
    ChatBubbleBottomCenterTextIcon,
    PhoneIcon,
    ChartBarIcon,
    UserGroupIcon,
    ArrowLeftOnRectangleIcon,
    Bars3Icon,
} from '@heroicons/react/24/outline';

interface AdminNavigationProps {
    isExpanded: boolean;
    onToggle: () => void;
}

export default function AdminNavigation({ isExpanded, onToggle }: AdminNavigationProps) {
    const location = useLocation();
    const navigate = useNavigate();
    const { signOut } = useAdminAuth();

    const navItems = [
        {
            icon: ClipboardDocumentListIcon,
            label: 'Projects',
            path: '/admin/projects',
            active: location.pathname === '/admin/projects'
        },
        {
            icon: SwatchIcon,
            label: 'Design Tasks',
            path: '/admin/design',
            active: location.pathname === '/admin/design'
        },
        {
            icon: ChatBubbleBottomCenterTextIcon,
            label: 'Feedback',
            path: '/admin/feedback',
            active: location.pathname === '/admin/feedback'
        },
        {
            icon: PhoneIcon,
            label: 'Contact Center',
            path: '/admin/contact',
            active: location.pathname === '/admin/contact'
        },
        {
            icon: ChartBarIcon,
            label: 'Analytics',
            path: '/admin/analytics',
            active: location.pathname === '/admin/analytics'
        },
        {
            icon: UserGroupIcon,
            label: 'Team',
            path: '/admin/team',
            active: location.pathname === '/admin/team'
        },
    ];

    const handleLogout = async () => {
        try {
            await signOut();
            navigate('/', { replace: true });
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    return (
        <>
            <div
                className={`${isExpanded ? 'fixed' : 'absolute'} top-0 left-0 h-full z-50 flex flex-col py-6 transition-all duration-500 ease-out ${isExpanded
                        ? 'w-full sm:w-[280px] md:w-80 backdrop-blur-2xl shadow-2xl'
                        : 'w-16 sm:w-20 backdrop-blur-md'
                    }`}
                style={{
                    background: isExpanded
                        ? 'linear-gradient(135deg, rgba(17,7,42,0.95) 0%, rgba(17,7,42,0.85) 15%, rgba(60,20,80,0.8) 35%, rgba(80,30,95,0.75) 55%, rgba(110,3,118,0.75) 75%, rgba(110,3,118,0.9) 100%)'
                        : 'rgba(0,0,0,0.2)',
                    backdropFilter: isExpanded ? 'blur(50px) saturate(130%) brightness(0.85)' : 'blur(10px)',
                    boxShadow: isExpanded
                        ? '0 15px 60px rgba(0, 0, 0, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.12), inset 0 0 40px rgba(17,7,42,0.4), 0 0 0 1px rgba(110,3,118,0.3)'
                        : '0 4px 20px rgba(0, 0, 0, 0.2)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    willChange: 'transform, backdrop-filter',
                }}
            >
                {/* Hamburger Menu Button */}
                <div className="flex justify-center mb-8">
                    <button
                        onClick={onToggle}
                        className="p-2 rounded-lg hover:bg-white/10 transition-colors group relative"
                        aria-label={isExpanded ? "Collapse sidebar" : "Expand sidebar"}
                    >
                        <Bars3Icon className="w-6 h-6 text-white" />
                        <span className="absolute left-full ml-2 px-2 py-1 bg-white/10 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                            Toggle Menu
                        </span>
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
                            ADMIN PORTAL
                        </h1>
                    </div>
                )}

                {/* Navigation Items */}
                <div className="flex-1 flex flex-col gap-2 sm:gap-4 px-2 sm:px-4">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        return (
                            <button
                                key={item.path}
                                onClick={() => navigate(item.path)}
                                className={`flex items-center gap-3 p-3 sm:p-3 rounded-lg transition-all duration-200 group relative min-h-[48px]
                                    ${item.active ? 'bg-white/20 text-white' : 'text-white/60 hover:text-white hover:bg-white/10'}
                                    ${isExpanded ? 'justify-start' : 'justify-center'}`}
                            >
                                <Icon className="w-5 h-5" />
                                <span
                                    className={`text-sm font-medium whitespace-nowrap transition-all duration-300 ${isExpanded
                                        ? 'opacity-100 ml-3 relative'
                                        : 'absolute left-full ml-2 px-2 py-1 bg-white/10 text-xs rounded opacity-0 group-hover:opacity-100'
                                        }`}
                                    style={isExpanded ? {
                                        fontFamily: 'Inter, system-ui, sans-serif',
                                    } : {}}
                                >
                                    {item.label}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Logout Button */}
                <div className="mt-auto px-4 pt-4 border-t border-white/10">
                    <button
                        onClick={handleLogout}
                        className={`w-full flex items-center gap-3 p-3 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-all duration-200 group relative ${isExpanded ? 'justify-start' : 'justify-center'
                            }`}
                    >
                        <ArrowLeftOnRectangleIcon className="w-5 h-5" />
                        <span
                            className={`text-sm font-medium whitespace-nowrap transition-all duration-300 ${isExpanded
                                ? 'opacity-100 ml-3 relative'
                                : 'absolute left-full ml-2 px-2 py-1 bg-white/10 text-xs rounded opacity-0 group-hover:opacity-100'
                                }`}
                            style={isExpanded ? {
                                fontFamily: 'Inter, system-ui, sans-serif',
                            } : {}}
                        >
                            Sign Out
                        </span>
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