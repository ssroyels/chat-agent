// import React, { useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useUser } from "../context/user.context";

const UserAuth = ({ children }) => {
  const { loading, isAuthenticated } = useUser();
  const location = useLocation();

  /* -------------------------------------------------------------------------- */
  /* WAIT UNTIL USER IS LOADED */
  /* -------------------------------------------------------------------------- */
  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-lg font-semibold animate-pulse">
          Checking authentication...
        </div>
      </div>
    );
  }

  /* -------------------------------------------------------------------------- */
  /* NOT AUTHENTICATED → REDIRECT TO LOGIN */
  /* -------------------------------------------------------------------------- */
  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  /* -------------------------------------------------------------------------- */
  /* AUTHENTICATED → ALLOW ACCESS */
  /* -------------------------------------------------------------------------- */
  return <>{children}</>;
};

export default UserAuth;
