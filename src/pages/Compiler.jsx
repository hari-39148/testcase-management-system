import React, { useState } from 'react';
import axios from 'axios';
import Sidebar from '../components/layout/Sidebar';
import CodeEditor from '../components/CodeEditor';
import LanguageSelector from '../components/LanguageSelector';
import OutputConsole from '../components/OutputConsole';

const Compiler = () => {
    // ... existing state ...
    const [language, setLanguage] = useState('java');
    const [theme, setTheme] = useState('vs-dark');
    const [code, setCode] = useState(getDefaultCode('java'));
    const [input, setInput] = useState('');
    const [output, setOutput] = useState('');
    const [error, setError] = useState('');
    const [executionTime, setExecutionTime] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleLanguageChange = (newLang) => {
        setLanguage(newLang);
        setCode(getDefaultCode(newLang));
    };

    const runCode = async () => {
        setIsLoading(true);
        setOutput('');
        setError('');
        setExecutionTime('');

        const languageMap = {
            java: { language: 'java', version: '15.0.2' },
            python: { language: 'python', version: '3.10.0' },
            cpp: { language: 'cpp', version: '10.2.0' },
        };

        const selectedLang = languageMap[language] || { language, version: '*' };

        try {
            const response = await axios.post('https://emkc.org/api/v2/piston/execute', {
                language: selectedLang.language,
                version: selectedLang.version,
                files: [
                    {
                        content: code
                    }
                ],
                stdin: input
            });

            const { run } = response.data;
            setOutput(run.output);
            if (run.code !== 0) {
                setError(run.stderr);
            }
            // Piston API executes remotely, so local execution time isn't as relevant or available in the same format
            setExecutionTime('Remote Execution');
        } catch (err) {
            setError(err.message || 'Error connecting to execution engine');
        } finally {
            setIsLoading(false);
        }
    };

    const clearConsole = () => {
        setOutput('');
        setError('');
        setExecutionTime('');
    };

    const handleSave = () => {
        const extensions = {
            java: 'java',
            python: 'py',
            cpp: 'cpp'
        };
        const blob = new Blob([code], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = `code.${extensions[language]}`;
        link.href = url;
        link.click();
    };

    const handleOpen = (event) => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                setCode(e.target.result);
            };
            reader.readAsText(file);
        }
    };

    return (
        <div className="flex min-h-screen bg-black text-white">
            <Sidebar />
            <main className="flex-1 ml-64 p-8 pt-28 overflow-y-auto">
                <header className="mb-8">
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                        Online Code Compiler
                    </h1>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-4">
                        <div className="flex justify-between items-center">
                            <div className="flex items-center space-x-4">
                                <LanguageSelector language={language} setLanguage={handleLanguageChange} disabled={isLoading} />
                                <div className="flex items-center space-x-2 mb-4">
                                    <label htmlFor="theme-select" className="text-gray-300 font-medium">Theme:</label>
                                    <select
                                        id="theme-select"
                                        value={theme}
                                        onChange={(e) => setTheme(e.target.value)}
                                        className="bg-gray-800 text-white border border-gray-600 rounded px-3 py-2 focus:outline-none focus:border-neon-blue transition-colors"
                                    >
                                        <option value="vs-dark">Dark</option>
                                        <option value="light">Light</option>
                                        <option value="hc-black">High Contrast</option>
                                    </select>
                                </div>
                            </div>
                            <div className="space-x-2 flex items-center">
                                <label className="cursor-pointer px-4 py-2 rounded bg-blue-600 hover:bg-blue-500 text-white transition-colors">
                                    Open
                                    <input
                                        type="file"
                                        accept=".java,.py,.cpp,.txt"
                                        onChange={handleOpen}
                                        className="hidden"
                                    />
                                </label>
                                <button
                                    onClick={handleSave}
                                    className="px-4 py-2 rounded bg-purple-600 hover:bg-purple-500 text-white transition-colors"
                                >
                                    Save
                                </button>
                                <button
                                    onClick={runCode}
                                    disabled={isLoading}
                                    className={`px-4 py-2 rounded font-bold transition-all ${isLoading
                                        ? 'bg-gray-600 cursor-not-allowed'
                                        : 'bg-green-600 hover:bg-green-500 text-white shadow-lg hover:shadow-green-500/50'
                                        }`}
                                >
                                    {isLoading ? 'Running...' : 'Run Code'}
                                </button>
                                <button
                                    onClick={clearConsole}
                                    className="px-4 py-2 rounded bg-gray-700 hover:bg-gray-600 text-white transition-colors"
                                >
                                    Clear
                                </button>
                            </div>
                        </div>

                        <CodeEditor code={code} setCode={setCode} language={language} theme={theme} />

                        <div className="mt-4">
                            <label className="block text-gray-300 mb-2 font-medium">Standard Input (stdin)</label>
                            <textarea
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                className="w-full h-24 bg-gray-800 text-white border border-gray-600 rounded p-2 focus:outline-none focus:border-neon-blue font-mono text-sm resize-none"
                                placeholder="Enter input values here..."
                            />
                        </div>
                    </div>

                    <div className="lg:col-span-1">
                        <OutputConsole
                            output={output}
                            error={error}
                            executionTime={executionTime}
                            isLoading={isLoading}
                        />
                        <div className="mt-6 p-4 bg-gray-900 rounded-lg border border-gray-800">
                            <h3 className="text-lg font-semibold text-gray-300 mb-2">Instructions</h3>
                            <ul className="list-disc list-inside text-gray-400 text-sm space-y-1">
                                <li>Select your preferred programming language.</li>
                                <li>Write your code in the editor.</li>
                                <li>Provide standard input if required.</li>
                                <li>Click "Run Code" to execute.</li>
                                <li>View output and execution time in the console.</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

function getDefaultCode(lang) {
    if (lang === 'java') {
        return `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello from Java!");
    }
}`;
    } else if (lang === 'python') {
        return `print("Hello from Python!")`;
    } else if (lang === 'cpp') {
        return `#include <iostream>
using namespace std;

int main() {
    cout << "Hello from C++!" << endl;
    return 0;
}`;
    }
    return '';
}

export default Compiler;
