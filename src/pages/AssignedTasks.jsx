import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ClipboardCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const AssignedTasks = () => {
    const { user } = useAuth();
    const [assignedDefects, setAssignedDefects] = useState([]);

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

    if (user?.role !== 'Tester') {
        return <div className="p-8 text-center text-slate-500">Only Testers can view assigned tasks.</div>;
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-700">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                        Assigned Tasks
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">
                        View tasks assigned to you by your Team Lead.
                    </p>
                </div>
            </div>

            <Card className="border-none shadow-sm">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-blue-600">
                        <ClipboardCheck className="h-5 w-5" />
                        My Assigned Errors / Tasks
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader className="bg-slate-50/50 dark:bg-slate-800/50">
                            <TableRow>
                                <TableHead>Task Title</TableHead>
                                <TableHead>Description</TableHead>
                                <TableHead>Assigned By (Team Lead)</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {assignedDefects.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-6 text-slate-500">No tasks assigned yet.</TableCell>
                                </TableRow>
                            ) : (
                                assignedDefects.map(d => (
                                    <TableRow key={d.id}>
                                        <TableCell className="font-medium">{d.title}</TableCell>
                                        <TableCell className="text-slate-500 max-w-xs truncate">{d.description}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-xs font-bold text-blue-700">
                                                    {d.Creator?.username?.charAt(0).toUpperCase() || '?'}
                                                </div>
                                                <span className="text-sm">{d.Creator?.username || 'Unknown'}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge className={d.status === 'Resolved' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}>
                                                {d.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            {d.status !== 'Resolved' && (
                                                <Button size="sm" variant="outline" onClick={() => handleResolveDefect(d.id)}>Mark Resolved</Button>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
};

export default AssignedTasks;
