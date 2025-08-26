import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Heart, Calendar, List, MessageCircle, LogOut } from "lucide-react";

export default function Header() {
  const { user } = useAuth();
  const [location, setLocation] = useLocation();

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const getDisplayName = () => {
    if (user?.firstName && user?.partnerName) {
      return `${user.firstName} & ${user.partnerName}`;
    }
    if (user?.firstName) {
      return user.firstName;
    }
    return user?.email || "Couple";
  };

  const isActiveTab = (path: string) => {
    if (path === "/" && (location === "/" || location === "/calendar")) return true;
    return location === path;
  };

  return (
    <header className="bg-neuma-bg border-b border-neuma-surface p-4">
      <div className="max-w-6xl mx-auto flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <div className="neuma-card shadow-neuma-small rounded-xl w-12 h-12 flex items-center justify-center">
            <Heart className="text-xl text-neuma-accent" size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-neuma-text" data-testid="text-app-title">Couple Calendar</h1>
            <p className="text-sm text-neuma-text opacity-70" data-testid="text-couple-names">
              {getDisplayName()}
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          {/* Navigation Tabs */}
          <nav className="flex space-x-2">
            <Button
              variant="ghost"
              onClick={() => setLocation("/")}
              className={`neuma-button shadow-neuma-small px-4 py-2 rounded-xl text-neuma-text font-medium ${
                isActiveTab("/") ? "tab-active" : ""
              }`}
              data-testid="button-nav-calendar"
            >
              <Calendar className="mr-2" size={16} />
              Calendar
            </Button>
            <Button
              variant="ghost"
              onClick={() => setLocation("/lists")}
              className={`neuma-button shadow-neuma-small px-4 py-2 rounded-xl text-neuma-text font-medium ${
                isActiveTab("/lists") ? "tab-active" : ""
              }`}
              data-testid="button-nav-lists"
            >
              <List className="mr-2" size={16} />
              Lists
            </Button>
            <Button
              variant="ghost"
              onClick={() => setLocation("/chat")}
              className={`neuma-button shadow-neuma-small px-4 py-2 rounded-xl text-neuma-text font-medium ${
                isActiveTab("/chat") ? "tab-active" : ""
              }`}
              data-testid="button-nav-chat"
            >
              <MessageCircle className="mr-2" size={16} />
              Chat
            </Button>
          </nav>
          
          <Button
            variant="ghost"
            onClick={handleLogout}
            className="neuma-button shadow-neuma-small p-3 rounded-xl text-neuma-text"
            data-testid="button-logout"
          >
            <LogOut size={16} />
          </Button>
        </div>
      </div>
    </header>
  );
}
