import { createContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loggedInUser = localStorage.getItem('user');
        if (loggedInUser) {
            const parsedUser = JSON.parse(loggedInUser);
            setUser(parsedUser);
            // Hydrate profile data in background
            refreshProfile(parsedUser.token);
        }
        setLoading(false);
    }, []);

    const refreshProfile = async (token) => {
        try {
            const config = {
                headers: { Authorization: `Bearer ${token}` },
            };
            const res = await axios.get('/api/users/me', config);
            if (res.data) {
                const updatedUser = { ...res.data, token }; // Keep the token
                localStorage.setItem('user', JSON.stringify(updatedUser));
                setUser(updatedUser);
            }
        } catch (error) {
            console.error('Failed to refresh profile:', error);
        }
    };

    const login = async (email, password) => {
        try {
            const res = await axios.post('/api/users/login', { email, password });
            if (res.data) {
                localStorage.setItem('user', JSON.stringify(res.data));
                setUser(res.data);
                return res.data;
            }
        } catch (error) {
            console.error('Login Error:', error.response?.data?.message || 'Login failed');
            throw error;
        }
    };

    const register = async (userData) => {
        try {
            const res = await axios.post('/api/users/register', userData);
            if (res.data) {
                localStorage.setItem('user', JSON.stringify(res.data));
                setUser(res.data);
                return res.data;
            }
        } catch (error) {
            console.error('Registration Error:', error.response?.data?.message || 'Registration failed');
            throw error;
        }
    };

    const logout = () => {
        localStorage.removeItem('user');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, refreshProfile, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;
