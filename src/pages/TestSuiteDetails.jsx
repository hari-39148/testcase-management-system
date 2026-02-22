import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Play, MoreVertical, Edit, Trash2, History, ImageIcon, ExternalLink, FileText, CheckCircle, AlertCircle, Clock, Timer, Loader2 } from 'lucide-react';
import Editor from '@monaco-editor/react';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import AutomationForm from '../components/automation/AutomationForm';
import AutomationResultsTable from '../components/automation/AutomationResultsTable';
import { getAutomationResults } from '../services/automationService';
import { getWhiteBoxTestCases, executeWhiteBoxTest, createWhiteBoxTestCase, executeCompilerTest } from '../services/whiteBoxService';
import { useAuth } from '../context/AuthContext';

const TestSuiteDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('cases'); // 'cases' or 'automation'
    const [automationData, setAutomationData] = useState([]);
    const [whiteBoxData, setWhiteBoxData] = useState([]);
    const [compilerCode, setCompilerCode] = useState(`// Write your test logic here...\nfunction runAnalysis() {\n  return "Test Passed! Executed in native context.";\n}\n\nrunAnalysis();`);
    const [compilerOutput, setCompilerOutput] = useState('');
    const [dbSuiteData, setDbSuiteData] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isExecuting, setIsExecuting] = useState(false);
    const [activePathTrace, setActivePathTrace] = useState(null);

    // New Test Case Form state
    const [newTcTitle, setNewTcTitle] = useState('');
    const [newTcModule, setNewTcModule] = useState('Custom Script');
    const [newTcLanguage, setNewTcLanguage] = useState('Python');
    const [newTcInput, setNewTcInput] = useState('');
    const [newTcExpectedOutput, setNewTcExpectedOutput] = useState('');
    const [newTcCoverage, setNewTcCoverage] = useState('Statement');
    const [isCreating, setIsCreating] = useState(false);

    const getEditorLanguage = (lang) => {
        switch (lang) {
            case 'C': return 'c';
            case 'C++': return 'cpp';
            case 'Java': return 'java';
            case 'Python': return 'python';
            case 'JavaScript': return 'javascript';
            default: return 'javascript';
        }
    };

    const getFileName = (lang) => {
        switch (lang) {
            case 'C': return 'main.c';
            case 'C++': return 'main.cpp';
            case 'Java': return 'Main.java';
            case 'Python': return 'main.py';
            case 'JavaScript': return 'main.js';
            default: return 'main.js';
        }
    };

    const handleEditorDidMount = (editor, monaco) => {
        editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
            handleRunCompiler(); // Trigger execution strictly
        });
    };

    const handleRunCompiler = async () => {
        setIsExecuting(true);
        setCompilerOutput('');
        try {
            const response = await fetch('http://localhost:5005/api/whitebox/compiler/execute', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    sourceCode: compilerCode,
                    language: newTcLanguage,
                    input: newTcInput,
                    expectedOutput: newTcExpectedOutput
                })
            });
            if (!response.ok) throw new Error("Execution failed on server");

            const data = await response.json();
            let finalOutput = `[Execution complete in ${data.executionTime}ms]\n`;

            if (newTcExpectedOutput) {
                finalOutput += `Status: ${data.status}\n`;
            }
            finalOutput += `\nOutput:\n${data.actualOutput}`;

            setCompilerOutput(finalOutput);

            // Trigger visual flow trace
            if (data.actualOutput) {
                if (data.actualOutput.includes('Pass')) {
                    setActivePathTrace('Pass');
                } else if (data.actualOutput.includes('Fail')) {
                    setActivePathTrace('Fail');
                }

                // Reset after finished visualizing (e.g. 5 seconds)
                setTimeout(() => {
                    setActivePathTrace(null);
                }, 5000);
            }
        } catch (err) {
            console.error(err);
            setCompilerOutput(`> Error executing script: ${err.message}\n> Please check your backend connection or syntax.`);
        } finally {
            setIsExecuting(false);
        }
    };

    const handleCreateTestCase = async () => {
        if (!newTcTitle.trim()) {
            alert('Title is required');
            return;
        }
        setIsCreating(true);
        try {
            await createWhiteBoxTestCase({
                title: newTcTitle,
                moduleName: newTcModule,
                language: newTcLanguage,
                sourceCode: compilerCode,
                input: newTcInput,
                expectedOutput: newTcExpectedOutput,
                coverageType: newTcCoverage,
                suiteId: id,
                userId: user?.id
            });
            await fetchWhiteBoxData();
            setNewTcTitle('');
            setNewTcInput('');
            setNewTcExpectedOutput('');
            setCompilerOutput('> Successfully saved as a new Test Case!');
        } catch (err) {
            console.error(err);
            setCompilerOutput(`> Error saving test case: ${err.message}`);
        } finally {
            setIsCreating(false);
        }
    };

    // Execute compiler test via our backend Judge0 API
    const handleRunCompilerTest = async (testCaseId) => {
        setIsExecuting(true);
        try {
            await executeCompilerTest(testCaseId, user?.id);
            await fetchWhiteBoxData();
        } catch (err) {
            console.error(err);
            alert(`Execution failed: ${err.message}`);
        } finally {
            setIsExecuting(false);
        }
    };

    const handleRunAllCompilers = async () => {
        if (!whiteBoxData || whiteBoxData.length === 0) return;
        setIsExecuting(true);
        try {
            for (const tc of whiteBoxData) {
                await executeCompilerTest(tc.id, user?.id);
            }
            await fetchWhiteBoxData();
        } catch (err) {
            console.error(err);
            alert(`Execution failed: ${err.message}`);
        } finally {
            setIsExecuting(false);
        }
    };

    const fetchAutomationData = async () => {
        setIsLoading(true);
        try {
            const data = await getAutomationResults();
            setAutomationData(data);
        } catch (err) {
            console.error('Failed to fetch automation results:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchWhiteBoxData = async () => {
        setIsLoading(true);
        try {
            const data = await getWhiteBoxTestCases(id);
            setWhiteBoxData(data);
        } catch (err) {
            console.error('Failed to fetch White Box test cases:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchSuiteDetails = async () => {
        setIsLoading(true);
        try {
            const suiteData = await getWhiteBoxTestCases(id); // Using the modified getSuiteTestCases which brings suite info
            if (suiteData && suiteData.length > 0 && suiteData[0].TestSuite) {
                setDbSuiteData(suiteData[0].TestSuite);
                console.log("Suite Details fetched from testcases:", suiteData[0].TestSuite);
            } else {
                // Fallback to fetch just the suite
                const { getSuiteDetails } = await import('../services/whiteBoxService');
                const data = await getSuiteDetails(id);
                setDbSuiteData(data);
                console.log("Suite Details fetched directly:", data);
            }
        } catch (err) {
            console.error('Failed to fetch Suite Details:', err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchSuiteDetails();
        if (id === 'TS-003') {
            fetchAutomationData();
        } else if (id === 'TS-005') {
            fetchWhiteBoxData();
        }
    }, [id]);

    // Mock Data - In a real app, fetch based on ID
    const suites = [
        {
            id: 'TS-001', name: 'Regression Suite', description: 'Full regression test for monthly release', testCases: [
                { id: 'TC-001', title: 'Verify Login with valid credentials', priority: 'High', status: 'Passed', lastRun: '2 days ago' },
                { id: 'TC-004', title: 'Verify User Navigation', priority: 'High', status: 'Blocked', lastRun: '2 days ago' },
                { id: 'TC-005', title: 'Test Search Functionality', priority: 'Medium', status: 'Passed', lastRun: '2 days ago' },
            ]
        },
        {
            id: 'TS-003', name: 'Login & Auth', description: 'Authentication related scenarios', testCases: [
                { id: 'TC-001', title: 'Verify Login Flow', priority: 'High', type: 'automated' },
                { id: 'TC-002', title: 'Verify User Registration', priority: 'High', type: 'manual', status: 'Passed', lastRun: '2 days ago' },
            ]
        },
        {
            id: 'TS-005', name: 'White Box Testing', description: 'White box module testing', type: 'WhiteBox', testCases: []
        }
    ];

    const suite = suites.find(s => s.id === id) || {
        id: id,
        name: dbSuiteData?.name || 'Suite Details',
        description: dbSuiteData?.description || 'No description',
        type: dbSuiteData?.type || 'Normal',
        testCases: []
    };

    const isLoginSuite = id === 'TS-003' || suite.name.includes('Login & Auth');
    const isWhiteBoxSuite = suite.type === 'WhiteBox';

    const getStatusBadgeVariant = (status) => {
        switch (status) {
            case 'PASS':
            case 'Passed': return 'success';
            case 'FAIL':
            case 'Failed': return 'destructive';
            case 'Blocked': return 'warning';
            default: return 'secondary';
        }
    };

    // Helper to find latest automation result for a test case
    const getLatestResult = (title) => {
        if (!automationData.length) return null;
        // Simple match by title if possible, or just show latest if title matches 'Verify Login Flow'
        if (title === 'Verify Login Flow') {
            return automationData[0]; // Assuming descending order from backend
        }
        return null;
    };

    // --- Path Coverage Metrics ---
    const pathCases = whiteBoxData?.filter(tc => tc.coverageType === 'Path') || [];
    const totalPaths = pathCases.length;
    const executedPaths = pathCases.filter(tc => tc.status === 'Pass' || tc.status === 'Fail').length;
    const passPaths = pathCases.filter(tc => tc.status === 'Pass').length;
    const coveragePercentage = totalPaths > 0 ? Math.round((executedPaths / totalPaths) * 100) : 0;
    const pathStatus = coveragePercentage === 100 ? 'Complete' : coveragePercentage > 0 ? 'Partial' : 'Not Covered';

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => navigate('/test-suites')}>
                    <ArrowLeft className="h-4 w-4" />
                </Button>
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">{suite.name}</h1>
                    <p className="text-muted-foreground">{suite.id}</p>
                </div>
                <div className="ml-auto flex gap-2">
                    <Button variant="outline">
                        <Edit className="mr-2 h-4 w-4" /> Edit Suite
                    </Button>
                    <Button>
                        <Play className="mr-2 h-4 w-4" /> Run Suite
                    </Button>
                </div>
            </div>

            {isLoginSuite && (
                <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl w-fit">
                    <button
                        onClick={() => setActiveTab('cases')}
                        className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'cases'
                            ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm'
                            : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                            }`}
                    >
                        Test Cases
                    </button>
                    <button
                        onClick={() => setActiveTab('automation')}
                        className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'automation'
                            ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm'
                            : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                            }`}
                    >
                        <Play className="h-4 w-4" />
                        Configure Automation
                    </button>
                </div>
            )}

            {activeTab === 'cases' ? (
                <Card>
                    <CardHeader>
                        <CardTitle>Test Cases</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {isWhiteBoxSuite && newTcCoverage === 'Path' ? (
                            <div className="space-y-6 animate-in fade-in duration-500">
                                {/* Coverage Summary Dashboard */}
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm relative overflow-hidden">
                                        <div className="text-slate-400 text-xs font-bold mb-1 uppercase tracking-wider">Overall Coverage</div>
                                        <div className="flex items-end gap-2">
                                            <span className="text-3xl font-black text-white">{coveragePercentage}%</span>
                                        </div>
                                        <div className="mt-3 w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                                            <div className="bg-blue-500 h-1.5 rounded-full transition-all duration-1000" style={{ width: `${coveragePercentage}%` }}></div>
                                        </div>
                                    </div>
                                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm">
                                        <div className="text-slate-400 text-xs font-bold mb-1 uppercase tracking-wider">Independent Paths</div>
                                        <div className="text-3xl font-black text-slate-100">{totalPaths}</div>
                                        <div className="text-xs text-slate-500 mt-2">Identified through Graph Matrix</div>
                                    </div>
                                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm">
                                        <div className="text-slate-400 text-xs font-bold mb-1 uppercase tracking-wider">Executed Paths</div>
                                        <div className="text-3xl font-black text-green-400">{executedPaths}</div>
                                        <div className="text-xs text-slate-500 mt-2">{passPaths} paths fully passed</div>
                                    </div>
                                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm flex flex-col justify-center items-center text-center">
                                        <div className="text-slate-400 text-xs font-bold mb-2 uppercase tracking-wider">Live Status</div>
                                        <Badge className={`px-4 py-1 text-sm ${pathStatus === 'Complete' ? 'bg-green-500/20 text-green-400 border-green-500/50' : pathStatus === 'Partial' ? 'bg-amber-500/20 text-amber-400 border-amber-500/50' : 'bg-slate-800 text-slate-400 border-slate-700'}`}>
                                            {pathStatus === 'Complete' && <CheckCircle className="w-4 h-4 mr-2 inline" />}
                                            {pathStatus === 'Partial' && <Play className="w-4 h-4 mr-2 inline" />}
                                            {pathStatus}
                                        </Badge>
                                    </div>
                                </div>

                                {/* Split View: Visualization & Code Execution */}
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                    {/* Left Panel: Control Flow Graph Visualization */}
                                    <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col h-[500px]">
                                        <h3 className="text-sm font-bold text-slate-100 mb-4 flex items-center gap-2 uppercase tracking-wide">
                                            <ExternalLink className="h-4 w-4 text-blue-400" />
                                            Dynamic Control Flow Graph
                                        </h3>
                                        <div className="flex-1 flex flex-col items-center p-4 border border-slate-800 rounded-lg bg-[#0f111a] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-700 relative">

                                            {/* CFG Tree Structure */}
                                            <div className="flex flex-col items-center w-full max-w-[280px] font-mono text-xs font-bold z-10 py-4">

                                                {/* Node: Start */}
                                                <div className="px-6 py-2 rounded-full border-2 border-slate-600 bg-slate-800 text-slate-300 shadow-[0_0_15px_rgba(0,0,0,0.5)] z-10">Start</div>

                                                {/* Dynamic Extraction of Conditions */}
                                                {(() => {
                                                    const regex = /if\s*\((.*?)\)/g;
                                                    let match;
                                                    const conditions = [];
                                                    while ((match = regex.exec(compilerCode)) !== null) {
                                                        if (match[1].trim()) conditions.push(match[1].trim());
                                                    }

                                                    if (conditions.length === 0) {
                                                        return (
                                                            <>
                                                                <div className="w-1 h-12 bg-slate-600 my-0"></div>
                                                                <div className="text-[10px] text-slate-500 my-2 italic font-sans font-normal border border-dashed border-slate-700 p-2 rounded w-full text-center">No conditions detected. Direct path to End.</div>
                                                                <div className="w-1 h-12 bg-slate-600 my-0 relative">
                                                                    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-slate-600"></div>
                                                                </div>
                                                            </>
                                                        );
                                                    }

                                                    return conditions.map((cond, idx) => (
                                                        <React.Fragment key={idx}>
                                                            {/* Edge: Down to Decision */}
                                                            <div className="w-1 h-8 bg-slate-600 my-0 relative">
                                                                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-slate-600"></div>
                                                            </div>

                                                            {/* Node: Decision */}
                                                            <div className="px-4 py-3 border-2 border-blue-500/50 bg-blue-900/20 text-blue-300 transform rotate-[-2deg] shadow-[0_0_15px_rgba(59,130,246,0.15)] rounded text-center min-w-[140px] max-w-[200px] break-words z-10 my-1">
                                                                {cond} ?
                                                            </div>

                                                            {/* Split Edges */}
                                                            <div className="flex w-full justify-between items-stretch">
                                                                {/* Edge: Left (True) */}
                                                                <div className="flex flex-col items-center flex-1">
                                                                    <div className="text-[9px] text-green-400 mt-1 mb-1 bg-[#0f111a] px-1 z-10">True</div>
                                                                    <div className={`w-0.5 flex-1 ${activePathTrace === 'Pass' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.8)]' : 'bg-slate-700'} relative min-h-[40px] transform -rotate-[15deg] origin-top`}></div>
                                                                    <div className={`mt-2 px-3 py-1.5 rounded border ${activePathTrace === 'Pass' ? 'border-green-500 bg-green-500/20 text-green-400' : 'border-slate-700 bg-slate-800/50 text-slate-500'} text-[9px] z-10 shadow-md`}>IF-BLOCK</div>
                                                                    <div className={`w-0.5 flex-1 ${activePathTrace === 'Pass' ? 'bg-green-500' : 'bg-slate-700'} relative min-h-[40px] transform rotate-[15deg] origin-bottom`}></div>
                                                                </div>

                                                                {/* Edge: Right (False) */}
                                                                <div className="flex flex-col items-center flex-1">
                                                                    <div className="text-[9px] text-rose-400 mt-1 mb-1 bg-[#0f111a] px-1 z-10">False</div>
                                                                    <div className={`w-0.5 flex-1 ${activePathTrace === 'Fail' ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.8)]' : 'bg-slate-700'} relative min-h-[40px] transform rotate-[15deg] origin-top`}></div>
                                                                    <div className={`mt-2 px-3 py-1.5 rounded border ${activePathTrace === 'Fail' ? 'border-rose-500 bg-rose-500/20 text-rose-400' : 'border-slate-700 bg-slate-800/50 text-slate-500'} text-[9px] z-10 shadow-md`}>ELSE-BLOCK</div>
                                                                    <div className={`w-0.5 flex-1 ${activePathTrace === 'Fail' ? 'bg-rose-500' : 'bg-slate-700'} relative min-h-[40px] transform -rotate-[15deg] origin-bottom`}></div>
                                                                </div>
                                                            </div>
                                                        </React.Fragment>
                                                    ));
                                                })()}

                                                {/* Edge: Final Join to End */}
                                                <div className="w-1 h-8 bg-slate-600 my-0 relative z-0">
                                                    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-slate-600"></div>
                                                </div>
                                                <div className="px-6 py-2 rounded-full border border-slate-600 bg-slate-800 text-slate-400 text-[10px] z-10">End</div>
                                            </div>

                                            {/* Status overlay */}
                                            <div className="sticky bottom-0 left-0 w-full text-center text-[10px] uppercase tracking-widest text-slate-500 bg-[#0f111a]/80 backdrop-blur py-2 mt-auto">
                                                Dynamic AST Analysis Active
                                            </div>
                                        </div>
                                    </div>

                                    {/* Right Panel: Monaco Editor & Terminal */}
                                    <div className="lg:col-span-2 flex flex-col gap-4 border border-slate-800 rounded-xl bg-black p-1 shadow-inner h-[500px]">
                                        {/* Meta controls embedded inside editor window for clean look */}
                                        <div className="bg-[#1e1e1e] rounded-t-lg p-3 border-b border-slate-800 flex flex-wrap gap-2 items-end">
                                            <div className="flex-1 min-w-[200px]">
                                                <input type="text" value={newTcTitle} onChange={(e) => setNewTcTitle(e.target.value)} placeholder="Path Test Name..." className="w-full bg-[#2d2d2d] border border-slate-700 rounded p-1.5 text-xs text-slate-200" />
                                            </div>
                                            <div className="w-32">
                                                <select value={newTcLanguage} onChange={(e) => setNewTcLanguage(e.target.value)} className="w-full bg-[#2d2d2d] border border-slate-700 rounded p-1.5 text-xs text-slate-200">
                                                    <option value="Python">Python</option>
                                                    <option value="JavaScript">JavaScript</option>
                                                    <option value="Java">Java</option>
                                                    <option value="C++">C++</option>
                                                    <option value="C">C</option>
                                                </select>
                                            </div>
                                            <div className="w-32">
                                                <select value={newTcCoverage} onChange={(e) => setNewTcCoverage(e.target.value)} className="w-full bg-[#2d2d2d] border border-slate-700 rounded p-1.5 text-xs text-amber-400 font-bold focus:ring-amber-500">
                                                    <option value="Statement">Statement Mode</option>
                                                    <option value="Branch">Branch Mode</option>
                                                    <option value="Condition">Condition Mode</option>
                                                    <option value="Path">Path Mode</option>
                                                </select>
                                            </div>
                                            <Button size="sm" onClick={handleRunCompiler} disabled={isExecuting} className="bg-green-600 hover:bg-green-700 text-xs h-8 px-4 font-mono shadow-md whitespace-nowrap">
                                                <Play className="w-3 h-3 mr-1" /> RUN (Ctrl+↵)
                                            </Button>
                                            <Button size="sm" onClick={handleCreateTestCase} disabled={isCreating} variant="outline" className="border-slate-700 text-slate-300 hover:text-white text-xs h-8 px-4 font-mono whitespace-nowrap">
                                                <Plus className="w-3 h-3 mr-1" /> SAVE PATH
                                            </Button>
                                        </div>

                                        <div className="flex-1 grid grid-rows-2 sm:grid-rows-none sm:grid-cols-2 gap-[1px] bg-slate-800 overflow-hidden">
                                            {/* Code Editor */}
                                            <div className="bg-[#1e1e1e] flex flex-col relative h-full">
                                                <div className="flex bg-[#2d2d2d] px-3 py-1.5 text-slate-400 text-[10px] items-center gap-2 absolute top-0 w-full z-10 border-b border-slate-800">
                                                    <FileText className="w-3 h-3" /> <span className="text-blue-400">{getFileName(newTcLanguage)}</span>
                                                </div>
                                                <div className="flex-1 pt-8">
                                                    <Editor
                                                        language={getEditorLanguage(newTcLanguage)}
                                                        theme="vs-dark"
                                                        value={compilerCode}
                                                        onChange={(val) => setCompilerCode(val || '')}
                                                        onMount={handleEditorDidMount}
                                                        options={{ minimap: { enabled: false }, automaticLayout: true, fontSize: 13, scrollBeyondLastLine: false }}
                                                    />
                                                </div>
                                            </div>

                                            {/* Advanced Terminal */}
                                            <div className="bg-[#0c0c0c] flex flex-col h-full border-l border-slate-800">
                                                <div className="bg-[#1a1a1a] px-3 py-1.5 border-b border-slate-800 flex justify-between items-center">
                                                    <span className="text-slate-400 text-[10px] uppercase tracking-wider font-bold">Execution Console</span>
                                                    <div className="flex gap-1.5">
                                                        <div className="w-2.5 h-2.5 rounded-full bg-slate-700"></div>
                                                        <div className="w-2.5 h-2.5 rounded-full bg-slate-700"></div>
                                                        <div className="w-2.5 h-2.5 rounded-full bg-slate-700"></div>
                                                    </div>
                                                </div>

                                                {/* Hidden inputs used behind scenes */}
                                                <div className="px-3 py-2 bg-[#141414] border-b border-slate-800 flex gap-2">
                                                    <input type="text" value={newTcInput} onChange={e => setNewTcInput(e.target.value)} placeholder="Stdin payload..." className="w-1/2 bg-transparent text-slate-300 text-xs font-mono outline-none border-b border-slate-700 border-dashed focus:border-blue-500 pb-1" />
                                                    <input type="text" value={newTcExpectedOutput} onChange={e => setNewTcExpectedOutput(e.target.value)} placeholder="Expected stdout..." className="w-1/2 bg-transparent text-slate-300 text-xs font-mono outline-none border-b border-slate-700 border-dashed focus:border-green-500 pb-1" />
                                                </div>

                                                <div className="flex-1 p-3 text-sm font-mono overflow-y-auto">
                                                    {isExecuting ? (
                                                        <div className="flex flex-col text-slate-500 mt-4 space-y-2">
                                                            <div className="flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin text-blue-500" /> [Sys] Compiling node context...</div>
                                                            <div className="flex items-center gap-2 opacity-50"><Loader2 className="w-4 h-4 animate-spin text-blue-500" /> [Sys] Tracing path execution...</div>
                                                        </div>
                                                    ) : compilerOutput ? (
                                                        <div className="text-emerald-400 break-words whitespace-pre-wrap leading-relaxed text-[13px]">
                                                            {compilerOutput.split('\n').map((line, i) => (
                                                                <div key={i} className={line.includes('Error') || line.includes('Fail') ? 'text-rose-400' : line.includes('Execution complete') ? 'text-blue-400 mb-2 font-bold' : ''}>
                                                                    {line}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <div className="text-slate-600 mt-2">Ready. Enter code and hit Run.</div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Table specifically for Path coverage tasks */}
                                <div className="mt-8 border border-slate-800 rounded-xl overflow-hidden bg-slate-900 shadow-md">
                                    <div className="bg-slate-800/50 px-4 py-3 border-b border-slate-800 flex justify-between items-center">
                                        <h3 className="text-slate-200 font-bold text-sm tracking-wide flex items-center gap-2">
                                            <Timer className="w-4 h-4 text-blue-400" /> Recorded Path Trace Log
                                        </h3>
                                        <Button size="sm" onClick={handleRunAllCompilers} disabled={isExecuting} className="bg-blue-600 hover:bg-blue-700 h-7 text-xs font-mono">
                                            <Play className="w-3 h-3 mr-2" /> RE-TRACE ALL
                                        </Button>
                                    </div>
                                    <Table>
                                        <TableHeader className="bg-slate-900/80">
                                            <TableRow className="border-slate-800 hover:bg-transparent">
                                                <TableHead className="text-slate-400 text-xs font-mono w-[100px]">Node ID</TableHead>
                                                <TableHead className="text-slate-400 text-xs font-mono">Path Identifier</TableHead>
                                                <TableHead className="text-slate-400 text-xs font-mono">Input Vectors</TableHead>
                                                <TableHead className="text-slate-400 text-xs font-mono">Expected Node</TableHead>
                                                <TableHead className="text-slate-400 text-xs font-mono">Status Trace</TableHead>
                                                <TableHead className="text-slate-400 text-xs font-mono">Runtime</TableHead>
                                                <TableHead className="text-right text-slate-400 text-xs font-mono">Trigger</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {pathCases.length > 0 ? (
                                                pathCases.map((tc) => (
                                                    <TableRow key={tc.id} className="border-slate-800/50 hover:bg-slate-800/30">
                                                        <TableCell className="font-mono text-xs text-blue-400">#{tc.testCaseId}</TableCell>
                                                        <TableCell className="text-slate-200 text-sm font-semibold">{tc.title}</TableCell>
                                                        <TableCell><Badge variant="outline" className="text-[10px] font-mono border-slate-700 text-slate-400">{tc.input || 'None'}</Badge></TableCell>
                                                        <TableCell><span className="text-xs font-mono text-slate-400 max-w-[120px] truncate block" title={tc.expectedOutput}>{tc.expectedOutput || 'Any'}</span></TableCell>
                                                        <TableCell>
                                                            {tc.status === 'Pass' ? (
                                                                <Badge className="bg-green-500/10 text-green-400 border border-green-500/20 text-[10px] tracking-widest"><CheckCircle className="w-3 h-3 mr-1" /> VALIDATED</Badge>
                                                            ) : tc.status === 'Fail' ? (
                                                                <Badge className="bg-rose-500/10 text-rose-400 border border-rose-500/20 text-[10px] tracking-widest"><AlertCircle className="w-3 h-3 mr-1" /> DEVIATION</Badge>
                                                            ) : (
                                                                <Badge className="bg-slate-800 text-slate-400 border border-slate-700 text-[10px] tracking-widest">PENDING</Badge>
                                                            )}
                                                        </TableCell>
                                                        <TableCell className="text-xs font-mono text-slate-500">{tc.executionTime ? `${tc.executionTime}ms` : '--'}</TableCell>
                                                        <TableCell className="text-right">
                                                            <Button variant="ghost" size="sm" className="h-6 w-6 p-0 rounded-full hover:bg-blue-500/20 hover:text-blue-400 group" onClick={(e) => { e.stopPropagation(); handleRunCompilerTest(tc.id); }}>
                                                                <Play className="w-3 h-3 text-slate-500 group-hover:text-blue-400" />
                                                            </Button>
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            ) : (
                                                <TableRow>
                                                    <TableCell colSpan={7} className="text-center text-slate-600 text-sm py-8 font-mono">Zero path permutations formulated.</TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </div>
                            </div>
                        ) : isWhiteBoxSuite ? (
                            <div className="space-y-6 transition-all">
                                <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                                        <History className="h-5 w-5 text-blue-500" />
                                        Test Case Designing Documentation
                                    </h3>
                                    <div className="prose prose-sm dark:prose-invert max-w-none">
                                        <h4>White Box Testing - Control Flow Graph Analysis</h4>
                                        <p>This suite executes logic natively in Node.js to evaluate structural coverage metrics using <code>process.hrtime()</code> for sub-millisecond precision.</p>
                                        <ul>
                                            <li><strong>Statement Coverage:</strong> Evaluates if basic validation blocks execute correctly.</li>
                                            <li><strong>Branch Coverage:</strong> Tests conditional jumps like successful vs failed authentications.</li>
                                            <li><strong>Condition Coverage:</strong> Checks input sanitization edges.</li>
                                            <li><strong>Path Testing:</strong> Ensures full end-to-end traversal of a module function.</li>
                                        </ul>
                                    </div>
                                </div>

                                {/* Custom Native Compiler Component */}
                                <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 shadow-inner">
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                                            <ExternalLink className="h-5 w-5 text-green-400" />
                                            Native Code Compiler & Editor
                                        </h3>
                                        <Badge className="bg-green-500/20 text-green-400 border-green-500/50 hover:bg-green-500/30 font-mono">Node.js Engine</Badge>
                                    </div>
                                    <p className="text-slate-400 text-sm mb-4">Write custom test logic and save it directly as a new executable test case.</p>

                                    {/* Test Case Meta Form */}
                                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                                        <div>
                                            <label className="text-xs text-slate-400 mb-1 block">Test Case Title</label>
                                            <input
                                                type="text"
                                                value={newTcTitle}
                                                onChange={(e) => setNewTcTitle(e.target.value)}
                                                placeholder="e.g. Verify sorting logic"
                                                className="w-full bg-[#1e1e1e] border border-slate-800 rounded-md p-2 text-sm text-slate-200 outline-none focus:border-green-500/50"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs text-slate-400 mb-1 block">Module Name</label>
                                            <input
                                                type="text"
                                                value={newTcModule}
                                                onChange={(e) => setNewTcModule(e.target.value)}
                                                className="w-full bg-[#1e1e1e] border border-slate-800 rounded-md p-2 text-sm text-slate-200 outline-none focus:border-green-500/50"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs text-slate-400 mb-1 block">Language</label>
                                            <select
                                                value={newTcLanguage}
                                                onChange={(e) => setNewTcLanguage(e.target.value)}
                                                className="w-full bg-[#1e1e1e] border border-slate-800 rounded-md p-2 text-sm text-slate-200 outline-none focus:border-green-500/50"
                                            >
                                                <option value="C">C</option>
                                                <option value="C++">C++</option>
                                                <option value="Java">Java</option>
                                                <option value="Python">Python</option>
                                                <option value="JavaScript">JavaScript</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="text-xs text-slate-400 mb-1 block">Coverage Type</label>
                                            <select
                                                value={newTcCoverage}
                                                onChange={(e) => setNewTcCoverage(e.target.value)}
                                                className="w-full bg-[#1e1e1e] border border-slate-800 rounded-md p-2 text-sm text-slate-200 outline-none focus:border-green-500/50"
                                            >
                                                <option value="Statement">Statement</option>
                                                <option value="Branch">Branch</option>
                                                <option value="Condition">Condition</option>
                                                <option value="Path">Path</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                        <div>
                                            <label className="text-xs text-slate-400 mb-1 block">Input Payload (stdin)</label>
                                            <textarea
                                                value={newTcInput}
                                                onChange={(e) => setNewTcInput(e.target.value)}
                                                placeholder="Enter inputs formatted by lines..."
                                                className="w-full bg-[#1e1e1e] border border-slate-800 rounded-md p-2 text-sm text-slate-200 outline-none focus:border-green-500/50 min-h-[80px]"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs text-slate-400 mb-1 block">Expected Output (stdout)</label>
                                            <textarea
                                                value={newTcExpectedOutput}
                                                onChange={(e) => setNewTcExpectedOutput(e.target.value)}
                                                placeholder="Expected final output format..."
                                                className="w-full bg-[#1e1e1e] border border-slate-800 rounded-md p-2 text-sm text-slate-200 outline-none focus:border-green-500/50 min-h-[80px]"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex flex-col mb-4">
                                        <div className="flex bg-[#2d2d2d] px-4 py-2 text-slate-400 text-xs gap-4 border border-b-0 border-slate-800 flex items-center justify-between rounded-t-lg">
                                            <div className="flex gap-2">
                                                <div className="w-3 h-3 rounded-full bg-rose-500/50"></div>
                                                <div className="w-3 h-3 rounded-full bg-amber-500/50"></div>
                                                <div className="w-3 h-3 rounded-full bg-green-500/50"></div>
                                            </div>
                                            <span className="text-slate-200 bg-[#1e1e1e] px-3 py-1 rounded shadow-sm border border-slate-700">{getFileName(newTcLanguage)}</span>
                                            <div className="w-[36px]"></div> {/* spacer for centering */}
                                        </div>
                                        <div className="flex gap-0 border border-slate-800 rounded-b-lg overflow-hidden bg-[#1e1e1e] shadow-sm">
                                            {/* Editor (Left 60%) */}
                                            <div className="w-[60%] border-r border-slate-800 relative">
                                                <Editor
                                                    height="350px"
                                                    language={getEditorLanguage(newTcLanguage)}
                                                    theme="vs-dark"
                                                    value={compilerCode}
                                                    onChange={(val) => setCompilerCode(val || '')}
                                                    onMount={handleEditorDidMount}
                                                    options={{
                                                        minimap: { enabled: false },
                                                        automaticLayout: true,
                                                        lineNumbers: 'on',
                                                        fontSize: 14,
                                                        scrollBeyondLastLine: false
                                                    }}
                                                />
                                            </div>
                                            {/* Output Panel (Right 40%) */}
                                            <div className="w-[40%] bg-black flex flex-col">
                                                <div className="flex bg-[#2d2d2d] px-4 py-2 text-slate-400 text-xs border-b border-slate-800 items-center justify-between">
                                                    <span className="text-slate-200">Terminal Output</span>
                                                    {compilerOutput && !compilerOutput.includes('Waiting') && !isExecuting && (
                                                        <span className="text-[10px] text-slate-500">Auto-calculated execution</span>
                                                    )}
                                                </div>
                                                <div className="p-4 flex-1 text-slate-300 font-mono text-sm relative overflow-y-auto max-h-[350px]">
                                                    {isExecuting ? (
                                                        <div className="flex flex-col items-center justify-center h-full text-slate-500 pt-16">
                                                            <Loader2 className="h-6 w-6 animate-spin mb-3 text-blue-500" />
                                                            <span className="text-xs">Executing {getEditorLanguage(newTcLanguage)} code...</span>
                                                        </div>
                                                    ) : compilerOutput ? (
                                                        <pre className="font-mono whitespace-pre-wrap break-all text-sm leading-relaxed text-slate-200">
                                                            {compilerOutput}
                                                        </pre>
                                                    ) : (
                                                        <span className="text-slate-600 italic">Waiting for execution...</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="mt-4 flex justify-end gap-3">
                                        <Button
                                            variant="outline"
                                            className="border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-slate-100 font-mono shadow-md"
                                            onClick={handleCreateTestCase}
                                            disabled={isCreating}
                                        >
                                            <Plus className="mr-2 h-4 w-4" /> {isCreating ? 'Saving...' : 'Save as Test Case'}
                                        </Button>
                                        <Button
                                            className="bg-green-600 hover:bg-green-700 text-white font-mono shadow-md"
                                            onClick={handleRunCompiler}
                                            disabled={isExecuting || isCreating}
                                        >
                                            <Play className="mr-2 h-4 w-4" /> {isExecuting ? 'Compiling...' : 'Run Compiler'}
                                        </Button>
                                    </div>
                                </div>

                                <div className="flex justify-between items-center mb-4 mt-8">
                                    <h3 className="text-lg font-bold flex items-center gap-2">Compiler Test Cases</h3>
                                    <Button onClick={handleRunAllCompilers} disabled={isExecuting} className="bg-blue-600 hover:bg-blue-700 h-8">
                                        <Play className="h-4 w-4 mr-2" /> Run All
                                    </Button>
                                </div>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="w-[100px]">ID</TableHead>
                                            <TableHead>Language</TableHead>
                                            <TableHead>Expected Output</TableHead>
                                            <TableHead>Actual Output</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Execution Time</TableHead>
                                            <TableHead className="text-right">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {whiteBoxData?.length > 0 ? (
                                            whiteBoxData.map((tc) => (
                                                <TableRow key={tc.id}>
                                                    <TableCell className="font-medium text-slate-300">
                                                        {tc.testCaseId}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge className="bg-slate-800 border-slate-700 text-slate-300 font-mono">
                                                            {tc.language || 'JavaScript'}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        <span className="font-mono text-xs text-slate-400 truncate max-w-[150px] block" title={tc.expectedOutput}>
                                                            {tc.expectedOutput || 'N/A'}
                                                        </span>
                                                    </TableCell>
                                                    <TableCell>
                                                        <span className={`font-mono text-xs truncate max-w-[150px] block ${tc.status === 'Pass' ? 'text-green-500' : tc.status === 'Fail' ? 'text-rose-500' : 'text-slate-400'}`} title={tc.actualOutput}>
                                                            {tc.actualOutput || 'N/A'}
                                                        </span>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge className={
                                                            tc.status === 'Pass' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                                                                tc.status === 'Fail' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                                                                    'bg-slate-800 text-slate-300 border border-slate-700'
                                                        }>
                                                            {tc.status === 'Pass' ? <CheckCircle className="mr-1 h-3 w-3" /> :
                                                                tc.status === 'Fail' ? <AlertCircle className="mr-1 h-3 w-3" /> :
                                                                    <Clock className="mr-1 h-3 w-3" />
                                                            }
                                                            {tc.status}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="text-slate-400 text-sm font-mono flex items-center">
                                                        <Timer className="h-4 w-4 mr-1 text-slate-500" />
                                                        {tc.executionTime !== null && tc.executionTime !== undefined ? `${tc.executionTime}ms` : '-'}
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            className="flex items-center text-xs h-7 border-slate-700 text-slate-300 hover:text-white"
                                                            disabled={isExecuting}
                                                            onClick={async (e) => {
                                                                e.stopPropagation();
                                                                await handleRunCompilerTest(tc.id);
                                                            }}
                                                        >
                                                            <Play className="h-3 w-3 mr-1" /> Run
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        ) : (
                                            <TableRow>
                                                <TableCell colSpan={7} className="text-center text-slate-500 py-8">
                                                    No White Box test cases currently defined for this suite. Create one using the Native Code Compiler above.
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-[100px]">ID</TableHead>
                                        <TableHead>Title</TableHead>
                                        <TableHead className="w-[120px]">Type</TableHead>
                                        <TableHead className="w-[120px]">Status</TableHead>
                                        <TableHead className="w-[180px]">Last Run / Details</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {suite.testCases.map((tc) => {
                                        const autoResult = tc.type === 'automated' ? getLatestResult(tc.title) : null;
                                        const status = autoResult ? autoResult.status : (tc.status || 'N/A');
                                        const lastRun = autoResult ? new Date(autoResult.executedAt).toLocaleString() : (tc.lastRun || 'Never');

                                        return (
                                            <TableRow key={tc.id}>
                                                <TableCell className="font-medium">{tc.id}</TableCell>
                                                <TableCell>
                                                    <div className="flex flex-col">
                                                        <span>{tc.title}</span>
                                                        {autoResult?.url && (
                                                            <span className="text-[10px] text-muted-foreground truncate max-w-[200px]">
                                                                {autoResult.url}
                                                            </span>
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant="outline" className="capitalize">
                                                        {tc.type || 'manual'}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant={getStatusBadgeVariant(status)} className="font-black">
                                                        {status}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-muted-foreground text-xs">
                                                    <div className="flex flex-col gap-1">
                                                        <span>{lastRun}</span>
                                                        {autoResult?.screenshotPath && (
                                                            <div className="flex gap-3">
                                                                <button
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        window.open(`http://localhost:5005${autoResult.screenshotPath}`, '_blank');
                                                                    }}
                                                                    className="flex items-center gap-1 text-blue-500 hover:underline font-bold"
                                                                >
                                                                    <ImageIcon className="h-3 w-3" />
                                                                    Screenshot
                                                                </button>
                                                                {autoResult.reportPath && (
                                                                    <button
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            window.open(`http://localhost:5005${autoResult.reportPath}`, '_blank');
                                                                        }}
                                                                        className="flex items-center gap-1 text-rose-500 hover:underline font-bold"
                                                                    >
                                                                        <FileText className="h-3 w-3" />
                                                                        Report
                                                                    </button>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-2">
                                                        {tc.type === 'automated' ? (
                                                            <>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    title={status === 'FAIL' ? 'View Failure Report' : 'Run Automation'}
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        if (status === 'FAIL') {
                                                                            if (autoResult?.reportPath) {
                                                                                window.open(`http://localhost:5005${autoResult.reportPath}`, '_blank');
                                                                            } else if (autoResult?.screenshotPath) {
                                                                                // Fallback for older results without reportPath
                                                                                window.open(`http://localhost:5005${autoResult.screenshotPath}`, '_blank');
                                                                            } else {
                                                                                setActiveTab('automation');
                                                                            }
                                                                        } else {
                                                                            setActiveTab('automation');
                                                                        }
                                                                    }}
                                                                >
                                                                    <Play className={`h-4 w-4 ${status === 'FAIL' ? 'text-rose-500' : 'text-blue-500'}`} />
                                                                </Button>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    title="Configure Automation"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        setActiveTab('automation');
                                                                    }}
                                                                >
                                                                    <Edit className="h-4 w-4 text-slate-400" />
                                                                </Button>
                                                            </>
                                                        ) : (
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                title="Manual Run"
                                                                onClick={() => navigate(`/test-runner/${tc.id}`)}
                                                            >
                                                                <Play className="h-4 w-4 text-green-500" />
                                                            </Button>
                                                        )}
                                                        <Button variant="ghost" size="icon" title="Remove">
                                                            <Trash2 className="h-4 w-4 text-red-500" />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-8 animate-in fade-in duration-500">
                    <AutomationForm onTestSuccess={fetchAutomationData} onNavigateToResults={() => setActiveTab('cases')} />
                    <AutomationResultsTable />
                </div>
            )}
        </div>
    );
};

export default TestSuiteDetails;
