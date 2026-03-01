import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { apiClient } from "@/lib/axios";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

export function useAuth() {
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: user, isLoading, error } = useQuery({
    queryKey: [api.auth.me.path],
    queryFn: async () => {
      const token = localStorage.getItem("auth_token");
      if (!token) return null;
      
      try {
        const res = await apiClient.get(api.auth.me.path);
        return api.auth.me.responses[200].parse(res.data);
      } catch (err: any) {
        if (err.response?.status === 401) {
          localStorage.removeItem("auth_token");
          return null;
        }
        throw err;
      }
    },
    retry: false,
  });

  const loginMutation = useMutation({
    mutationFn: async (data: z.infer<typeof api.auth.login.input>) => {
      const validated = api.auth.login.input.parse(data);
      const res = await apiClient.post(api.auth.login.path, validated);
      return api.auth.login.responses[200].parse(res.data);
    },
    onSuccess: (data) => {
      localStorage.setItem("auth_token", data.token);
      queryClient.setQueryData([api.auth.me.path], data.user);
      toast({ title: "Welcome back!", description: "Successfully logged in." });
      setLocation("/dashboard");
    },
    onError: (err: any) => {
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: err.response?.data?.message || "Invalid credentials",
      });
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: z.infer<typeof api.auth.register.input>) => {
      const validated = api.auth.register.input.parse(data);
      const res = await apiClient.post(api.auth.register.path, validated);
      return api.auth.register.responses[201].parse(res.data);
    },
    onSuccess: (data) => {
      localStorage.setItem("auth_token", data.token);
      queryClient.setQueryData([api.auth.me.path], data.user);
      toast({ title: "Account created!", description: "Welcome to the platform." });
      setLocation("/dashboard");
    },
    onError: (err: any) => {
      toast({
        variant: "destructive",
        title: "Registration Failed",
        description: err.response?.data?.message || "Could not create account",
      });
    },
  });

  const logout = () => {
    localStorage.removeItem("auth_token");
    queryClient.setQueryData([api.auth.me.path], null);
    queryClient.clear();
    setLocation("/login");
    toast({ title: "Logged out", description: "You have been successfully logged out." });
  };

  return {
    user,
    isLoading,
    error,
    login: loginMutation.mutate,
    isLoggingIn: loginMutation.isPending,
    register: registerMutation.mutate,
    isRegistering: registerMutation.isPending,
    logout,
  };
}
