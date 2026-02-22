import React, { useState } from 'react';
import { Globe, User, Lock, CheckCircle2, Send, Loader2, AlertCircle, Play } from 'lucide-react';
import { runAutomation } from '../../services/automationService';
import { Button } from '../ui/Button';

const AutomationForm = ({ onTestSuccess, onNavigateToResults }) => {
    const [formData, setFormData] = useState({
        testName: '',
        url: '',
        username: '',
        password: '',
        successCondition: '',
        environment: 'Staging'
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [lastResult, setLastResult] = useState(null);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        setLastResult(null);

        try {
            const result = await runAutomation(formData);
            setLastResult(result);
            if (onTestSuccess) onTestSuccess();
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to run automation test. Please check if the URL is accessible.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white dark:bg-slate-800 rounded-[2rem] p-8 border border-slate-100 dark:border-slate-700 shadow-sm h-fit">
                <div className="mb-6">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">Create Automation Test</h2>
                    <p className="text-slate-500 text-sm mt-1">Configure your login automation scenario</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="space-y-1.5">
                        <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Test Name</label>
                        <input
                            required
                            name="testName"
                            placeholder="e.g. Production Login Smoke Test"
                            className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border-none ring-1 ring-slate-200 dark:ring-slate-700 focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
                            value={formData.testName}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Website URL</label>
                        <div className="relative group">
                            <Globe className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                            <input
                                required
                                name="url"
                                type="url"
                                placeholder="https://example.com/login"
                                className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border-none ring-1 ring-slate-200 dark:ring-slate-700 focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
                                value={formData.url}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Username</label>
                            <div className="relative group">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                                <input
                                    required
                                    name="username"
                                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border-none ring-1 ring-slate-200 dark:ring-slate-700 focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
                                    value={formData.username}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Password</label>
                            <div className="relative group">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                                <input
                                    required
                                    name="password"
                                    type="password"
                                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border-none ring-1 ring-slate-200 dark:ring-slate-700 focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
                                    value={formData.password}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Success Criteria (URL contains)</label>
                        <div className="relative group">
                            <CheckCircle2 className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                            <input
                                required
                                name="successCondition"
                                placeholder="/dashboard"
                                className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border-none ring-1 ring-slate-200 dark:ring-slate-700 focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
                                value={formData.successCondition}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <Button
                        type="submit"
                        disabled={isLoading}
                        className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold"
                    >
                        {isLoading ? (
                            <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Running Playwright...
                            </>
                        ) : (
                            <>
                                <Send className="h-4 w-4 mr-2" />
                                Launch Test
                            </>
                        )}
                    </Button>
                </form>
            </div>

            {/* Result Preview Side */}
            <div className="space-y-6">
                {isLoading && (
                    <div className="bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 rounded-[2rem] p-8 flex flex-col items-center justify-center text-center animate-pulse min-h-[400px]">
                        <div className="p-4 bg-blue-100 dark:bg-blue-500/20 rounded-full mb-4">
                            <Loader2 className="h-10 w-10 text-blue-500 animate-spin" />
                        </div>
                        <h3 className="text-lg font-bold text-blue-900 dark:text-blue-300">Test Execution in Progress</h3>
                        <p className="text-blue-700/60 dark:text-blue-400/60 text-sm mt-2 max-w-xs">
                            Playwright is launching a headless browser and simulating the login flow...
                        </p>
                    </div>
                )}

                {!isLoading && lastResult && (
                    <div className={`bg-white dark:bg-slate-800 border-t-4 rounded-[2rem] p-8 shadow-sm h-full ${lastResult.status === 'PASS' ? 'border-emerald-500' : 'border-rose-500'
                        }`}>
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Execution Result</h3>
                            <span className={`px-4 py-1.5 rounded-full text-xs font-black tracking-widest ${lastResult.status === 'PASS'
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                                : 'bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400'
                                }`}>
                                {lastResult.status}
                            </span>
                        </div>

                        <div className="space-y-4">
                            <div className="flex justify-between text-sm py-2 border-b border-slate-50 dark:border-slate-700/50">
                                <span className="text-slate-500">Execution Time</span>
                                <span className="font-bold text-slate-900 dark:text-white">{lastResult.executionTime}ms</span>
                            </div>
                            {lastResult.errorMessage && (
                                <div className="p-4 bg-rose-50 dark:bg-rose-500/10 rounded-xl">
                                    <p className="text-xs font-bold text-rose-500 uppercase tracking-widest mb-1.5">Error Detail</p>
                                    <p className="text-xs text-rose-700 dark:text-rose-400 font-mono leading-relaxed">
                                        {lastResult.errorMessage}
                                    </p>
                                </div>
                            )}

                            {lastResult.screenshotPath && (
                                <div>
                                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Failure Screenshot</p>
                                    <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 group cursor-pointer" onClick={() => window.open(`http://localhost:5005${lastResult.screenshotPath}`, '_blank')}>
                                        <img
                                            src={`http://localhost:5005${lastResult.screenshotPath}`}
                                            alt="Failure Screenshot"
                                            className="w-full h-auto grayscale group-hover:grayscale-0 transition-all duration-500"
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                        <Button
                            variant="outline"
                            className="w-full mt-6 rounded-xl border-slate-200 dark:border-slate-700"
                            onClick={onNavigateToResults}
                        >
                            View All Results
                        </Button>
                    </div>
                )}

                {error && (
                    <div className="bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 rounded-[2rem] p-8 flex flex-col items-center justify-center text-center min-h-[400px]">
                        <div className="p-4 bg-rose-100 dark:bg-rose-500/20 rounded-full mb-4">
                            <AlertCircle className="h-10 w-10 text-rose-500" />
                        </div>
                        <h3 className="text-lg font-bold text-rose-900 dark:text-rose-300">Execution Blocked</h3>
                        <p className="text-rose-700/60 dark:text-rose-400/60 text-sm mt-2 max-w-xs">
                            {error}
                        </p>
                    </div>
                )}

                {!isLoading && !lastResult && !error && (
                    <div className="bg-slate-50 dark:bg-slate-900 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[2rem] p-8 flex flex-col items-center justify-center text-center min-h-[400px]">
                        <div className="p-4 bg-slate-200 dark:bg-slate-800 rounded-full mb-4">
                            <Play className="h-10 w-10 text-slate-400 dark:text-slate-600" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-400">Ready to Launch</h3>
                        <p className="text-slate-500 text-sm mt-2 max-w-xs">
                            Fill in the test configuration and click on Launch Test to start the automation process.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AutomationForm;
