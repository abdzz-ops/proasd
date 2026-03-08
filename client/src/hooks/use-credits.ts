import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";

export function useGetUsers() {
  return useQuery({
    queryKey: [api.credits.getUsers.path],
    queryFn: async () => {
      const res = await fetch(api.credits.getUsers.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch users");
      return api.credits.getUsers.responses[200].parse(await res.json());
    },
  });
}

export function useAddCredits() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: z.infer<typeof api.credits.addCredits.input>) => {
      const res = await fetch(api.credits.addCredits.path, {
        method: api.credits.addCredits.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to add credits");
      return api.credits.addCredits.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.credits.getUsers.path] });
      toast({ title: "Credits added successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });
}

export function useRemoveCredits() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: z.infer<typeof api.credits.removeCredits.input>) => {
      const res = await fetch(api.credits.removeCredits.path, {
        method: api.credits.removeCredits.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to remove credits");
      return api.credits.removeCredits.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.credits.getUsers.path] });
      toast({ title: "Credits removed successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });
}
