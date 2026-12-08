import { useEffect } from "react";
import { createBrowserRouter, Outlet, useLocation } from "react-router-dom";
import Landing from "./Landing";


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
    ],
  },
]);
