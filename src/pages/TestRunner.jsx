import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, AlertCircle, Play, ChevronRight, Save } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';

import { useToast } from '../context/ToastContext';

const TestRunner = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { addToast } = useToast();

    // Mock Data
    const [testCase] = useState({
        id: id || 'TC-001',
        title: 'Verify Login with valid credentials',
        description: 'User should be able to login with valid username and password.',
        steps: [
            { id: 1, action: 'Navigate to Login Page', expected: 'Login page displayed' },
            { id: 2, action: 'Enter valid username', expected: 'Username accepted' },
            { id: 3, action: 'Enter valid password', expected: 'Password accepted' },
            { id: 4, action: 'Click Login button', expected: 'Dashboard loaded' },
        ]
    });

    const [stepStatuses, setStepStatuses] = useState({});
    const [overallStatus, setOverallStatus] = useState('Pending');
    const [actualResult, setActualResult] = useState('');

    const handleStepStatus = (stepId, status) => {
        setStepStatuses(prev => ({ ...prev, [stepId]: status }));
    };

    const calculateProgress = () => {
        const total = testCase.steps.length;
        const completed = Object.keys(stepStatuses).length;
        return Math.round((completed / total) * 100);
    };

    const handleFinish = () => {
        // Logic to save result
        console.log('Finished', { overallStatus, stepStatuses, actualResult });
        addToast({
            title: "Execution Saved",
            description: `Test case ${testCase.id} updated with status: ${overallStatus}`,
            type: overallStatus === 'Passed' ? 'success' : overallStatus === 'Failed' ? 'error' : 'warning'
        });
        navigate('/test-cases');
    };

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2">
                        <Play className="h-6 w-6 text-primary" />
                        Execution: {testCase.id}
                    </h1>
                    <p className="text-muted-foreground">{testCase.title}</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="text-sm font-medium">Progress: {calculateProgress()}%</div>
                    <Button onClick={handleFinish} disabled={overallStatus === 'Pending'}>
                        Finish Execution
                    </Button>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
                {/* Left Column: Steps */}
                <div className="md:col-span-2 space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Test Steps</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {testCase.steps.map((step, index) => (
                                <div key={step.id} className="relative pb-6 border-l-2 border-muted pl-6 last:pb-0 last:border-0">
                                    <div className="absolute -left-[9px] top-0 h-4 w-4 rounded-full bg-muted ring-4 ring-background" />
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="font-semibold text-sm">Step {index + 1}</h3>
                                        <div className="flex gap-1">
                                            <Button
                                                size="sm"
                                                variant={stepStatuses[step.id] === 'Passed' ? 'default' : 'ghost'}
                                                className={stepStatuses[step.id] === 'Passed' ? 'bg-green-500 hover:bg-green-600' : ''}
                                                onClick={() => handleStepStatus(step.id, 'Passed')}
                                            >
                                                <CheckCircle className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant={stepStatuses[step.id] === 'Failed' ? 'default' : 'ghost'}
                                                className={stepStatuses[step.id] === 'Failed' ? 'bg-red-500 hover:bg-red-600' : ''}
                                                onClick={() => handleStepStatus(step.id, 'Failed')}
                                            >
                                                <XCircle className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div className="space-y-1">
                                            <span className="text-muted-foreground font-medium text-xs uppercase">Action</span>
                                            <p>{step.action}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <span className="text-muted-foreground font-medium text-xs uppercase">Expected Result</span>
                                            <p>{step.expected}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column: Result */}
                <div className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Execution Result</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <label className="text-sm font-medium mb-2 block">Overall Status</label>
                                <div className="flex flex-wrap gap-2">
                                    {['Passed', 'Failed', 'Blocked'].map(status => (
                                        <Button
                                            key={status}
                                            variant={overallStatus === status ? 'default' : 'outline'}
                                            className={`w-full justify-start ${overallStatus === status
                                                ? status === 'Passed' ? 'bg-green-500 hover:bg-green-600'
                                                    : status === 'Failed' ? 'bg-red-500 hover:bg-red-600'
                                                        : 'bg-yellow-500 hover:bg-yellow-600'
                                                : ''
                                                }`}
                                            onClick={() => setOverallStatus(status)}
                                        >
                                            {status === 'Passed' && <CheckCircle className="mr-2 h-4 w-4" />}
                                            {status === 'Failed' && <XCircle className="mr-2 h-4 w-4" />}
                                            {status === 'Blocked' && <AlertCircle className="mr-2 h-4 w-4" />}
                                            {status}
                                        </Button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="text-sm font-medium mb-2 block">Actual Result</label>
                                <textarea
                                    className="w-full min-h-[100px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                                    placeholder="Describe what actually happened..."
                                    value={actualResult}
                                    onChange={(e) => setActualResult(e.target.value)}
                                />
                            </div>

                            <div className="border-t pt-4">
                                <div className="text-xs text-muted-foreground mb-2">Time Elapsed</div>
                                <div className="text-xl font-mono">00:04:23</div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default TestRunner;
