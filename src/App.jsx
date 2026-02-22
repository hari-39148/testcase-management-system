import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';

import Compiler from './pages/Compiler';
import TestLogin from './pages/TestLogin';
import TestSignup from './pages/TestSignup';
import TestDashboard from './pages/TestDashboard';
import TestProject from './pages/TestProject';

import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/layout/Layout';
import TestCases from './pages/TestCases';
import TestRuns from './pages/TestRuns';
import TestRunner from './pages/TestRunner';
import TestSuites from './pages/TestSuites';
import TestSuiteDetails from './pages/TestSuiteDetails';
import Team from './pages/Team';
import AssignedTasks from './pages/AssignedTasks';

import { ToastProvider } from './context/ToastContext';

function App() {
  const { user } = useAuth();

  return (
    <ToastProvider>
      <div className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground font-interface">
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              {/* Common Routes */}
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/test-cases" element={<TestCases />} />
              <Route path="/compiler" element={<Compiler />} />

              {/* Role-Specific Placeholder Routes */}
              <Route path="/admin/dashboard" element={<Dashboard />} />
              <Route path="/lead/dashboard" element={<Dashboard />} />
              <Route path="/team" element={<Team />} />
              <Route path="/users" element={<Team />} />

              <Route path="/test-suites" element={<TestSuites />} />
              <Route path="/test-suites/:id" element={<TestSuiteDetails />} />
              <Route path="/test-runner/:id" element={<TestRunner />} />
              <Route path="/test-runs" element={<TestRuns />} />
              <Route path="/test-dashboard" element={<TestDashboard />} />
              <Route path="/test-project/:id" element={<TestProject />} />
              <Route path="/assigned-tasks" element={<AssignedTasks />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </ToastProvider>
  );
}

const AppWrapper = () => (
  <AuthProvider>
    <App />
  </AuthProvider>
);

export default AppWrapper;
