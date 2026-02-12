
import React, { createContext, useContext, useState, useEffect } from 'react';
import { db } from '../services/db';

const AuthContext = createContext<any>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Synchronize state with persistent storage on mount
  useEffect(() => {
    const session = db.getCurrentSession();
    if (session) setUser(session);
    setLoading(false);
  }, []);

  const login = async (email: string, pass: string) => {
    // Simulated auth success
    const user = { uid: btoa(email), email, name: email.split('@')[0] };
    db._login(user);
    setUser(user);
    return user;
  };

  const register = async (email: string, pass: string, name: string) => {
    // Simulated registration success
    const user = { uid: btoa(email), email, name };
    db._register(user);
    setUser(user);
    return user;
  };

  const logout = () => {
    db.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
