// services/authService.js
// All authentication-related API calls + local session helpers (token and user in localStorage).
// Uses the shared axios instance from api.js, which already attaches the token to each request.

import api from './api';

const TOKEN_KEY = 'token';
const USER_KEY = 'user';

// ---------- Session helpers ----------

export const getToken = () => localStorage.getItem(TOKEN_KEY);

export const getCurrentUser = () => {
    try {
        const raw = localStorage.getItem(USER_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch (error) {
        // corrupted value in storage, treat as logged out
        return null;
    }
};

export const isAuthenticated = () => Boolean(getToken());

// Lets other parts of the app (AuthContext) keep the stored user in sync after a profile update
export const setCurrentUser = (user) => localStorage.setItem(USER_KEY, JSON.stringify(user));

const saveSession = (token, user) => {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
};

const clearSession = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
};

// Pulls a readable message out of an axios error (backend sends { message: '...' })
export const getErrorMessage = (error) =>
    error?.response?.data?.message || error?.message || 'Something went wrong';

// ---------- API calls ----------

// POST /auth/login  -> { token, user }
export const login = async (credentials) => {
    const { data } = await api.post('/auth/login', credentials); // { email, password }
    saveSession(data.token, data.user);
    return data;
};

// POST /auth/register  -> { message, user? }
export const register = async (userData) => {
    const { data } = await api.post('/auth/register', userData);
    return data;
};

// Logout is handled on the client: remove token and user from storage
export const logout = () => {
    clearSession();
};

// POST /auth/forgot-password  -> sends a reset link/OTP to the email
export const forgotPassword = async (email) => {
    const { data } = await api.post('/auth/forgot-password', { email });
    return data;
};

// POST /auth/reset-password  -> sets a new password using the reset token
export const resetPassword = async ({ token, password }) => {
    const { data } = await api.post('/auth/reset-password', { token, password });
    return data;
};

// PUT /auth/change-password  -> for a logged-in user
export const changePassword = async ({ currentPassword, newPassword }) => {
    const { data } = await api.put('/auth/change-password', { currentPassword, newPassword });
    return data;
};

// GET /auth/profile  -> logged-in user's profile
export const getProfile = async () => {
    const { data } = await api.get('/auth/profile');
    if (data.user) localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    return data;
};

// PUT /auth/profile  -> update profile details
export const updateProfile = async (profileData) => {
    const { data } = await api.put('/auth/profile', profileData);
    if (data.user) localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    return data;
};

const authService = {
    login,
    register,
    logout,
    forgotPassword,
    resetPassword,
    changePassword,
    getProfile,
    updateProfile,
    getToken,
    getCurrentUser,
    setCurrentUser,
    isAuthenticated,
    getErrorMessage,
};

export default authService;