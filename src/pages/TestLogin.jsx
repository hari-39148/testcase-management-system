import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const TestLogin = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { login } = useAuth(); // We might need a separate auth context or method later

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Mock login for frontend-only phase
        if (email && password) {
            // Simulate successful login
            navigate('/test-dashboard');
        } else {
            setError('Please enter valid credentials');
        }
    };

    return (
        <div className="login-container">
            <div className="login-box">
                <h2 className="login-title">Test Designer Login</h2>
                {error && <div className="error-message">{error}</div>}
                <form onSubmit={handleSubmit} autoComplete="off">
                    <div className="form-group">
                        <label>Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="form-input"
                        />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="form-input"
                        />
                    </div>
                    <button type="submit" className="login-button">Login</button>
                </form>
                <div className="login-footer">
                    <p>Don't have an account? <Link to="/test-signup" className="link">Sign up</Link></p>
                </div>
            </div>
        </div>
    );
};

export default TestLogin;
