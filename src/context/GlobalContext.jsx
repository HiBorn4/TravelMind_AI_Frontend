import React, { createContext, useContext, useState, useEffect } from 'react';

const GlobalContext = createContext();

export const useGlobal = () => {
  const context = useContext(GlobalContext);
  if (!context) {
    throw new Error('useGlobal must be used within a GlobalProvider');
  }
  return context;
};

export const GlobalProvider = ({ children }) => {
  const [user, setUserState] = useState(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize user from localStorage on app start
  useEffect(() => {
    const initializeAuth = () => {
      try {
        const storedUser = localStorage.getItem('user');
        const storedToken = localStorage.getItem('VLADAI_TOKEN');

        if (storedUser && storedToken) {
          const userData = JSON.parse(storedUser);
          // Verify that the user has a valid role
          if (userData.role && ['super_admin', 'city_admin'].includes(userData.role)) {
            setUserState({
              ...userData,
              token: storedToken
            });
          } else {
            // Invalid user data, clear storage
            clearAuth();
          }
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        clearAuth();
      } finally {
        setIsInitialized(true);
      }
    };

    initializeAuth();
  }, []);

  const setUser = (userData) => {
    setUserState(userData);
    if (userData) {
      localStorage.setItem('user', JSON.stringify(userData));
      if (userData.token) {
        localStorage.setItem('VLADAI_TOKEN', userData.token);
      }
    } else {
      clearAuth();
    }
  };

  const clearAuth = () => {
    setUserState(null);
    localStorage.removeItem('user');
    localStorage.removeItem('VLADAI_TOKEN');
  };

  const logout = () => {
    clearAuth();
    // Redirect to login page
    window.location.href = '/';
  };

  const value = {
    user,
    setUser,
    logout,
    isInitialized
  };

  return (
    <GlobalContext.Provider value={value}>
      {children}
    </GlobalContext.Provider>
  );
};