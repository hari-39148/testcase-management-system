import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { Users, Loader2, Mail, Calendar, Plus, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';

const Team = () => {
    const { user, login } = useAuth(); // We might need to refresh user context, but let's assume it updates or they re-login
    const [members, setMembers] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    // Group states
    const [groupName, setGroupName] = useState('');
    const [joinCode, setJoinCode] = useState('');
    const [errorMsg, setErrorMsg] = useState('');

    // Defect states
    const [assignModalOpen, setAssignModalOpen] = useState(null); // stores the user object to assign to
    const [defectForm, setDefectForm] = useState({ title: '', description: '' });
    const [assignedDefects, setAssignedDefects] = useState([]);

    // Add Tester states
    const [addTesterModalOpen, setAddTesterModalOpen] = useState(false);
    const [availableTesters, setAvailableTesters] = useState([]);

    const fetchDefects = async () => {
        if (user?.role !== 'Tester') return;
        try {
            const res = await fetch(`http://localhost:5005/api/defects?assignedTo=${user.id}`);
            if (res.ok) setAssignedDefects(await res.json());
        } catch (err) { console.error(err); }
    };

    useEffect(() => {
        if (user?.role === 'Tester') fetchDefects();
    }, [user]);

    const handleAssignDefect = async () => {
        if (!defectForm.title) return;
        try {
            await fetch('http://localhost:5005/api/defects/assign', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: defectForm.title,
                    description: defectForm.description,
                    assignedTo: assignModalOpen.id,
                    createdBy: user.id
                })
            });
            alert('Task Assigned Successfully!');
            setAssignModalOpen(null);
            setDefectForm({ title: '', description: '' });
        } catch (err) { alert('Failed to assign task'); }
    };

    const handleResolveDefect = async (id) => {
        try {
            await fetch(`http://localhost:5005/api/defects/${id}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: 'Resolved' })
            });
            fetchDefects(); // Refresh list
        } catch (err) { alert('Failed to resolve task'); }
    };

    const fetchMembers = async () => {
        if (!user || (!user.groupId && user.role !== 'Admin')) return;
        setIsLoading(true);
        try {
            // Admin sees all users, others see their specific group (unless they have no group yet)
            const url = user.role === 'Admin' ? 'http://localhost:5005/api/users' : `http://localhost:5005/api/teams/${user.groupId}/members`;
            const response = await fetch(url);
            if (!response.ok) throw new Error('Failed to fetch members');
            const data = await response.json();
            setMembers(data);
        } catch (err) {
            console.error("Error fetching team members:", err);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchAvailableTesters = async () => {
        try {
            const res = await fetch('http://localhost:5005/api/teams/testers/available');
            if (res.ok) {
                setAvailableTesters(await res.json());
            }
        } catch (err) {
            console.error("Error fetching available testers:", err);
        }
    };

    const handleAddTester = async (testerId) => {
        try {
            const res = await fetch(`http://localhost:5005/api/teams/${user.groupId}/add-tester`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: testerId, groupId: user.groupId })
            });
            if (!res.ok) throw new Error('Failed to add tester');

            // Refresh Both lists
            fetchMembers();
            fetchAvailableTesters();
        } catch (err) {
            alert(err.message);
        }
    };

    useEffect(() => {
        if (user && (user.groupId || user.role === 'Admin')) {
            fetchMembers();
        }
    }, [user]);

    const handleCreateGroup = async (e) => {
        e.preventDefault();
        setErrorMsg('');
        try {
            const res = await fetch('http://localhost:5005/api/teams/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: groupName, leadId: user.id })
            });
            if (!res.ok) throw new Error('Failed to create group');
            const data = await res.json();
            alert(`Group Created! Your join code is: ${data.uniqueCode}`);
            // In a real app we'd update context, here we instruct a re-login for simplicity
            alert('Please logout and login again to refresh your session group!');
        } catch (err) {
            setErrorMsg(err.message);
        }
    };

    const handleJoinGroup = async (e) => {
        e.preventDefault();
        setErrorMsg('');
        try {
            const res = await fetch('http://localhost:5005/api/teams/join', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ uniqueCode: joinCode, userId: user.id })
            });
            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.error || 'Failed to join group');
            }
            alert('Successfully joined group! Please logout and login again to refresh your session group!');
        } catch (err) {
            setErrorMsg(err.message);
        }
    };

    const getRoleBadge = (role) => {
        switch (role) {
            case 'Admin': return <Badge className="bg-purple-500/10 text-purple-600 border-none px-3 py-1">Admin</Badge>;
            case 'Team Lead': return <Badge className="bg-blue-500/10 text-blue-600 border-none px-3 py-1">Team Lead</Badge>;
            case 'Tester': return <Badge className="bg-emerald-500/10 text-emerald-600 border-none px-3 py-1">Tester</Badge>;
            case 'Developer': return <Badge className="bg-amber-500/10 text-amber-600 border-none px-3 py-1">Developer</Badge>;
            default: return <Badge variant="secondary">{role || 'Member'}</Badge>;
        }
    };

    if (!user) return null;

    // View for users without a group (Team Leads can create, Testers can join)
    if (!user.groupId && user.role !== 'Admin') {
        return (
            <div className="max-w-md mx-auto mt-20 space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>{user.role === 'Team Lead' ? 'Create a Team Group' : 'Join a Team Group'}</CardTitle>
                        <CardDescription>
                            {user.role === 'Team Lead'
                                ? 'Create a workspace group for your testers to join via a unique code.'
                                : 'Enter the unique code provided by your Team Lead to join their workspace.'}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {errorMsg && <div className="p-3 mb-4 bg-red-50 text-red-500 text-sm rounded-lg">{errorMsg}</div>}

                        {user.role === 'Team Lead' ? (
                            <form onSubmit={handleCreateGroup} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1">Group Name</label>
                                    <input
                                        type="text" required
                                        className="w-full px-3 py-2 border rounded-lg"
                                        value={groupName} onChange={e => setGroupName(e.target.value)}
                                        placeholder="e.g. QA Automation Squad"
                                    />
                                </div>
                                <Button type="submit" className="w-full flex items-center justify-center gap-2">
                                    <Plus className="w-4 h-4" /> Create Group
                                </Button>
                            </form>
                        ) : (
                            <form onSubmit={handleJoinGroup} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1">Join Code</label>
                                    <input
                                        type="text" required
                                        className="w-full px-3 py-2 border rounded-lg tracking-widest uppercase"
                                        value={joinCode} onChange={e => setJoinCode(e.target.value.toUpperCase())}
                                        placeholder="e.g. A1B2C3"
                                        maxLength={6}
                                    />
                                </div>
                                <Button type="submit" className="w-full flex items-center justify-center gap-2">
                                    <UserPlus className="w-4 h-4" /> Join Group
                                </Button>
                            </form>
                        )}
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-700">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                        {user.role === 'Admin' ? 'Global User Directory' : 'Team Members'}
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">
                        Viewing active members in {user.role === 'Admin' ? 'the system' : 'your assigned group'}.
                    </p>
                </div>
            </div>

            <Card className="border-none shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                        <Users className="h-5 w-5 text-blue-500" />
                        Directory
                    </CardTitle>
                    {user.role === 'Team Lead' && (
                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                                fetchAvailableTesters();
                                setAddTesterModalOpen(true);
                            }}
                            className="flex items-center gap-2"
                        >
                            <UserPlus className="w-4 h-4" /> Add Tester
                        </Button>
                    )}
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="p-12 flex justify-center text-slate-400">
                            <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
                        </div>
                    ) : (
                        <Table>
                            <TableHeader className="bg-slate-50/50 dark:bg-slate-800/50">
                                <TableRow className="border-slate-100 dark:border-slate-800">
                                    <TableHead className="w-[100px] font-bold">User ID</TableHead>
                                    <TableHead className="font-bold">Name</TableHead>
                                    <TableHead className="font-bold">Email</TableHead>
                                    <TableHead className="font-bold">System Role</TableHead>
                                    {user.role === 'Team Lead' && <TableHead className="text-right font-bold">Actions</TableHead>}
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {members.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center py-8 text-slate-500">
                                            No testers found in the directory.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    members.map((member) => (
                                        <TableRow key={member.id} className="border-slate-100 dark:border-slate-800 hover:bg-slate-50/50 transition-colors">
                                            <TableCell className="font-mono text-xs font-bold text-slate-500">
                                                USR-{String(member.id).padStart(3, '0')}
                                            </TableCell>
                                            <TableCell className="font-medium text-slate-900 dark:text-slate-200">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-600 dark:text-slate-300">
                                                        {member.username.charAt(0).toUpperCase()}
                                                    </div>
                                                    {member.username}
                                                    {member.id === user.id && <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full ml-2">You</span>}
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-slate-500 flex items-center gap-1.5 py-4">
                                                <Mail className="h-3.5 w-3.5" />
                                                {member.email}
                                            </TableCell>
                                            <TableCell>
                                                {getRoleBadge(member.role)}
                                            </TableCell>
                                            {user.role === 'Team Lead' && (
                                                <TableCell className="text-right py-4">
                                                    {member.role === 'Tester' && (
                                                        <Button variant="outline" size="sm" className="text-xs" onClick={() => setAssignModalOpen(member)}>
                                                            Assign Task
                                                        </Button>
                                                    )}
                                                </TableCell>
                                            )}
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            {/* Assignment Modal for Team Lead */}
            {assignModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                    <Card className="w-full max-w-md">
                        <CardHeader>
                            <CardTitle>Assign Error to {assignModalOpen.username}</CardTitle>
                            <CardDescription>Document a failed test case or bug for them to fix.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1">Issue Title</label>
                                    <input type="text" className="w-full border p-2 rounded" value={defectForm.title} onChange={e => setDefectForm({ ...defectForm, title: e.target.value })} placeholder="e.g. Login page crashing on enter" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Description</label>
                                    <textarea className="w-full border p-2 rounded" rows="3" value={defectForm.description} onChange={e => setDefectForm({ ...defectForm, description: e.target.value })} placeholder="Describe the error so the tester can reproduce it..." />
                                </div>
                                <div className="flex justify-end gap-2 pt-4">
                                    <Button variant="outline" onClick={() => setAssignModalOpen(null)}>Cancel</Button>
                                    <Button onClick={handleAssignDefect}>Assign to Tester</Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}
            {/* Add Tester Modal */}
            {addTesterModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                    <Card className="w-full max-w-lg max-h-[80vh] flex flex-col">
                        <CardHeader className="flex-none">
                            <CardTitle>Add Testers to Group</CardTitle>
                            <CardDescription>Select from available, unassigned testers in the system.</CardDescription>
                        </CardHeader>
                        <CardContent className="overflow-y-auto pr-6 flex-1">
                            {availableTesters.length === 0 ? (
                                <div className="text-center py-8 text-slate-500">
                                    No available testers found in the system.
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {availableTesters.map(tester => (
                                        <div key={tester.id} className="flex items-center justify-between p-3 border rounded-lg bg-slate-50 dark:bg-slate-800/50">
                                            <div>
                                                <div className="font-medium text-slate-900 dark:text-slate-200">{tester.username}</div>
                                                <div className="text-sm text-slate-500">{tester.email}</div>
                                            </div>
                                            <Button size="sm" onClick={() => handleAddTester(tester.id)}>
                                                Add
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            )}
                            <div className="flex justify-end gap-2 pt-6">
                                <Button variant="outline" onClick={() => setAddTesterModalOpen(false)}>Close</Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    );
};

export default Team;
