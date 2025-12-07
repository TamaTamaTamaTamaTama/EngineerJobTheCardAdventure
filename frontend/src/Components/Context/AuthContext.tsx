import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, AuthContextType } from '../Types/auth.types';
import { authServiceInstance } from '../../Services/authService';


const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);

    const validateToken = async (): Promise<User | null> => {
        try {
            return await authServiceInstance.validate();
        } catch (error) {
            console.error('Token validation failed:', error);
            return null;
        }
    };

    const login = (userData: User) => {
        setUser(userData);
        setIsAdmin(!!userData.roles && userData.roles.includes('Admin'));
        try { window.dispatchEvent(new CustomEvent('stat:reload')); } catch { }
    };

    const logout = async () => {
        try {
            await authServiceInstance.logout();
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            try { localStorage.removeItem('statOverlay_v1'); } catch { }
            try { window.dispatchEvent(new CustomEvent('stat:resetToDefaults')); } catch { }
            setUser(null);
        }
    };

    useEffect(() => {
        const initializeAuth = async () => {
            const userData = await validateToken();
            if (userData) {
                setUser(userData);
                setIsAdmin(!!userData.roles && userData.roles.includes('Admin'));
            }
            setLoading(false);
        };

        initializeAuth();
    }, []);

    if (loading) {
        return <div>Loading...</div>;
    }

    const value = {
        user,
        login,
        logout,
        isAuthenticated: !!user,
        isAdmin,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};