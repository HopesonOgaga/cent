import { createBrowserRouter } from "react-router-dom";
import { ScrollToTopLayout } from "./components/ScrollToTopLayout";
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
import Exchange from "./page/Swap";
import MarketsPage from "./page/MarketsPage";
import CoinDetailPage from "./page/CoinDetailPage";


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
      { path: "/swap", element: <Exchange></Exchange> },
      { path: "/markets", element: <MarketsPage /> },
      // Menu links under /markets that aren't built yet: listed so they aren't read as coin ids.
      { path: "/markets/top-assets", element: <ComingSoon /> },
      { path: "/markets/trends", element: <ComingSoon /> },
      { path: "/markets/:coinId", element: <CoinDetailPage /> },
      // TODO routes from data/navigation.ts land here until they're built.
      { path: "*", element: <ComingSoon /> },
    ],
  },
]);
