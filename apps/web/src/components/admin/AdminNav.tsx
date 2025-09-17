import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';
import {
    LayoutDashboard,
    Users,
    Palette,
    MessageSquare,
    Mail,
    FileText,
    LogOut,
    ChevronLeft,
    ChevronRight,
    Bell
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { Button } from '../ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { Badge } from '../ui/badge';

interface NavItem {
    label: string;
    icon: React.ElementType;
    href: string;
    badge?: number;
    roles: ('admin' | 'designer' | 'developer')[];
}

const navItems: NavItem[] = [
    {
        label: 'Project Panel',
        icon: LayoutDashboard,
        href: '/admin/projects',
        roles: ['admin', 'developer']
    },
    {
        label: 'Team',
        icon: Users,
        href: '/admin/team',
        roles: ['admin']
    },
    {
        label: 'Designer Box',
        icon: Palette,
        href: '/admin/design',
        badge: 3,
        roles: ['admin', 'designer']
    },
    {
        label: 'Feedback Hub',
        icon: MessageSquare,
        href: '/admin/feedback',
        badge: 5,
        roles: ['admin', 'designer', 'developer']
    },
    {
        label: 'Contact Center',
        icon: Mail,
        href: '/admin/contact',
        badge: 2,
        roles: ['admin']
    },
    {
        label: 'Content',
        icon: FileText,
        href: '/admin/content',
        roles: ['admin']
    }
];

export function AdminNav() {
    const [expanded, setExpanded] = useState(true);
    const [notifications, setNotifications] = useState<number>(0);
    const location = useLocation();
    const navigate = useNavigate();
    const { user, signOut, isAdmin, isDesigner, isDeveloper } = useAdminAuth();

    useEffect(() => {
        // Subscribe to notifications
        // This would be replaced with real Firebase listeners
        setNotifications(3);
    }, []);

    const handleSignOut = async () => {
        try {
            await signOut();
            navigate('/login');
        } catch (error) {
            console.error('Error signing out:', error);
        }
    };

    const userRole = isAdmin ? 'admin' : isDesigner ? 'designer' : isDeveloper ? 'developer' : null;
    const filteredNavItems = navItems.filter(item => item.roles.includes(userRole as any));

    return (
        <nav
            className={cn(
                'fixed left-0 top-0 z-40 h-full bg-black/20 backdrop-blur-xl border-r border-white/10 transition-all duration-300',
                expanded ? 'w-80' : 'w-20'
            )}
        >
            <div className="flex flex-col h-full">
                {/* Header */}
                <div className="p-6 flex items-center justify-between">
                    {expanded ? (
                        <div className="flex items-center space-x-3">
                            <img src="/logo.svg" alt="Logo" className="w-8 h-8" />
                            <span className="text-xl font-bold text-white">Hytel Admin</span>
                        </div>
                    ) : (
                        <img src="/logo.svg" alt="Logo" className="w-8 h-8" />
                    )}
                    <button
                        onClick={() => setExpanded(!expanded)}
                        className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                    >
                        {expanded ? (
                            <ChevronLeft className="w-5 h-5 text-white/70" />
                        ) : (
                            <ChevronRight className="w-5 h-5 text-white/70" />
                        )}
                    </button>
                </div>

                {/* Navigation Items */}
                <div className="flex-1 px-3">
                    {filteredNavItems.map((item) => (
                        <Link
                            key={item.href}
                            to={item.href}
                            className={cn(
                                'flex items-center px-3 py-2 my-1 rounded-lg transition-colors relative group',
                                location.pathname === item.href
                                    ? 'bg-white/10 text-white'
                                    : 'text-white/70 hover:bg-white/10 hover:text-white'
                            )}
                        >
                            <item.icon className="w-6 h-6 flex-shrink-0" />
                            {expanded && (
                                <span className="ml-3 flex-1">{item.label}</span>
                            )}
                            {item.badge && (
                                <Badge
                                    className={cn(
                                        'ml-auto bg-blue-500/20 text-blue-300',
                                        !expanded && 'absolute -right-2 -top-2'
                                    )}
                                >
                                    {item.badge}
                                </Badge>
                            )}
                            {!expanded && (
                                <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                                    {item.label}
                                </div>
                            )}
                        </Link>
                    ))}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-white/10">
                    <div className="flex items-center justify-between mb-4">
                        {expanded ? (
                            <>
                                <div className="flex items-center space-x-3">
                                    <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-lg font-semibold text-white">
                                        {user?.email?.[0].toUpperCase()}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-white truncate">
                                            {user?.email}
                                        </p>
                                        <p className="text-xs text-white/50 capitalize">
                                            {userRole}
                                        </p>
                                    </div>
                                </div>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button
                                            variant="ghost"
                                            className="relative h-8 w-8 rounded-full"
                                        >
                                            <Bell className="h-4 w-4 text-white/70" />
                                            {notifications > 0 && (
                                                <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-blue-500 text-[10px] font-medium text-white flex items-center justify-center">
                                                    {notifications}
                                                </span>
                                            )}
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent
                                        align="end"
                                        className="w-80 bg-gray-900/95 backdrop-blur-xl border-white/10 text-white"
                                    >
                                        <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                                        <DropdownMenuSeparator className="bg-white/10" />
                                        <DropdownMenuItem className="text-white/70 focus:text-white focus:bg-white/10">
                                            New feedback received
                                        </DropdownMenuItem>
                                        <DropdownMenuItem className="text-white/70 focus:text-white focus:bg-white/10">
                                            Project approved
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </>
                        ) : (
                            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-lg font-semibold text-white">
                                {user?.email?.[0].toUpperCase()}
                            </div>
                        )}
                    </div>
                    <Button
                        variant="ghost"
                        className={cn(
                            'w-full justify-start text-white/70 hover:text-white hover:bg-white/10',
                            !expanded && 'px-0 justify-center'
                        )}
                        onClick={handleSignOut}
                    >
                        <LogOut className="w-5 h-5" />
                        {expanded && <span className="ml-2">Sign Out</span>}
                    </Button>
                </div>
            </div>
        </nav>
    );
}

