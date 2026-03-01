import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { apiClient } from "@/lib/axios";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";

export function useLesson(id: string) {
  return useQuery({
    queryKey: [api.lessons.get.path, id],
    queryFn: async () => {
      if (!id) return null;
      const url = buildUrl(api.lessons.get.path, { id });
      const res = await apiClient.get(url);
      return api.lessons.get.responses[200].parse(res.data);
    },
    enabled: !!id,
  });
}

export function useCodeSnapshot(lessonId: string) {
  return useQuery({
    queryKey: [api.code.get.path, lessonId],
    queryFn: async () => {
      if (!lessonId) return null;
      try {
        const url = buildUrl(api.code.get.path, { lessonId });
        const res = await apiClient.get(url);
        return api.code.get.responses[200].parse(res.data);
      } catch (err: any) {
        if (err.response?.status === 404) return null;
        throw err;
      }
    },
    enabled: !!lessonId,
  });
}

export function useSaveCode() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: z.infer<typeof api.code.save.input>) => {
      const validated = api.code.save.input.parse(data);
      const res = await apiClient.post(api.code.save.path, validated);
      return api.code.save.responses[200].parse(res.data);
    },
    onSuccess: (data, variables) => {
      queryClient.setQueryData([api.code.get.path, variables.lessonId], data);
      toast({ title: "Code saved", description: "Your progress has been saved securely." });
    },
    onError: () => {
      toast({ variant: "destructive", title: "Error", description: "Failed to save code." });
    }
  });
}

export function useQuiz(lessonId: string) {
  return useQuery({
    queryKey: [api.quizzes.get.path, lessonId],
    queryFn: async () => {
      if (!lessonId) return null;
      const url = buildUrl(api.quizzes.get.path, { lessonId });
      const res = await apiClient.get(url);
      return api.quizzes.get.responses[200].parse(res.data);
    },
    enabled: !!lessonId,
  });
}

export function useSubmitQuiz() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ lessonId, answers }: { lessonId: string, answers: number[] }) => {
      const url = buildUrl(api.quizzes.submit.path, { lessonId });
      const res = await apiClient.post(url, { answers });
      return api.quizzes.submit.responses[200].parse(res.data);
    }
  });
}
