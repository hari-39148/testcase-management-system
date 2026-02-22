import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import CodeEditor from '../components/CodeEditor';
import TestCaseForm from '../components/TestCaseForm';
import TestResultTable from '../components/TestResultTable';
import { getProjectById, updateProject } from '../services/storage';

const TestProject = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [project, setProject] = useState(null);
    const [code, setCode] = useState('');
    const [testCases, setTestCases] = useState([]);
    const [results, setResults] = useState([]);

    // UI State
    const [isEditing, setIsEditing] = useState(false);
    const [currentTestCase, setCurrentTestCase] = useState(null);
    const [isRunning, setIsRunning] = useState(false);

    useEffect(() => {
        const proj = getProjectById(id);
        if (proj) {
            setProject(proj);
            setCode(proj.code || '');
            // Ensure loaded test cases are treated as saved (if legacy) or respect existing state
            const loadedTestCases = (proj.testCases || []).map(tc => ({
                ...tc,
                isSaved: tc.isSaved !== undefined ? tc.isSaved : true
            }));
            setTestCases(loadedTestCases);
        } else {
            // Project not found
            navigate('/test-dashboard');
        }
    }, [id, navigate]);

    const handleBack = () => {
        navigate('/test-dashboard');
    };

    const saveToStorage = (updatedProject) => {
        const projectToSave = {
            ...updatedProject,
            testCases: updatedProject.testCases // Save ALL test cases, including drafts
        };
        updateProject(projectToSave);
    };

    const handleCodeChange = (newCode) => {
        setCode(newCode);
        if (project) {
            const updated = { ...project, code: newCode, testCases: testCases }; // Ensure testCases matches current state
            setProject(updated);
            saveToStorage(updated);
        }
    };

    const handleAddTestCase = () => {
        setCurrentTestCase(null);
        setIsEditing(true);
    };

    const handleEditTestCase = (tc) => {
        setCurrentTestCase(tc);
        setIsEditing(true);
    };

    const handleDeleteTestCase = (tcId) => {
        const updatedTestCases = testCases.filter(t => t.id !== tcId);
        setTestCases(updatedTestCases);
        updateProjectTestCases(updatedTestCases);
    };

    const handleSaveTestCase = (testCase) => {
        let updatedTestCases;
        if (currentTestCase) {
            // Edit existing
            updatedTestCases = testCases.map(t => t.id === testCase.id ? testCase : t);
        } else {
            // Add new
            updatedTestCases = [...testCases, { ...testCase, isSaved: false }];
        }
        setTestCases(updatedTestCases);
        updateProjectTestCases(updatedTestCases);
        setIsEditing(false);
        setCurrentTestCase(null);
    };

    const updateProjectTestCases = (newTestCases) => {
        if (project) {
            const updated = { ...project, testCases: newTestCases };
            setProject(updated);
            saveToStorage(updated);
        }
    };

    const handlePersistTestCase = (tcId) => {
        const updatedTestCases = testCases.map(t => t.id === tcId ? { ...t, isSaved: !t.isSaved } : t);
        setTestCases(updatedTestCases);

        // Update project state and persist valid (saved) test cases to storage
        if (project) {
            const updated = { ...project, testCases: updatedTestCases };
            setProject(updated); // Update UI state with drafts
            saveToStorage(updated); // Persist only saved test cases
        }
    };

    const runTests = () => {
        setIsRunning(true);
        setResults([]);

        // Mock execution delay
        setTimeout(() => {
            const newResults = testCases.map(tc => {
                // Mock logic: if code contains "fail" or something specific, we fail specific tests
                // For now, random pass/fail or just all pass for "Hello World"
                const isPass = Math.random() > 0.2;
                return {
                    name: tc.name,
                    status: isPass ? 'Passed' : 'Failed',
                    expected: tc.expectedOutput,
                    actual: isPass ? tc.expectedOutput : 'Error: Unexpected output',
                    time: (Math.random() * 100).toFixed(0) + 'ms'
                };
            });
            setResults(newResults);
            setIsRunning(false);
        }, 1500);
    };

    if (!project) return <div className="p-10 text-white">Loading...</div>;

    return (
        <div className="flex h-screen pt-20 bg-black text-white overflow-hidden">
            {/* Sidebar is likely absolute or fixed if used here, or we can just use the layout. 
                The previous one had Navbar AND Sidebar. 
                Sidebar handles navigation, Navbar handles top bar? 
                Let's stick to the structure found in the incomplete file. */}
            {/* <Navbar />  -- Navbar might not be needed if Sidebar covers it or if layout is different. 
                The incomplete file had <Navbar /> line 8. */}

            {/* We might need a layout wrapper usually, but here we just render them. */}
            <div className="flex-1 flex overflow-hidden">
                {/* Sidebar usually takes left space. 
                     The original had <Sidebar /> then <main className="flex-1 ..."> 
                     But Sidebar in this project seems to be a drawer or side panel.
                     Let's check Sidebar.css later if needed. For now assuming standard. */}
                <Sidebar />

                <main className="flex-1 p-6 overflow-y-auto bg-gray-900 ml-64"> {/* ml-64 to offset sidebar if it's fixed */}
                    <header className="flex justify-between items-center mb-6">
                        <div>
                            <button onClick={handleBack} className="text-gray-400 hover:text-white mb-2 text-sm flex items-center gap-1">
                                <span>←</span> Back to Dashboard
                            </button>
                            <h1 className="text-3xl font-bold bg-gradient-to-r from-green-400 to-blue-500 bg-clip-text text-transparent">
                                {project.name}
                            </h1>
                            <div className="flex items-center gap-2 mt-1">
                                <span className="text-xs font-mono text-gray-500 uppercase tracking-widest border border-gray-700 px-2 rounded-full">{project.language}</span>
                                <span className="text-xs font-mono text-green-400 border border-green-900 bg-green-900/20 px-2 rounded-full flex items-center gap-1">
                                    Saved: {testCases.filter(tc => tc.isSaved).length} / {testCases.length}
                                </span>
                                {project.password && <span className="text-xs text-yellow-500 border border-yellow-500/30 bg-yellow-500/10 px-2 rounded-full flex items-center gap-1">🔒 Protected</span>}
                            </div>
                        </div>
                        <div className="flex gap-4">
                            <button
                                onClick={() => handleCodeChange('')}
                                className="px-4 py-2 border border-gray-600 rounded text-gray-300 hover:bg-gray-800 transition"
                            >
                                Reset Code
                            </button>
                            <button
                                onClick={runTests}
                                disabled={isRunning}
                                className={`px-6 py-2 rounded font-bold shadow-lg transition-all flex items-center gap-2 ${isRunning ? 'bg-gray-600 cursor-not-allowed' : 'bg-green-600 hover:bg-green-500 hover:shadow-green-500/50'
                                    }`}
                            >
                                {isRunning ? (
                                    <>
                                        <span className="animate-spin">↻</span> Running...
                                    </>
                                ) : (
                                    <>▶ Run All Tests</>
                                )}
                            </button>
                        </div>
                    </header>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-140px)]">
                        {/* Left: Code Editor */}
                        <div className="flex flex-col h-full">
                            <h2 className="text-xl font-semibold mb-3 text-gray-300 flex items-center gap-2">
                                <span>&lt;/&gt;</span> Source Code
                            </h2>
                            <div className="flex-1 border border-gray-700 rounded-lg overflow-hidden bg-[#1e1e1e] shadow-xl">
                                <CodeEditor
                                    code={code}
                                    setCode={handleCodeChange}
                                    language={project.language}
                                    theme="vs-dark"
                                />
                            </div>
                        </div>

                        {/* Right: Test Management */}
                        <div className="flex flex-col h-full overflow-hidden">
                            <div className="flex justify-between items-center mb-3">
                                <h2 className="text-xl font-semibold text-gray-300">Test Cases ({testCases.length})</h2>
                                <button
                                    onClick={handleAddTestCase}
                                    className="px-3 py-1 bg-blue-600/20 text-blue-400 border border-blue-500/30 text-sm rounded hover:bg-blue-600 hover:text-white transition flex items-center gap-1"
                                >
                                    + Add New
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                                {/* Edit Form */}
                                {isEditing && (
                                    <div className="animate-in fade-in slide-in-from-right duration-200">
                                        <TestCaseForm
                                            onSave={handleSaveTestCase}
                                            onCancel={() => setIsEditing(false)}
                                            initialData={currentTestCase}
                                        />
                                    </div>
                                )}

                                {/* Test List */}
                                {!isEditing && (
                                    <div className="space-y-3 mb-6">
                                        {testCases.length === 0 && (
                                            <div className="text-gray-500 text-center py-8 border border-dashed border-gray-800 rounded-lg">
                                                No test cases yet. Add one to start testing your code.
                                            </div>
                                        )}
                                        {testCases.map(tc => (
                                            <div key={tc.id} className="bg-gray-800/50 p-4 rounded border border-gray-700 hover:border-gray-500 transition group relative">
                                                <div className="flex justify-between items-start">
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <h3 className="font-bold text-white">{tc.name}</h3>
                                                            {!tc.isSaved && (
                                                                <span className="text-xs bg-yellow-600 text-white px-1.5 rounded-sm">DRAFT</span>
                                                            )}
                                                            {tc.isSaved && (
                                                                <span className="text-xs bg-green-900 text-green-300 px-1.5 rounded-sm border border-green-700">SAVED</span>
                                                            )}
                                                        </div>
                                                        <div className="text-xs text-gray-400 mt-2 font-mono bg-black/30 p-2 rounded">
                                                            <div className="flex gap-2">
                                                                <span className="text-gray-500">In:</span>
                                                                <span className="text-gray-300 truncate max-w-[150px]">{tc.input}</span>
                                                            </div>
                                                            <div className="flex gap-2 mt-1">
                                                                <span className="text-gray-500">Out:</span>
                                                                <span className="text-gray-300 truncate max-w-[150px]">{tc.expectedOutput}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button
                                                            onClick={() => handlePersistTestCase(tc.id)}
                                                            className={`text-sm p-1.5 rounded transition ${tc.isSaved ? 'text-green-400 hover:text-green-300 bg-green-900/20' : 'text-gray-400 hover:text-white bg-gray-700/50 hover:bg-gray-600'}`}
                                                            title={tc.isSaved ? "Click to Unsave (Revert to Draft)" : "Click to Save"}
                                                        >
                                                            {tc.isSaved ? '✓' : '💾'}
                                                        </button>
                                                        <button
                                                            onClick={() => handleEditTestCase(tc)}
                                                            className="text-blue-400 hover:text-blue-300 text-sm bg-blue-900/20 p-1.5 rounded hover:bg-blue-900/40"
                                                            title="Edit"
                                                        >
                                                            ✎
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteTestCase(tc.id)}
                                                            className="text-red-400 hover:text-red-300 text-sm bg-red-900/20 p-1.5 rounded hover:bg-red-900/40"
                                                            title="Delete"
                                                        >
                                                            🗑
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Results */}
                                {results.length > 0 && <TestResultTable results={results} />}
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default TestProject;
