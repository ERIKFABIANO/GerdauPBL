import { CheckCircle, Home, MessageSquare } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "./ui/button";

interface SuccessModalProps {
  isOpen: boolean;
  protocolNumber: number;
  onClose: () => void;
}

export const SuccessModal = ({ isOpen, protocolNumber, onClose }: SuccessModalProps) => {
  const navigate = useNavigate();
  
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-card rounded-xl p-8 max-w-lg w-full text-center animate-slide-up">
        <div className="w-20 h-20 rounded-full bg-accent flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-12 h-12 text-accent-foreground" />
        </div>
        
        <h2 className="text-3xl font-bold text-card-foreground mb-4">
          OK — Recebemos sua solicitação
        </h2>
        
        <p className="text-muted-foreground mb-2">
          Seu pedido foi registrado e será respondido em até 24 horas.
        </p>
        
        <p className="text-lg font-semibold text-foreground mb-8">
          Número de protocolo: <span className="text-accent">#{protocolNumber}</span>
        </p>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            onClick={onClose}
            variant="outline"
            className="flex-1 border-2 border-secondary hover:bg-secondary hover:text-secondary-foreground button-hover"
          >
            <Home className="w-4 h-4 mr-2" />
            Voltar para Início
          </Button>
          
          <Button
            onClick={() => {
              onClose();
              navigate("/track-request", { state: { protocolNumber } });
            }}
            className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground button-hover"
          >
            <MessageSquare className="w-4 h-4 mr-2" />
            Acompanhar solicitação
          </Button>
        </div>
      </div>
    </div>
  );
};
