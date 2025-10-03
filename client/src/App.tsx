import { BrowserRouter, Routes, Route } from "react-router-dom";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "./hooks/use-auth";
import { ProtectedRoute } from "./lib/protected-route";
import { ErrorBoundary } from "@/components/error-boundary";
import NotFound from "@/pages/not-found";
import LandingPage from "@/pages/landing-page";
import Properties from "@/pages/properties";
import PropertyDetails from "@/pages/property-details";
import AuthPage from "@/pages/auth-page";
import { AgentRouter } from "@/pages/agent-router";
import { ClientRouter } from "@/pages/client-router";
import { AdminRouter } from "@/pages/admin-router";

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <AuthProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/properties" element={<Properties />} />
                <Route path="/property/:id" element={<PropertyDetails />} />
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/agent/*" element={
                  <ProtectedRoute>
                    <AgentRouter />
                  </ProtectedRoute>
                } />
                <Route path="/client/*" element={
                  <ProtectedRoute>
                    <ClientRouter />
                  </ProtectedRoute>
                } />
                <Route path="/admin/*" element={
                  <ProtectedRoute>
                    <AdminRouter />
                  </ProtectedRoute>
                } />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
            <Toaster />
          </AuthProvider>
        </TooltipProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
