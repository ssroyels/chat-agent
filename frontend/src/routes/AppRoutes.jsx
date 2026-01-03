import  { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import UserAuth from "../auth/UserAuth";

// Lazy loaded screens ⚡
const Home = lazy(() => import("../screen/Home"));
const Login = lazy(() => import("../screen/Login"));
const Register = lazy(() => import("../screen/Register"));
const Project = lazy(() => import("../screen/project"));
const NotFound = lazy(() => import("../screen/NotFound"));

/* -------------------------------------------------------------------------- */
/* LOADER */
/* -------------------------------------------------------------------------- */
const PageLoader = () => (
  <div className="h-screen flex items-center justify-center">
    <div className="text-lg font-semibold animate-pulse">
      Loading...
    </div>
  </div>
);

/* -------------------------------------------------------------------------- */
/* PUBLIC ROUTE GUARD (ADD-ON 🔐) */
/* Logged-in user cannot access login/register */
/* -------------------------------------------------------------------------- */
const PublicRoute = ({children}) => {
  const isLoggedIn = localStorage.getItem("token"); // or context
  return isLoggedIn ? <Navigate to="/" /> : children;
};

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>

          {/* 🔐 Protected Routes */}
          <Route
            path="/"
            element={
              <UserAuth>
                <Home />
              </UserAuth>
            }
          />

          <Route
            path="/project"
            element={
              <UserAuth>
                <Project />
              </UserAuth>
            }
          />

          {/* 🔓 Public Routes */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />

          <Route
            path="/register"
            element={
              <PublicRoute>
                <Register />
              </PublicRoute>
            }
          />

          {/* 🚫 404 */}
          <Route path="*" element={<NotFound />} />

        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};

export default AppRoutes;
