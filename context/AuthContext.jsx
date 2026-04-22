import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  // Constants for authentication logic per user request
  const INACTIVITY_LIMIT_MS = 5 * 60 * 1000; // 5 minutes internal inactivity timeout
  const CLOSED_TAB_LIMIT_MS = 10 * 60 * 1000; // 10 minutes global memory timeout

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('token');
    const lastActivityStr = localStorage.getItem('lastActivity');

    if (storedUser && storedToken) {
      if (lastActivityStr) {
        const lastActivity = parseInt(lastActivityStr, 10);
        const timeSinceLastActivity = Date.now() - lastActivity;

        // If it's been more than 10 minutes since the tab was registered active/closed, nuke the session
        if (timeSinceLastActivity > CLOSED_TAB_LIMIT_MS) {
          localStorage.removeItem('user');
          localStorage.removeItem('token');
          localStorage.removeItem('lastActivity');
          return; // Stay nullified
        }
      }
      
      setUser(JSON.parse(storedUser));
      setToken(storedToken);
    }
  }, []);

  // 5 Minute Inactivity Tracking System
  useEffect(() => {
    let inactivityTimer = null;

    const handleActivity = () => {
      localStorage.setItem('lastActivity', Date.now().toString());
      
      if (inactivityTimer) clearTimeout(inactivityTimer);
      
      inactivityTimer = setTimeout(() => {
        logout();
        alert("Secure Logout: Session expired due to 5 minutes of inactivity.");
      }, INACTIVITY_LIMIT_MS);
    };

    if (token) {
      // Trigger it once to start the countdown immediately upon validation
      handleActivity(); 
      
      const events = ['mousemove', 'keydown', 'mousedown', 'scroll'];
      events.forEach(e => window.addEventListener(e, handleActivity));

      return () => {
        if (inactivityTimer) clearTimeout(inactivityTimer);
        events.forEach(e => window.removeEventListener(e, handleActivity));
      };
    }
  }, [token]);

  const login = (userData, userToken) => {
    setUser(userData);
    setToken(userToken);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', userToken);
    localStorage.setItem('lastActivity', Date.now().toString());
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    localStorage.removeItem('lastActivity');
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
};
