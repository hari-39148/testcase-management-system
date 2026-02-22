import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const AuthContext = createContext();

const API_URL = 'http://localhost:5005/api/auth';

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
            setUser(JSON.parse(savedUser));
        }
        setLoading(false);
    }, []);

    const login = async (email, password, role) => {
        try {
            const response = await axios.post(`${API_URL}/login`, { email, password, role });
            const { token, user: userData } = response.data;

            // Only allow login if the role matches (optional, depending on requirements)
            // But usually, the backend should return the role assigned to the user.

            const currentUser = { ...userData, token };
            setUser(currentUser);
            localStorage.setItem('user', JSON.stringify(currentUser));
            localStorage.setItem('token', token);

            const userRole = userData.role;
            navigate(userRole === 'Admin' ? '/admin/dashboard' : userRole === 'Team Lead' ? '/lead/dashboard' : '/dashboard');
            return { success: true };
        } catch (err) {
            console.error('Login error:', err);
            return {
                success: false,
                error: err.response?.data?.error || 'Login failed. Please check your credentials.'
            };
        }
    };

    const signup = async (name, email, password, role) => {
        try {
            await axios.post(`${API_URL}/register`, {
                username: name, // Using name as username for now
                email,
                password,
                role
            });
            navigate('/');
            return { success: true };
        } catch (err) {
            console.error('Signup error:', err);
            return {
                success: false,
                error: err.response?.data?.error || 'Registration failed.'
            };
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        navigate('/');
    };

    return (
        <AuthContext.Provider value={{ user, login, signup, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
