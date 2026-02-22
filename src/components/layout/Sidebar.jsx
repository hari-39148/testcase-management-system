import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { cn } from '../../lib/utils';
import {
    LayoutDashboard,
    FileText,
    Layers,
    PlayCircle,
    BarChart2,
    ChevronLeft,
    ChevronRight,
    Settings,
    Users,
    LogOut,
    ClipboardCheck,
    ShieldCheck
} from 'lucide-react';
import { Button } from '../ui/Button';
import { useAuth } from '../../context/AuthContext';

const Sidebar = ({ className }) => {
    const { user, logout } = useAuth();
    const [collapsed, setCollapsed] = useState(false);

    const getNavItems = () => {
        const items = [
            { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
            { name: 'Test Cases', icon: FileText, path: '/test-cases' },
            { name: 'Test Suites', icon: Layers, path: '/test-suites' },
            { name: 'Test Runs', icon: PlayCircle, path: '/test-runs' },
        ];

        if (user?.role === 'Admin') {
            items.push({ name: 'User Management', icon: Users, path: '/users' });
            items.push({ name: 'System Reports', icon: BarChart2, path: '/reports' });
        }

        if (user?.role === 'Team Lead') {
            items.push({ name: 'Team Access', icon: Users, path: '/team' });
            items.push({ name: 'Execution Reports', icon: BarChart2, path: '/reports' });
        }

        if (user?.role === 'Tester') {
            items.push({ name: 'Assigned Tasks', icon: ClipboardCheck, path: '/assigned-tasks' });
        }

        return items;
    };

    return (
        <aside
            className={cn(
                'relative flex flex-col border-r bg-white dark:bg-slate-900 transition-all duration-300 ease-in-out shadow-sm z-20',
                collapsed ? 'w-20' : 'w-72',
                className
            )}
        >
            <div className="flex h-20 items-center justify-between px-6 border-b border-slate-100 dark:border-slate-800">
                {!collapsed && (
                    <>
                        <div className="p-1.5 bg-blue-600 rounded-lg">
                            <ClipboardCheck className="h-5 w-5 text-white" />
                        </div>
                        <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">TCM Admin</span>
                    </>
                )}
                {collapsed && (
                    <div className="mx-auto p-1.5 bg-blue-600 rounded-lg">
                        <ClipboardCheck className="h-5 w-5 text-white" />
                    </div>
                )}
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className="absolute -right-3 top-8 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full p-1 shadow-sm hover:bg-slate-50 transition-colors hidden md:block"
                >
                    {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
                </button>
            </div>

            <nav className="flex-1 space-y-1.5 p-4 mt-4">
                {getNavItems().map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            cn(
                                'flex items-center rounded-xl px-4 py-3 text-sm font-medium transition-all group',
                                isActive
                                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                                    : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white',
                                collapsed && 'justify-center px-0'
                            )
                        }
                    >
                        <item.icon className={cn("h-5 w-5", !collapsed && "mr-3")} />
                        {!collapsed && <span>{item.name}</span>}
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                <div className={cn(
                    "flex items-center gap-3 p-2 rounded-2xl bg-slate-50 dark:bg-slate-800/50",
                    collapsed && "justify-center px-0"
                )}>
                    <div className="h-10 w-10 shrink-0 rounded-xl overflow-hidden ring-2 ring-white dark:ring-slate-700">
                        <img
                            src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.email}`}
                            alt="avatar"
                        />
                    </div>
                    {!collapsed && (
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{user?.name || 'Explorer'}</p>
                            <div className="flex items-center gap-1 text-[10px] uppercase font-bold text-blue-600 tracking-wider">
                                <ShieldCheck className="h-3 w-3" />
                                {user?.role || 'Guest'}
                            </div>
                        </div>
                    )}
                </div>

                <button
                    onClick={logout}
                    className={cn(
                        "w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-xl transition-colors",
                        collapsed && "justify-center px-0"
                    )}
                >
                    <LogOut className="h-5 w-5" />
                    {!collapsed && <span>Sign Out</span>}
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
