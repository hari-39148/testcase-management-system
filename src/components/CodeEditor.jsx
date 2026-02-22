import React from 'react';
import Editor from '@monaco-editor/react';

const CodeEditor = ({ code, setCode, language, theme = "vs-dark" }) => {
    const handleEditorChange = (value) => {
        setCode(value);
    };

    return (
        <div className="h-[400px] border border-gray-700 rounded-lg overflow-hidden">
            <Editor
                height="100%"
                language={language === 'cpp' ? 'cpp' : language}
                value={code}
                theme={theme}
                onChange={handleEditorChange}
                options={{
                    minimap: { enabled: false },
                    fontSize: 14,
                    scrollBeyondLastLine: false,
                    cursorBlinking: "smooth",
                    automaticLayout: true,
                }}
            />
        </div>
    );
};

export default CodeEditor;
