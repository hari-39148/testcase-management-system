import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import { getProjects, saveProject } from '../services/storage';

const TestDashboard = () => {
    const navigate = useNavigate();
    const [projects, setProjects] = useState([]);
    const [showModal, setShowModal] = useState(false);

    // Form State
    const [newProject, setNewProject] = useState({
        name: '',
        description: '',
        language: 'java',
        password: ''
    });

    useEffect(() => {
        setProjects(getProjects() || []);
    }, []);

    const totalTestCases = projects.reduce((acc, curr) => acc + (curr.testCases ? curr.testCases.length : 0), 0);
    // Treat undefined isSaved as true for legacy data compatibility
    const totalSavedTestCases = projects.reduce((acc, curr) => acc + (curr.testCases ? curr.testCases.filter(tc => tc.isSaved !== false).length : 0), 0);

    const handleCreateProject = () => {
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setNewProject({ name: '', description: '', language: 'java', password: '' });
    };

    const handleSaveProject = (e) => {
        e.preventDefault();
        const project = {
            id: Date.now(),
            name: newProject.name,
            description: newProject.description,
            language: newProject.language,
            password: newProject.password, // Ideally hashed, but storing plain for demo
            testCases: [],
            code: getDefaultCode(newProject.language)
        };

        const updatedList = saveProject(project);
        setProjects(updatedList);
        handleCloseModal();
    };

    const handleOpenProject = (id) => {
        navigate(`/test-project/${id}`);
    };

    const handleLogout = () => {
        navigate('/test-login');
    };

    return (
        <div className="dashboard-container">
            <Sidebar />

            <main className="dashboard-main relative">
                <header className="dashboard-header animate-float">
                    <div className="header-title">
                        <h1>Test Designer</h1>
                        <p>Manage Your Test Suites</p>
                    </div>
                    <div className="flex gap-4">
                        <button onClick={handleCreateProject} className="cta-button">
                            + NEW PROJECT
                        </button>
                        <button onClick={handleLogout} className="px-6 py-2 rounded border border-red-500 text-red-500 hover:bg-red-500 hover:text-white transition-colors">
                            LOGOUT
                        </button>
                    </div>
                </header>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 px-8">
                    <div className="stat-card">
                        <div className="stat-icon">
                            <svg viewBox="0 0 20 20" fill="#00f3ff" width="24" height="24"><path d="M2 10a8 8 0 018-8v8h8a8 8 0 11-16 0z" /><path d="M12 2.252A8.014 8.014 0 0117.748 8H12V2.252z" /></svg>
                        </div>
                        <h3 className="stat-label">TOTAL PROJECTS</h3>
                        <p className="stat-value text-neon-blue">{projects.length}</p>
                        <p className="stat-sub">Active Suites</p>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon">
                            <svg viewBox="0 0 20 20" fill="#bc13fe" width="24" height="24"><path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" /><path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" /></svg>
                        </div>
                        <h3 className="stat-label">TOTAL TEST CASES</h3>
                        <p className="stat-value text-neon-purple">{totalTestCases}</p>
                        <p className="stat-sub">Across all projects</p>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon">
                            <svg viewBox="0 0 20 20" fill="#4ade80" width="24" height="24"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                        </div>
                        <h3 className="stat-label">SAVED TEST CASES</h3>
                        <p className="stat-value text-green-400">{totalSavedTestCases}</p>
                        <p className="stat-sub">Ready for execution</p>
                    </div>
                </div>

                {/* Projects List */}
                <section className="experiments-section">
                    <div className="section-header">
                        <h2 className="section-title">MY PROJECTS</h2>
                    </div>

                    <div className="projects-grid">
                        {projects.map((project) => (
                            <div key={project.id} className="project-card cursor-pointer" onClick={() => handleOpenProject(project.id)}>
                                <div className="card-image" style={{ height: '120px' }}>
                                    <div className="card-overlay" />
                                    <div className="project-tag">
                                        {project.language}
                                    </div>
                                    {project.password && (
                                        <div className="absolute top-2 right-2 text-yellow-500" title="Password Protected">
                                            🔒
                                        </div>
                                    )}
                                </div>

                                <div className="card-content">
                                    <h3 className="project-title truncate">
                                        {project.name}
                                    </h3>
                                    <p className="project-desc truncate">
                                        {project.description}
                                    </p>
                                    <p className="text-gray-400 text-xs mt-2 flex items-center gap-1">
                                        <span className="text-green-400 font-bold">
                                            {project.testCases ? project.testCases.filter(tc => tc.isSaved !== false).length : 0}
                                        </span>
                                        <span>/</span>
                                        <span>
                                            {project.testCases ? project.testCases.length : 0}
                                        </span>
                                        <span>Saved</span>
                                    </p>

                                    <div className="card-footer mt-4">
                                        <button className="load-btn">
                                            OPEN PROJECT <span className="arrow">→</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Create Project Modal */}
                {showModal && (
                    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
                        <div className="bg-gray-900 border border-gray-700 p-8 rounded-xl shadow-2xl w-full max-w-md relative animate-in fade-in zoom-in duration-200">
                            <button
                                onClick={handleCloseModal}
                                className="absolute top-4 right-4 text-gray-400 hover:text-white"
                            >
                                ✕
                            </button>
                            <h2 className="text-2xl font-bold mb-6 text-white">Create New Project</h2>
                            <form onSubmit={handleSaveProject} className="space-y-4">
                                <div>
                                    <label className="block text-sm text-gray-400 mb-1">Project Name</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={newProject.name}
                                        onChange={e => setNewProject({ ...newProject, name: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-400 mb-1">Description</label>
                                    <input
                                        type="text"
                                        className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={newProject.description}
                                        onChange={e => setNewProject({ ...newProject, description: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-400 mb-1">Language</label>
                                    <select
                                        className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={newProject.language}
                                        onChange={e => setNewProject({ ...newProject, language: e.target.value })}
                                    >
                                        <option value="java">Java</option>
                                        <option value="python">Python</option>
                                        <option value="cpp">C++</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-400 mb-1">Project Password</label>
                                    <input
                                        type="password"
                                        required
                                        placeholder="Secure your project"
                                        className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={newProject.password}
                                        onChange={e => setNewProject({ ...newProject, password: e.target.value })}
                                    />
                                </div>
                                <div className="pt-4 flex justify-end gap-3">
                                    <button
                                        type="button"
                                        onClick={handleCloseModal}
                                        className="px-4 py-2 rounded bg-gray-700 hover:bg-gray-600 text-white transition"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-6 py-2 rounded bg-blue-600 hover:bg-blue-500 text-white font-bold transition shadow-lg shadow-blue-500/30"
                                    >
                                        Create Project
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

function getDefaultCode(lang) {
    if (lang === 'java') {
        return `public class Main {
    public static void main(String[] args) {
        // Write your code here
        System.out.println("Hello World");
    }
}`;
    } else if (lang === 'python') {
        return `print("Hello World")`;
    } else if (lang === 'cpp') {
        return `#include <iostream>
using namespace std;

int main() {
    cout << "Hello World" << endl;
    return 0;
}`;
    }
    return '';
}

export default TestDashboard;
