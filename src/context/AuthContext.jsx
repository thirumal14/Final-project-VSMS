import React, { createContext, useState, useContext, useEffect } from 'react';
import { API_URL } from '../utils/storage';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check local storage for existing session
        const storedUser = localStorage.getItem('vss_user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
        setLoading(false);
    }, []);

    const login = async (username, password) => {
        // Admin Login
        if (username === 'Admin' && password === 'Admin123') {
            const userData = { username, role: 'admin' };
            setUser(userData);
            localStorage.setItem('vss_user', JSON.stringify(userData));
            return { success: true, role: 'admin' };
        }

        // Customer Login - Fetch from backend
        try {
            const response = await fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            const data = await response.json();
            if (data.success) {
                const userData = {
                    username: data.name,
                    role: 'customer',
                    id: data.id.toString(),
                    vehicles: data.vehicles || []
                };
                setUser(userData);
                localStorage.setItem('vss_user', JSON.stringify(userData));
                return { success: true, role: 'customer', id: data.id };
            } else {
                return { success: false, message: data.message || 'Invalid username or password' };
            }
        } catch (error) {
            console.error('Login error:', error);
            return { success: false, message: 'Server connection failed' };
        }
    };

    const serviceCenterLogin = async (username, password) => {
        try {
            const response = await fetch(`${API_URL}/service-center-login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const data = await response.json();
            if (data.success) {
                const userData = {
                    username: data.name,
                    role: 'service-center',
                    id: data.id
                };
                setUser(userData);
                localStorage.setItem('vss_user', JSON.stringify(userData));
                return { success: true, role: 'service-center' };
            } else {
                return { success: false, message: data.message || 'Invalid credentials' };
            }
        } catch (error) {
            return { success: false, message: 'Server connection failed' };
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('vss_user');
    };

    return (
        <AuthContext.Provider value={{ user, login, serviceCenterLogin, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
