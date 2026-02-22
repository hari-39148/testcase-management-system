import React from 'react';

const TestResultTable = ({ results }) => {
    if (!results || results.length === 0) {
        return <div className="text-gray-400 italic mt-4">No results available. Run the tests to see results.</div>;
    }

    const passedCount = results.filter(r => r.status === 'Passed').length;
    const failedCount = results.length - passedCount;
    const passPercentage = ((passedCount / results.length) * 100).toFixed(1);

    return (
        <div className="mt-6">
            <div className="flex justify-between items-end mb-4">
                <h3 className="text-xl font-bold text-white">Test Results</h3>
                <div className="text-sm">
                    <span className="text-green-400 font-bold">{passedCount} Passed</span>
                    <span className="text-gray-400 mx-2">|</span>
                    <span className="text-red-400 font-bold">{failedCount} Failed</span>
                    <span className="text-gray-400 mx-2">|</span>
                    <span className="text-blue-400 font-bold">{passPercentage}% Success</span>
                </div>
            </div>

            <div className="overflow-x-auto bg-gray-800 rounded-lg border border-gray-700">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-gray-900 border-b border-gray-700 text-gray-300">
                            <th className="p-3">Test Case</th>
                            <th className="p-3">Status</th>
                            <th className="p-3">Expected</th>
                            <th className="p-3">Actual</th>
                            <th className="p-3">Time</th>
                        </tr>
                    </thead>
                    <tbody>
                        {results.map((result, index) => (
                            <tr key={index} className="border-b border-gray-700 hover:bg-gray-750 transition">
                                <td className="p-3 font-medium text-white">{result.name}</td>
                                <td className="p-3">
                                    <span className={`px-2 py-1 rounded text-xs font-bold ${result.status === 'Passed' ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'
                                        }`}>
                                        {result.status}
                                    </span>
                                </td>
                                <td className="p-3 font-mono text-xs text-gray-300 whitespace-pre-wrap max-w-xs">{result.expected}</td>
                                <td className="p-3 font-mono text-xs text-gray-300 whitespace-pre-wrap max-w-xs">{result.actual}</td>
                                <td className="p-3 text-gray-400 text-sm">{result.time}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default TestResultTable;
