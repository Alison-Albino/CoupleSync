import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8 bg-neuma-bg">
      <div className="neuma-card rounded-3xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="neuma-card shadow-neuma-small rounded-2xl w-20 h-20 mx-auto mb-4 flex items-center justify-center">
            <Heart className="text-3xl text-neuma-accent" size={32} />
          </div>
          <h1 className="text-2xl font-bold text-neuma-text mb-2" data-testid="app-title">
            Couple Calendar
          </h1>
          <p className="text-neuma-text opacity-70" data-testid="app-subtitle">
            Your shared moments, together
          </p>
        </div>

        <div className="space-y-6">
          <Button
            onClick={handleLogin}
            className="w-full gradient-accent text-white py-3 rounded-xl font-semibold shadow-neuma-small hover:shadow-neuma transition-all duration-200"
            data-testid="button-login"
          >
            Sign In Together
          </Button>

          <div className="text-center">
            <p className="text-neuma-text opacity-70 text-sm">
              Share your special moments, plan together, and stay connected
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
