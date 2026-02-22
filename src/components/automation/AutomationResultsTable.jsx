import React, { useState, useEffect } from 'react';
import { Search, Filter, Calendar, ExternalLink, Image as ImageIcon, CheckCircle, XCircle, Clock, FileText } from 'lucide-react';
import { getAutomationResults } from '../../services/automationService';

const AutomationResultsTable = () => {
    const [results, setResults] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchResults = async () => {
            try {
                const data = await getAutomationResults();
                setResults(data);
            } catch (err) {
                console.error('Failed to fetch results:', err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchResults();
    }, []);

    const filteredResults = results.filter(res =>
        res.testName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        res.url.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-slate-800 rounded-[2rem] border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden">
            <div className="p-6 md:p-8 border-b border-slate-50 dark:border-slate-700/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">Execution History</h2>
                    <p className="text-slate-500 text-sm mt-1">Detailed history of all automation runs</p>
                </div>

                <div className="relative w-full md:w-80">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search by test name or URL..."
                        className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border-none ring-1 ring-slate-200 dark:ring-slate-700 focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-slate-50/50 dark:bg-slate-800/50">
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Test Name</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Status</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">URL</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Duration</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Executed At</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 dark:divide-slate-700/50">
                        {filteredResults.length > 0 ? (
                            filteredResults.map((result) => (
                                <tr key={result.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col">
                                            <span className="font-bold text-slate-900 dark:text-white">{result.testName}</span>
                                            <span className="text-xs text-slate-500 mt-0.5">By {result.executedBy}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase ${result.status === 'PASS'
                                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                                            : 'bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400'
                                            }`}>
                                            {result.status === 'PASS' ? <CheckCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                                            {result.status}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2 group cursor-pointer" onClick={() => window.open(result.url, '_blank')}>
                                            <span className="text-xs text-slate-500 truncate max-w-[150px] group-hover:text-blue-500 transition-colors">{result.url}</span>
                                            <ExternalLink className="h-3 w-3 text-slate-300 group-hover:text-blue-400 transition-colors" />
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                                            <Clock className="h-3.5 w-3.5" />
                                            {(result.executionTime / 1000).toFixed(2)}s
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                                            <Calendar className="h-3.5 w-3.5" />
                                            {new Date(result.executedAt).toLocaleString()}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            {result.screenshotPath && (
                                                <button
                                                    onClick={() => window.open(`http://localhost:5005${result.screenshotPath}`, '_blank')}
                                                    className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors group"
                                                    title="View Screenshot"
                                                >
                                                    <ImageIcon className="h-4 w-4 text-slate-400 group-hover:text-blue-500 transition-colors" />
                                                </button>
                                            )}
                                            {result.reportPath && (
                                                <button
                                                    onClick={() => window.open(`http://localhost:5005${result.reportPath}`, '_blank')}
                                                    className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors group"
                                                    title="View Failure Report"
                                                >
                                                    <FileText className="h-4 w-4 text-slate-400 group-hover:text-rose-500 transition-colors" />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="6" className="px-6 py-12 text-center text-slate-500 text-sm">
                                    No automation results found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AutomationResultsTable;
