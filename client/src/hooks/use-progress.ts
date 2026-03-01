import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { apiClient } from "@/lib/axios";
import { z } from "zod";

export function useMyProgress() {
  return useQuery({
    queryKey: [api.progress.my.path],
    queryFn: async () => {
      const res = await apiClient.get(api.progress.my.path);
      return api.progress.my.responses[200].parse(res.data);
    },
  });
}

export function useCompleteLesson() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: z.infer<typeof api.progress.completeLesson.input>) => {
      const validated = api.progress.completeLesson.input.parse(data);
      const res = await apiClient.post(api.progress.completeLesson.path, validated);
      return api.progress.completeLesson.responses[200].parse(res.data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.progress.my.path] });
    },
  });
}
