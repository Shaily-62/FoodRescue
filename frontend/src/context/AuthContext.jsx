import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("foodRescueUser");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const signup = (userData) => {
    localStorage.setItem(
      "foodRescueUser",
      JSON.stringify(userData)
    );

    setUser(userData);
  };

  const login = (email, password) => {
    const savedUser = localStorage.getItem("foodRescueUser");

    if (!savedUser) {
      throw new Error("No account found. Please sign up first.");
    }

    const existingUser = JSON.parse(savedUser);

    if (
      existingUser.email !== email ||
      existingUser.password !== password
    ) {
      throw new Error("Invalid email or password.");
    }

    setUser(existingUser);
  };

  const logout = () => {
    localStorage.removeItem("foodRescueUser");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        signup,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);