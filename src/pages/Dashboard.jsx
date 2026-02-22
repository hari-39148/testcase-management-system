import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, BarChart, Bar, Legend } from 'recharts';
import { FileText, Users, CheckCircle, AlertCircle, TrendingUp, Search, Bell, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getAllWhiteBoxTestCases } from '../services/whiteBoxService';

const Dashboard = () => {
    const { user } = useAuth();
    const [testCases, setTestCases] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const data = await getAllWhiteBoxTestCases();
                setTestCases(data);
            } catch (err) {
                console.error("Failed to load dashboard test cases", err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    const totalTC = testCases.length;
    const passedTC = testCases.filter(tc => tc.status === 'Pass' || tc.status === 'Passed').length;
    const failedTC = testCases.filter(tc => tc.status === 'Fail' || tc.status === 'Failed').length;

    const stats = [
        { title: "Test Cases", value: isLoading ? "..." : totalTC.toString(), icon: FileText, color: "text-purple-500", bg: "bg-purple-500/10" },
        { title: "Passed Tests", value: isLoading ? "..." : passedTC.toString(), icon: CheckCircle, color: "text-emerald-500", bg: "bg-emerald-500/10" },
        { title: "Failed Tests", value: isLoading ? "..." : failedTC.toString(), icon: AlertCircle, color: "text-rose-500", bg: "bg-rose-500/10" },
    ];

    const data = [
        { name: 'Mon', passed: 45, failed: 12 },
        { name: 'Tue', passed: 52, failed: 8 },
        { name: 'Wed', passed: 48, failed: 15 },
        { name: 'Thu', passed: 70, failed: 10 },
        { name: 'Fri', passed: 65, failed: 5 },
        { name: 'Sat', passed: 30, failed: 2 },
        { name: 'Sun', passed: passedTC, failed: failedTC }, // Today's actual
    ];

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                        Welcome back, {user?.name || 'Admin'} 👋
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">
                        Here's what's happening with your test projects today.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative hidden xl:block">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search everything..."
                            className="pl-10 pr-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all w-64"
                        />
                    </div>
                    <button className="p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 transition-colors relative">
                        <Bell className="h-5 w-5 text-slate-600 dark:text-slate-400" />
                        <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-800" />
                    </button>
                </div>
            </header>

            {/* KPI Grid */}
            <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-3">
                {stats.map((stat, i) => (
                    <Card key={i} className="border-none shadow-sm hover:shadow-md transition-shadow">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-slate-500">{stat.title}</CardTitle>
                            <div className={`${stat.bg} ${stat.color} p-2 rounded-lg`}>
                                <stat.icon className="h-4 w-4" />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                {stat.value === '...' && isLoading ? <Loader2 className="h-4 w-4 animate-spin text-slate-400" /> : stat.value}
                            </div>
                            <p className="text-xs text-green-500 flex items-center gap-1 mt-1">
                                <span>↑ 12%</span>
                                <span className="text-slate-400">from last month</span>
                            </p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Charts Section */}
            <div className="grid gap-6 lg:grid-cols-7">
                <Card className="lg:col-span-4 border-none shadow-sm">
                    <CardHeader>
                        <CardTitle className="text-lg">Execution Overview</CardTitle>
                    </CardHeader>
                    <CardContent className="h-[350px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data}>
                                <defs>
                                    <linearGradient id="colorPass" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                <Tooltip
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                                />
                                <Area type="monotone" dataKey="passed" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorPass)" />
                                <Area type="monotone" dataKey="failed" stroke="#ef4444" strokeWidth={3} fillOpacity={0} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                <Card className="lg:col-span-3 border-none shadow-sm">
                    <CardHeader>
                        <CardTitle className="text-lg">Project Health</CardTitle>
                    </CardHeader>
                    <CardContent className="h-[350px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data.slice(0, 5)}>
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none' }} />
                                <Bar dataKey="passed" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={20} />
                                <Bar dataKey="failed" fill="#ef4444" radius={[6, 6, 0, 0]} barSize={20} />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default Dashboard;
