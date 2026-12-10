import { useEffect } from "react";
import { createBrowserRouter, Outlet, useLocation } from "react-router-dom";
import Landing from ".";
import { AuthLayout } from "./components/auth/AuthLayout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import Login from "./page/Login";
import SignUp from "./page/SignUp";
import ForgotPassword from "./page/ForgotPassword";
import Dashboard from "./page/Dashboard";
import ComingSoon from "./page/ComingSoon";
import AboutUs from "./page/about";
import HelpPage from "./page/HelpPage";


function ScrollToTopLayout() {
  const { pathname } = useLocation();

  useEffect(() => {
    // Instantly scroll to the top on route change
    window.scrollTo(0, 0);
  }, [pathname]);

  return <Outlet />;
}

export const router = createBrowserRouter([
  {
    element: <ScrollToTopLayout></ScrollToTopLayout>,
    children: [
      {
        path: "/",
        element: <Landing></Landing>,
      },
      {
        path: "/about",
        element: <AboutUs></AboutUs>,
      },
      {
        // Stays mounted while switching between these three pages.
        element: <AuthLayout />,
        children: [
          { path: "/login", element: <Login /> },
          { path: "/signup", element: <SignUp /> },
          { path: "/forgot-password", element: <ForgotPassword /> },
        ],
      },
      {
        path: "/dashboard",
        element: (
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        ),
      },
      { path: "/help", element: <HelpPage /> },
      // TODO routes from data/navigation.ts land here until they're built.
      { path: "*", element: <ComingSoon /> },
    ],
  },
]);
