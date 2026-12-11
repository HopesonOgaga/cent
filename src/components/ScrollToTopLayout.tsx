import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";

/** Scrolls to the top on every route change. */
export function ScrollToTopLayout() {
  const { pathname } = useLocation();

  useEffect(() => {
    // Instantly scroll to the top on route change
    window.scrollTo(0, 0);
  }, [pathname]);

  return <Outlet />;
}
