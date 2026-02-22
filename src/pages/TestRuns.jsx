import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { CheckCircle, XCircle, AlertCircle, Clock, Loader2 } from 'lucide-react';
import { getAllWhiteBoxTestCases } from '../services/whiteBoxService';

const TestRuns = () => {
    const [recentRuns, setRecentRuns] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchRuns = async () => {
            try {
                const data = await getAllWhiteBoxTestCases();

                // Group by suite
                const suitesMap = {};
                data.forEach(tc => {
                    if (!tc.TestSuite) return;
                    const suiteName = tc.TestSuite.name;
                    if (!suitesMap[suiteName]) {
                        suitesMap[suiteName] = {
                            id: tc.TestSuite.suiteId || `TS-${tc.TestSuite.id}`,
                            name: suiteName,
                            total: 0,
                            passed: 0,
                            failed: 0,
                            durationMs: 0,
                            date: tc.executedAt ? new Date(tc.executedAt).getTime() : 0,
                        };
                    }

                    suitesMap[suiteName].total += 1;
                    if (tc.status === 'Pass' || tc.status === 'Passed') suitesMap[suiteName].passed += 1;
                    if (tc.status === 'Fail' || tc.status === 'Failed') suitesMap[suiteName].failed += 1;
                    if (tc.executionTime) suitesMap[suiteName].durationMs += tc.executionTime;

                    if (tc.executedAt) {
                        const tcTime = new Date(tc.executedAt).getTime();
                        if (tcTime > suitesMap[suiteName].date) {
                            suitesMap[suiteName].date = tcTime;
                        }
                    }
                });

                const aggregatedRuns = Object.values(suitesMap).map(run => {
                    let status = 'Pending';
                    if (run.total > 0) {
                        if (run.failed > 0) status = 'Failed';
                        else if (run.passed === run.total) status = 'Passed';
                        else if (run.passed > 0) status = 'Partial';
                    }

                    const durationStr = run.durationMs > 1000 ? `${(run.durationMs / 1000).toFixed(2)}s` : `${run.durationMs}ms`;
                    const dateStr = run.date > 0 ? new Date(run.date).toLocaleString() : 'Never';
                    return { ...run, status, duration: durationStr, dateFormated: dateStr };
                });

                setRecentRuns(aggregatedRuns);
            } catch (err) {
                console.error("Failed to fetch test runs", err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchRuns();
    }, []);

    const getStatusBadgeVariant = (status) => {
        switch (status) {
            case 'Passed': return 'success';
            case 'Failed': return 'destructive';
            case 'Partial': return 'warning';
            default: return 'secondary';
        }
    };

    const totalExecTimeMs = recentRuns.reduce((acc, curr) => acc + curr.durationMs, 0);
    const totalExecStr = totalExecTimeMs > 60000
        ? `${Math.floor(totalExecTimeMs / 60000)}m ${Math.floor((totalExecTimeMs % 60000) / 1000)}s`
        : totalExecTimeMs > 1000 ? `${(totalExecTimeMs / 1000).toFixed(2)}s` : `${totalExecTimeMs}ms`;

    const totalTests = recentRuns.reduce((acc, curr) => acc + curr.total, 0);
    const totalPassed = recentRuns.reduce((acc, curr) => acc + curr.passed, 0);
    const passRate = totalTests > 0 ? Math.round((totalPassed / totalTests) * 100) : 0;

    return (
        <div className="space-y-6 animate-in fade-in duration-700">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Test Runs</h1>
                    <p className="text-muted-foreground">History of test executions and suites.</p>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Runs This Week</CardTitle>
                        <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {isLoading ? <Loader2 className="h-5 w-5 animate-spin text-slate-400" /> : recentRuns.length}
                        </div>
                        <p className="text-xs text-muted-foreground">Derived from active suites</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Global Pass Rate</CardTitle>
                        <CheckCircle className={`h-4 w-4 ${passRate >= 80 ? 'text-green-500' : 'text-amber-500'}`} />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {isLoading ? <Loader2 className="h-5 w-5 animate-spin text-slate-400" /> : `${passRate}%`}
                        </div>
                        <p className="text-xs text-muted-foreground">Across {totalTests} total cases</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Execution Time</CardTitle>
                        <Clock className="h-4 w-4 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {isLoading ? <Loader2 className="h-5 w-5 animate-spin text-slate-400" /> : totalExecStr}
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Recent Test Runs</CardTitle>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="p-12 flex justify-center text-slate-400">
                            <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[100px]">Suite ID</TableHead>
                                    <TableHead>Run Name (Suite)</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Progress</TableHead>
                                    <TableHead>Duration</TableHead>
                                    <TableHead className="text-right">Last Execution</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {recentRuns.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                                            No test runs found. Execute some test cases first!
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    recentRuns.map((run) => (
                                        <TableRow key={run.id}>
                                            <TableCell className="font-medium">{run.id}</TableCell>
                                            <TableCell>{run.name}</TableCell>
                                            <TableCell>
                                                <Badge variant={getStatusBadgeVariant(run.status)}>{run.status}</Badge>
                                            </TableCell>
                                            <TableCell>
                                                <div className="text-xs text-muted-foreground">
                                                    <span className="text-green-500 font-bold">{run.passed}</span> / <span className="text-red-500 font-bold">{run.failed}</span> / {run.total}
                                                </div>
                                            </TableCell>
                                            <TableCell>{run.duration}</TableCell>
                                            <TableCell className="text-right text-muted-foreground">{run.dateFormated}</TableCell>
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

export default TestRuns;
