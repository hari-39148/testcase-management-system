import React from 'react';

const OutputConsole = ({ output, error, executionTime, isLoading }) => {
    return (
        <div className="mt-4 bg-gray-900 rounded-lg border border-gray-700 p-4 h-64 overflow-y-auto font-mono text-sm">
            <div className="flex justify-between items-center mb-2 border-b border-gray-700 pb-2">
                <span className="text-gray-400 font-bold">Output Console</span>
                {executionTime && (
                    <span className="text-xs text-green-400">
                        Execution Time: {executionTime}
                    </span>
                )}
            </div>

            {isLoading ? (
                <div className="flex justify-center items-center h-full">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neon-blue"></div>
                </div>
            ) : (
                <>
                    {output && (
                        <pre className="text-gray-300 whitespace-pre-wrap">{output}</pre>
                    )}
                    {error && (
                        <pre className="text-red-400 whitespace-pre-wrap mt-2">{error}</pre>
                    )}
                    {!output && !error && (
                        <span className="text-gray-600 italic">Run code to see output...</span>
                    )}
                </>
            )}
        </div>
    );
};

export default OutputConsole;
