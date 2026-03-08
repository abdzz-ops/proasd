import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { useEffect } from "react";
import { useUser } from "./hooks/use-auth";
import { api } from "@shared/routes";

// Pages
import Home from "./pages/Home";
import Products from "./pages/Products";
import Media from "./pages/Media";
import Other from "./pages/Other";
import Auth from "./pages/Auth";
import Profile from "./pages/Profile";
import Admin from "./pages/Admin";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/products" component={Products} />
      <Route path="/media" component={Media} />
      <Route path="/other" component={Other} />
      <Route path="/auth" component={Auth} />
      <Route path="/profile" component={Profile} />
      <Route path="/admin" component={Admin} />
      
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function AppContent() {
  useUser();
  
  return (
    <TooltipProvider>
      <Router />
      <Toaster />
    </TooltipProvider>
  );
}

function App() {
  useEffect(() => {
    queryClient.prefetchQuery({
      queryKey: [api.auth.me.path],
      queryFn: async () => {
        const res = await fetch(api.auth.me.path, { credentials: "include" });
        if (!res.ok) return null;
        const data = await res.json();
        return api.auth.me.responses[200].parse(data);
      }
    });
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}

export default App;
