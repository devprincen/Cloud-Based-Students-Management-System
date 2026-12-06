// context/AuthContext.jsx
// Keeps the logged-in user in one place so any component can read it with the useAuth() hook.

import { createContext, useCallback, useMemo, useState } from 'react';
import authService from '../services/authService';
import { ROLE_LABELS } from '../utils/roles';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    // Restore the session after a page refresh (token and user are kept in localStorage)
    const [user, setUser] = useState(() =>
        authService.isAuthenticated() ? authService.getCurrentUser() : null
    );

    // expectedRole = the tab chosen on the login page (admin / faculty / student)
    const login = useCallback(async (credentials, expectedRole) => {
        const data = await authService.login(credentials);

        let loggedInUser = data.user;
        if (!loggedInUser) {
            // Backend sent only a token, so fetch the profile to learn the user's role
            const profile = await authService.getProfile();
            loggedInUser = profile.user || profile;
            authService.setCurrentUser(loggedInUser);
        }

        // Stop an account from entering through the wrong role tab
        if (expectedRole && loggedInUser.role && loggedInUser.role !== expectedRole) {
            authService.logout();
            throw new Error(`This account is not registered as ${ROLE_LABELS[expectedRole]}.`);
        }

        setUser(loggedInUser);
        return loggedInUser;
    }, []);

    const register = useCallback((userData) => authService.register(userData), []);

    const logout = useCallback(() => {
        authService.logout();
        setUser(null);
    }, []);

    // Call after the profile is edited so the sidebar/profile page show the new details
    const updateUser = useCallback((newUser) => {
        authService.setCurrentUser(newUser);
        setUser(newUser);
    }, []);

    const hasRole = useCallback((...roles) => Boolean(user) && roles.includes(user.role), [user]);

    const value = useMemo(
        () => ({
            user,
            role: user?.role || null,
            isAuthenticated: Boolean(user),
            login,
            register,
            logout,
            updateUser,
            hasRole,
        }),
        [user, login, register, logout, updateUser, hasRole]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}