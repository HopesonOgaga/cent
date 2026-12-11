import { RouterProvider } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { router } from "./router";
import { AuthProvider } from "./context/AuthContext";
import { MarketHttpError } from "./types/market";

/**
 * Data fetching cache (market prices). Fresh for 60 s; failed requests retry
 * with backoff, waiting longer after a rate limit (429); a missing coin (404)
 * isn't retried. No refetch on window focus, to stay inside free API limits.
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
      retry: (failures, error) =>
        !(error instanceof MarketHttpError && error.status === 404) && failures < 3,
      retryDelay: (attempt, error) => {
        const backoff = Math.min(30_000, 1000 * 2 ** attempt);
        return error instanceof MarketHttpError && error.status === 429
          ? Math.max(backoff, 20_000)
          : backoff;
      },
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router}></RouterProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
