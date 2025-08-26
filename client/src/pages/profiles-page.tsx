import { useState } from "react";
import { useProfiles } from "@/hooks/use-profiles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { profileSchema, type ProfileData } from "@shared/schema";
import { Plus, User } from "lucide-react";

interface ProfilesPageProps {
  onSelectProfile: (profileId: string) => void;
}

const avatarOptions = ["💕", "👨", "👩", "🧔", "👶", "🧑", "👱", "👩‍🦰", "👨‍🦱", "👩‍🦱", "🧑‍🦲", "👴", "👵"];

export default function ProfilesPage({ onSelectProfile }: ProfilesPageProps) {
  const { profiles, isLoading, createProfile, isCreating } = useProfiles();
  const [showCreateForm, setShowCreateForm] = useState(false);

  const form = useForm<ProfileData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      avatar: "💕",
    },
  });

  const onSubmit = (data: ProfileData) => {
    createProfile(data);
    form.reset();
    setShowCreateForm(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50 dark:from-gray-900 dark:via-purple-900 dark:to-indigo-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-lg text-gray-600 dark:text-gray-300">Carregando perfis...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50 dark:from-gray-900 dark:via-purple-900 dark:to-indigo-900 flex flex-col items-center justify-center p-4">
      <div className="text-center mb-12">
        <h1 className="text-4xl lg:text-6xl font-bold bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 bg-clip-text text-transparent mb-4">
          Couple Calendar
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-300">
          Quem está usando hoje?
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-6 max-w-4xl">
        {profiles.map((profile) => (
          <Card
            key={profile.id}
            className="profile-card cursor-pointer hover:scale-105 transition-all duration-300 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-white/20 shadow-neumorphism hover:shadow-neumorphism-hover"
            onClick={() => onSelectProfile(profile.id)}
            data-testid={`profile-card-${profile.id}`}
          >
            <CardContent className="p-6 text-center">
              <div className="text-6xl mb-4">{profile.avatar}</div>
              <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200">{profile.name}</h3>
            </CardContent>
          </Card>
        ))}

        {/* Add Profile Card */}
        <Dialog open={showCreateForm} onOpenChange={setShowCreateForm}>
          <DialogTrigger asChild>
            <Card className="profile-card cursor-pointer hover:scale-105 transition-all duration-300 bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-white/20 border-dashed shadow-neumorphism hover:shadow-neumorphism-hover">
              <CardContent className="p-6 text-center flex flex-col items-center justify-center min-h-[140px]">
                <Plus className="h-12 w-12 text-purple-500 mb-2" />
                <p className="text-lg font-medium text-gray-600 dark:text-gray-300">Adicionar Perfil</p>
              </CardContent>
            </Card>
          </DialogTrigger>

          <DialogContent className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm border border-white/20">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-gray-800 dark:text-gray-200">
                Criar Novo Perfil
              </DialogTitle>
            </DialogHeader>

            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="profile-name">Nome</Label>
                <Input
                  id="profile-name"
                  type="text"
                  placeholder="Ex: Maria"
                  {...form.register("name")}
                  data-testid="input-new-profile-name"
                  className="auth-input"
                />
                {form.formState.errors.name && (
                  <p className="text-sm text-red-500">{form.formState.errors.name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Escolha um Avatar</Label>
                <div className="grid grid-cols-6 gap-2">
                  {avatarOptions.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      className={`p-3 text-2xl rounded-lg border-2 transition-all hover:scale-110 ${
                        form.watch("avatar") === emoji
                          ? "border-purple-500 bg-purple-50 dark:bg-purple-900/20"
                          : "border-gray-200 dark:border-gray-600 hover:border-purple-300"
                      }`}
                      onClick={() => form.setValue("avatar", emoji)}
                      data-testid={`avatar-option-${emoji}`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowCreateForm(false)}
                  className="flex-1"
                  data-testid="button-cancel-profile"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={isCreating}
                  className="flex-1 auth-button"
                  data-testid="button-create-profile"
                >
                  {isCreating ? "Criando..." : "Criar Perfil"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="mt-12 text-center">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Escolha seu perfil para acessar o calendário compartilhado
        </p>
      </div>
    </div>
  );
}