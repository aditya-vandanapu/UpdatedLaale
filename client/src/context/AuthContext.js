import React, { createContext, useState, useEffect } from 'react';
import { checkAuth } from '../services/authService';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyAuth = async () => {
      try {
        const data = await checkAuth();
        if (data.user) setUser(data.user);
      } catch (error) {
        console.error("Auth check failed:", error);
      } finally {
        setLoading(false);
      }
    };
    verifyAuth();
  }, []);

  const value = {
    user,
    loading,
    login: async (email, password) => {
      const data = await login(email, password);
      setUser(data.user);
      return data;
    },
    logout: async () => {
      await logout();
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};