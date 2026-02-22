import React from 'react';

const LanguageSelector = ({ language, setLanguage, disabled }) => {
    const languages = [
        { value: 'java', label: 'Java' },
        { value: 'python', label: 'Python' },
        { value: 'cpp', label: 'C++' },
    ];

    return (
        <div className="flex items-center space-x-4 mb-4">
            <label htmlFor="language-select" className="text-gray-300 font-medium">
                Language:
            </label>
            <select
                id="language-select"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                disabled={disabled}
                className="bg-gray-800 text-white border border-gray-600 rounded px-3 py-2 focus:outline-none focus:border-neon-blue transition-colors disabled:opacity-50"
            >
                {languages.map((lang) => (
                    <option key={lang.value} value={lang.value}>
                        {lang.label}
                    </option>
                ))}
            </select>
        </div>
    );
};

export default LanguageSelector;
