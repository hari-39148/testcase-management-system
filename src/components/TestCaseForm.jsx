import React, { useState, useEffect } from 'react';

const TestCaseForm = ({ onSave, onCancel, initialData }) => {
    const [name, setName] = useState('');
    const [input, setInput] = useState('');
    const [expectedOutput, setExpectedOutput] = useState('');

    useEffect(() => {
        if (initialData) {
            setName(initialData.name);
            setInput(initialData.input);
            setExpectedOutput(initialData.expectedOutput);
        }
    }, [initialData]);

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({
            id: initialData ? initialData.id : Date.now(),
            name,
            input,
            expectedOutput
        });
        // Reset form
        setName('');
        setInput('');
        setExpectedOutput('');
    };

    return (
        <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 shadow-xl mb-6">
            <h3 className="text-xl font-bold text-white mb-4">
                {initialData ? 'Edit Test Case' : 'Add New Test Case'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-gray-300 mb-1">Test Case Name</label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-gray-700 text-white rounded p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                        required
                    />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-gray-300 mb-1">Input (Stdin)</label>
                        <textarea
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            className="w-full h-32 bg-gray-700 text-white rounded p-2 font-mono text-sm resize-none focus:ring-2 focus:ring-blue-500 outline-none"
                            placeholder="Input data..."
                        />
                    </div>
                    <div>
                        <label className="block text-gray-300 mb-1">Expected Output</label>
                        <textarea
                            value={expectedOutput}
                            onChange={(e) => setExpectedOutput(e.target.value)}
                            className="w-full h-32 bg-gray-700 text-white rounded p-2 font-mono text-sm resize-none focus:ring-2 focus:ring-blue-500 outline-none"
                            placeholder="Expected output..."
                            required
                        />
                    </div>
                </div>
                <div className="flex justify-end gap-3 mt-4">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="px-4 py-2 rounded bg-gray-600 hover:bg-gray-500 text-white transition"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="px-4 py-2 rounded bg-blue-600 hover:bg-blue-500 text-white transition font-semibold"
                    >
                        Save Test Case
                    </button>
                </div>
            </form>
        </div>
    );
};

export default TestCaseForm;
