import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/Header";
import { ArrowLeft, RefreshCw } from "lucide-react";

type StatusType = "aberta" | "aprovada" | "fechada";

interface StatusConfig {
  label: string;
  color: string;
  bgColor: string;
}

const statusConfig: Record<StatusType, StatusConfig> = {
  aberta: {
    label: "Aberta",
    color: "text-[#F4C300]",
    bgColor: "bg-[#F4C300]/10 border-[#F4C300]"
  },
  aprovada: {
    label: "Em análise/Aprovada",
    color: "text-[#1A4A70]",
    bgColor: "bg-[#1A4A70]/10 border-[#1A4A70]"
  },
  fechada: {
    label: "Fechada",
    color: "text-[#1B873E]",
    bgColor: "bg-[#1B873E]/10 border-[#1B873E]"
  }
};

export default function TrackRequest() {
  const navigate = useNavigate();
  const location = useLocation();
  const protocolNumber = location.state?.protocolNumber || Math.floor(100000 + Math.random() * 900000);
  
  const [status, setStatus] = useState<StatusType>("aberta");
  const [isUpdating, setIsUpdating] = useState(false);

  const handleUpdateStatus = () => {
    setIsUpdating(true);
    setTimeout(() => {
      setStatus(prev => {
        if (prev === "aberta") return "aprovada";
        if (prev === "aprovada") return "fechada";
        return "aberta";
      });
      setIsUpdating(false);
    }, 800);
  };

  const currentStatus = statusConfig[status];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="max-w-4xl mx-auto px-6 py-8">
        <div className="bg-card rounded-xl border-2 border-secondary p-8 animate-fade-in">
          <h1 className="text-3xl font-bold text-foreground mb-8 text-center">
            Acompanhar Solicitação
          </h1>

          <div className="space-y-6">
            {/* Protocol Card */}
            <div className="bg-muted/30 rounded-lg p-6 border-2 border-secondary">
              <div className="text-center">
                <p className="text-muted-foreground text-sm mb-2">Número do Protocolo</p>
                <p className="text-3xl font-bold text-primary">
                  #CH2025-{String(protocolNumber).slice(0, 3)}
                </p>
              </div>
            </div>

            {/* Status Card */}
            <div className={`rounded-lg p-6 border-2 transition-all ${currentStatus.bgColor}`}>
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-3">Status da Solicitação</p>
                <div className={`inline-flex items-center gap-2 px-6 py-3 rounded-full ${currentStatus.bgColor} border-2`}>
                  <div className={`w-3 h-3 rounded-full ${currentStatus.color.replace('text-', 'bg-')}`} />
                  <span className={`text-xl font-semibold ${currentStatus.color}`}>
                    {currentStatus.label}
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button
                onClick={handleUpdateStatus}
                disabled={isUpdating}
                className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground font-semibold py-6 rounded-xl button-hover"
              >
                {isUpdating ? (
                  <>
                    <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                    Atualizando...
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-5 h-5 mr-2" />
                    Atualizar Status
                  </>
                )}
              </Button>
              
              <Button
                onClick={() => navigate("/")}
                variant="outline"
                className="flex-1 border-2 border-secondary hover:bg-secondary hover:text-secondary-foreground font-semibold py-6 rounded-xl button-hover"
              >
                <ArrowLeft className="w-5 h-5 mr-2" />
                Voltar para Início
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
