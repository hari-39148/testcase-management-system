import React, { useState, useEffect } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Search, Plus, Filter, MoreVertical, Download, Upload, Loader2 } from 'lucide-react';
import { getAllWhiteBoxTestCases } from '../services/whiteBoxService';

const TestCases = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [testCases, setTestCases] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchAllDBTestCases = async () => {
            try {
                const data = await getAllWhiteBoxTestCases();
                setTestCases(data);
            } catch (err) {
                console.error('Failed to load test cases', err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchAllDBTestCases();
    }, []);

    const getStatusBadge = (status) => {
        switch (status) {
            case 'Pass':
            case 'Passed': return <Badge className="bg-emerald-500/10 text-emerald-600 border-none px-3 py-1">Passed</Badge>;
            case 'Fail':
            case 'Failed': return <Badge className="bg-rose-500/10 text-rose-600 border-none px-3 py-1">Failed</Badge>;
            case 'Pending':
            case 'Blocked': return <Badge className="bg-amber-500/10 text-amber-600 border-none px-3 py-1">{status}</Badge>;
            default: return <Badge variant="secondary">{status || 'Unknown'}</Badge>;
        }
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'Critical': return 'text-rose-600';
            case 'High': return 'text-orange-600';
            case 'Medium': return 'text-blue-600';
            default: return 'text-slate-500';
        }
    };

    // Filter by title or moduleName
    const filteredTests = testCases.filter(tc =>
        (tc.title && tc.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (tc.moduleName && tc.moduleName.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Test Cases</h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">Manage and organize your project test repository.</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" className="rounded-xl border-slate-200 dark:border-slate-700">
                        <Upload className="h-4 w-4 mr-2" />
                        Import
                    </Button>
                    <Button variant="outline" className="rounded-xl border-slate-200 dark:border-slate-700">
                        <Download className="h-4 w-4 mr-2" />
                        Export
                    </Button>
                    <Button className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-lg shadow-blue-600/20">
                        <Plus className="h-4 w-4 mr-2" />
                        New Test Case
                    </Button>
                </div>
            </div>

            <Card className="border-none shadow-sm">
                <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="relative w-full md:w-96">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                            <Input
                                placeholder="Search test cases by title..."
                                className="pl-10 rounded-xl bg-slate-50 border-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            <Button variant="ghost" className="rounded-xl text-slate-600">
                                <Filter className="h-4 w-4 mr-2" />
                                Filters
                            </Button>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    {isLoading ? (
                        <div className="p-12 flex justify-center text-slate-400">
                            <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
                        </div>
                    ) : (
                        <Table>
                            <TableHeader className="bg-slate-50/50 dark:bg-slate-800/50">
                                <TableRow className="border-slate-100 dark:border-slate-800">
                                    <TableHead className="w-[100px] font-bold">ID</TableHead>
                                    <TableHead className="font-bold">Title</TableHead>
                                    <TableHead className="font-bold">Module / Suite</TableHead>
                                    <TableHead className="font-bold">Type / Lang</TableHead>
                                    <TableHead className="font-bold">Status</TableHead>
                                    <TableHead className="font-bold">Execution</TableHead>
                                    <TableHead className="text-right font-bold">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredTests.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center py-8 text-slate-500">
                                            No test cases found in database.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredTests.map((tc) => (
                                        <TableRow key={tc.id} className="border-slate-100 dark:border-slate-800 hover:bg-slate-50/50 transition-colors group">
                                            <TableCell className="font-mono text-xs font-bold text-slate-500">{tc.testCaseId || `WB-${tc.id}`}</TableCell>
                                            <TableCell className="font-medium text-slate-900 dark:text-slate-200">{tc.title}</TableCell>
                                            <TableCell>
                                                <div className="flex flex-col">
                                                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{tc.moduleName || 'General'}</span>
                                                    <span className="text-[10px] text-slate-400">{tc.TestSuite?.name || 'Unassigned'}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-slate-500 text-sm">
                                                <div className="flex flex-col">
                                                    <span>API / Backend</span>
                                                    <span className="text-[10px] text-blue-500">{tc.language || 'JS'} Node</span>
                                                </div>
                                            </TableCell>
                                            <TableCell>{getStatusBadge(tc.status)}</TableCell>
                                            <TableCell className="text-slate-500 text-xs">
                                                {tc.executionTime ? `${tc.executionTime}ms` : 'Not run'}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button variant="ghost" size="icon" className="rounded-xl hover:bg-slate-100">
                                                    <MoreVertical className="h-4 w-4 text-slate-400" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};

export default TestCases;
