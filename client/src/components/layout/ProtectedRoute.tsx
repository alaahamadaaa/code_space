import { useAuth } from "@/hooks/use-auth";
import { Route, Redirect, RouteProps } from "wouter";
import { Loader2 } from "lucide-react";
import { Navbar } from "./Navbar";

export function ProtectedRoute(props: RouteProps) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (!user) {
    return <Redirect to="/login" />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <Route {...props} />
      </main>
    </div>
  );
}
