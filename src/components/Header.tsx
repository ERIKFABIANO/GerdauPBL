import { Search, User } from "lucide-react";
import { useState } from "react";
import { ProfileModal } from "./ProfileModal";

export const Header = () => {
  const [showProfile, setShowProfile] = useState(false);

  return (
    <>
      <header className="bg-primary text-primary-foreground py-3 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm">
            <span className="opacity-80">Página inicial</span>
            <span className="opacity-60">›</span>
            <span className="opacity-80">Serviços</span>
            <span className="opacity-60">›</span>
            <span>Fazer uma solicitação</span>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="relative hidden md:block">
              <input
                type="text"
                placeholder="Pesquisar"
                className="bg-white text-foreground px-4 py-1.5 pr-10 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-accent w-64"
              />
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            </div>
            
            <button
              onClick={() => setShowProfile(true)}
              className="flex items-center gap-2 hover:opacity-80 transition-smooth"
            >
              <span className="text-accent font-semibold">Nexus Team</span>
              <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center">
                <User className="w-5 h-5 text-primary" />
              </div>
            </button>
          </div>
        </div>
      </header>
      
      <ProfileModal isOpen={showProfile} onClose={() => setShowProfile(false)} />
    </>
  );
};
