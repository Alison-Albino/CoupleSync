import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import { ProfileProvider, useProfileContext } from "@/hooks/use-profile-context";
import { useProfiles } from "@/hooks/use-profiles";
import NotFound from "@/pages/not-found";
import AuthPage from "@/pages/auth-page";
import ProfilesPage from "@/pages/profiles-page";
import Home from "@/pages/home";
import Calendar from "@/pages/calendar";
import Lists from "@/pages/lists";
import Chat from "@/pages/chat";
import { Loader2 } from "lucide-react";

function AppContent() {
  const { user, isLoading: authLoading } = useAuth();
  const { selectedProfile, setSelectedProfile } = useProfileContext();
  const { profiles, isLoading: profilesLoading } = useProfiles();

  // Show loading while checking authentication
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50 dark:from-gray-900 dark:via-purple-900 dark:to-indigo-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-purple-500 mx-auto mb-4" />
          <p className="text-lg text-gray-600 dark:text-gray-300">Carregando...</p>
        </div>
      </div>
    );
  }

  // Show auth page if not logged in
  if (!user) {
    return <AuthPage />;
  }

  // Show profiles page if no profile selected or profiles are loading
  if (profilesLoading || !selectedProfile) {
    const handleSelectProfile = (profileId: string) => {
      const profile = profiles.find(p => p.id === profileId);
      if (profile) {
        setSelectedProfile(profile);
      }
    };

    if (profilesLoading) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50 dark:from-gray-900 dark:via-purple-900 dark:to-indigo-900 flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin text-purple-500 mx-auto mb-4" />
            <p className="text-lg text-gray-600 dark:text-gray-300">Carregando perfis...</p>
          </div>
        </div>
      );
    }

    return <ProfilesPage onSelectProfile={handleSelectProfile} />;
  }

  // Show main app with selected profile
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/calendar" component={Calendar} />
      <Route path="/lists" component={Lists} />
      <Route path="/chat" component={Chat} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ProfileProvider>
          <TooltipProvider>
            <Toaster />
            <AppContent />
          </TooltipProvider>
        </ProfileProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
