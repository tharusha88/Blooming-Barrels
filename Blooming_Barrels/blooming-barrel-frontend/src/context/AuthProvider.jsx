import { startTransition, useCallback, useEffect, useMemo, useState } from 'react';
import { getCurrentUser, logout } from '../utils/api';
import { clearAuth, getStoredUser, isAuthenticated, storeToken, storeUser } from '../utils/jwt';
import { AuthContext } from './useAuth';

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(() => (isAuthenticated() ? getStoredUser() : null));

  // Ask the server who is signed in. If it cannot be reached, keep what this browser remembers.
  useEffect(() => {
    if (!isAuthenticated()) return undefined;
    let current = true;
    getCurrentUser().then((result) => {
      if (!current) return;
      if (result.success && result.user) {
        storeUser(result.user);
        setUser(result.user);
      } else if (result.status === 401) {
        clearAuth();
        setUser(null);
      }
    });
    return () => { current = false; };
  }, []);

  const signIn = useCallback((nextUser, token) => {
    storeToken(token, nextUser);
    setUser(nextUser);
  }, []);

  // Signs out here at once; the server is told in the background, so a slow reply cannot keep anyone signed in.
  const signOut = useCallback(() => {
    logout();
    clearAuth();
    startTransition(() => setUser(null)); // Drawn together with the page change that goes with it.
  }, []);

  const value = useMemo(() => ({ user, isLoggedIn: Boolean(user), signIn, signOut }), [user, signIn, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
