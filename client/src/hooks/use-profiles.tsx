import { useQuery, useMutation } from "@tanstack/react-query";
import { Profile, ProfileData } from "@shared/schema";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export function useProfiles() {
  const { toast } = useToast();

  const profilesQuery = useQuery<Profile[]>({
    queryKey: ["/api/profiles"],
    retry: false,
  });

  const createProfileMutation = useMutation({
    mutationFn: async (data: ProfileData) => {
      const res = await apiRequest("POST", "/api/profiles", data);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profiles"] });
      toast({
        title: "Perfil criado",
        description: "Novo perfil foi criado com sucesso!",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao criar perfil",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return {
    profiles: profilesQuery.data ?? [],
    isLoading: profilesQuery.isLoading,
    error: profilesQuery.error,
    createProfile: createProfileMutation.mutate,
    isCreating: createProfileMutation.isPending,
  };
}