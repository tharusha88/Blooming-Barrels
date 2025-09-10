const TOKEN_KEY = 'blooming_barrels_token';
const USER_KEY = 'blooming_barrels_user';

/* ---------- Token Management ---------- */
export const storeToken = (token, user = null) => {
  if (!token) {
    console.error('Attempted to store null/undefined token');
    return false;
  }

  try {
    localStorage.setItem(TOKEN_KEY, token);
    if (user) storeUser(user);
    return true;
  } catch (error) {
    console.error('Failed to store token:', error);
    return false;
  }
};

export const getToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch (error) {
    console.error('Failed to get token:', error);
    return null;
  }
};

export const getStoredToken = getToken;

export const removeToken = () => {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch (error) {
    console.error('Failed to remove token:', error);
  }
};

/* ---------- User Management ---------- */
export const storeUser = (user) => {
  if (!user) {
    console.error('Attempted to store null/undefined user');
    return false;
  }

  try {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    return true;
  } catch (error) {
    console.error('Failed to store user:', error);
    return false;
  }
};

export const getUser = () => {
  try {
    const user = localStorage.getItem(USER_KEY);
    return user ? JSON.parse(user) : null;
  } catch (error) {
    console.error('Failed to get user:', error);
    return null;
  }
};

export const getStoredUser = getUser;

export const removeUser = () => {
  try {
    localStorage.removeItem(USER_KEY);
  } catch (error) {
    console.error('Failed to remove user:', error);
  }
};

/* ---------- Authentication Helpers ---------- */
export const clearAuth = () => {
  removeToken();
  removeUser();
};

export const isAuthenticated = () => {
  try {
    const token = getStoredToken();
    const user = getStoredUser();
    return !!(token && user);
  } catch (error) {
    console.error('Error checking authentication:', error);
    return false;
  }
};

export const getAuthHeaders = () => {
  const token = getStoredToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
};
