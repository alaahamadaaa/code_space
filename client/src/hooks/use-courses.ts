import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { apiClient } from "@/lib/axios";

export function useCourses() {
  return useQuery({
    queryKey: [api.courses.list.path],
    queryFn: async () => {
      const res = await apiClient.get(api.courses.list.path);
      return api.courses.list.responses[200].parse(res.data);
    },
  });
}

export function useCourse(id: string) {
  return useQuery({
    queryKey: [api.courses.get.path, id],
    queryFn: async () => {
      if (!id) return null;
      const url = buildUrl(api.courses.get.path, { id });
      const res = await apiClient.get(url);
      return api.courses.get.responses[200].parse(res.data);
    },
    enabled: !!id,
  });
}
