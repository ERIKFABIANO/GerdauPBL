import { X, User, Mail } from "lucide-react";
import { Button } from "./ui/button";

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProfileModal = ({ isOpen, onClose }: ProfileModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-card rounded-xl p-6 max-w-md w-full relative animate-slide-up">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-smooth"
        >
          <X className="w-5 h-5" />
        </button>
        
        <div className="flex flex-col items-center text-center">
          <div className="w-20 h-20 rounded-full bg-accent flex items-center justify-center mb-4">
            <User className="w-10 h-10 text-primary" />
          </div>
          
          <h2 className="text-2xl font-bold text-card-foreground mb-2">Nexus Team</h2>
          
          <div className="flex items-center gap-2 text-muted-foreground mb-6">
            <Mail className="w-4 h-4" />
            <span>nexus@gerdau.com</span>
          </div>
          
          <Button
            variant="destructive"
            className="w-full"
            onClick={() => {
              onClose();
              // Handle logout logic here
            }}
          >
            Sair
          </Button>
        </div>
      </div>
    </div>
  );
};
