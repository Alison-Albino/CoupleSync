import { createContext, ReactNode, useContext, useState } from "react";
import { Profile } from "@shared/schema";

type ProfileContextType = {
  selectedProfile: Profile | null;
  setSelectedProfile: (profile: Profile | null) => void;
};

export const ProfileContext = createContext<ProfileContextType | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);

  return (
    <ProfileContext.Provider
      value={{
        selectedProfile,
        setSelectedProfile,
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfileContext() {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error("useProfileContext must be used within a ProfileProvider");
  }
  return context;
}