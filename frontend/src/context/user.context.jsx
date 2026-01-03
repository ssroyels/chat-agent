import  { createContext, useContext, useEffect, useState } from "react";

/* -------------------------------------------------------------------------- */
/* CONTEXT */
/* -------------------------------------------------------------------------- */
export const UserContext = createContext(null);

/* -------------------------------------------------------------------------- */
/* PROVIDER */
/* -------------------------------------------------------------------------- */
export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  /* -------------------------------------------------------------------------- */
  /* LOAD USER FROM LOCAL STORAGE (ON REFRESH) */
  /* -------------------------------------------------------------------------- */
  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    setLoading(false);
  }, []);

  /* -------------------------------------------------------------------------- */
  /* LOGIN */
  /* -------------------------------------------------------------------------- */
  const login = (userData, token) => {
    localStorage.setItem("user", JSON.stringify(userData));
    if (token) {
      localStorage.setItem("token", token);
    }
    setUser(userData);
  };

  /* -------------------------------------------------------------------------- */
  /* LOGOUT */
  /* -------------------------------------------------------------------------- */
  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <UserContext.Provider
      value={{
        user,
        setUser,
        loading,
        login,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

/* -------------------------------------------------------------------------- */
/* CUSTOM HOOK (CLEAN USAGE) */
/* -------------------------------------------------------------------------- */
export const useUser = () => {
  return useContext(UserContext);
};

