
import { createContext, useCallback, useMemo, useState } from 'react';
import authService from '../services/authService';
import { ROLE_LABELS } from '../utils/roles';

export const AuthContext = createContext(null);

// Backend uses "teacher", while frontend may use "faculty".
// Normalize both to one common role.
const normalizeRole = (role) => {
    const value = String(role || '').trim().toLowerCase();

    if (value === 'faculty') {
        return 'teacher';
    }

    return value;
};

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        return authService.getCurrentUser();
    });

    // Login
    const login = useCallback(async (credentials, expectedRole) => {
        const data = await authService.login(credentials);

        let loggedInUser = data.user;

        // If login response does not contain user details,
        // fetch the logged-in user's profile.
        if (!loggedInUser) {
            const profile = await authService.getProfile();
            loggedInUser = profile.user || profile;
            authService.setCurrentUser(loggedInUser);
        }

        // Compare normalized roles to avoid faculty/teacher mismatch.
        if (
            expectedRole &&
            loggedInUser.role &&
            normalizeRole(loggedInUser.role) !== normalizeRole(expectedRole)
        ) {
            authService.logout();
            setUser(null);

            const roleLabel =
                ROLE_LABELS?.[expectedRole] || expectedRole;

            throw new Error(
                `This account is not registered as ${roleLabel}.`
            );
        }

        setUser(loggedInUser);

        return loggedInUser;
    }, []);

    // Register
    const register = useCallback(async (userData) => {
        return await authService.register(userData);
    }, []);

    // Logout
    const logout = useCallback(() => {
        authService.logout();
        setUser(null);
    }, []);

    // Update logged-in user
    const updateUser = useCallback((updatedUser) => {
        setUser((currentUser) => {
            const newUser = {
                ...currentUser,
                ...updatedUser,
            };

            authService.setCurrentUser(newUser);

            return newUser;
        });
    }, []);

    // Check user role
    const hasRole = useCallback((roles) => {
        if (!user) {
            return false;
        }

        const allowedRoles = Array.isArray(roles)
            ? roles
            : [roles];

        const currentRole = normalizeRole(user.role);

        return allowedRoles.some(
            (role) => normalizeRole(role) === currentRole
        );
    }, [user]);

    const value = useMemo(() => ({
        user,
        role: user?.role || null,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        updateUser,
        hasRole,
    }), [
        user,
        login,
        register,
        logout,
        updateUser,
        hasRole,
    ]);

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export default AuthProvider;
