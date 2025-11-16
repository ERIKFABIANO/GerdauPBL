import { Info } from "lucide-react";

export const InfoBanner = () => {
  return (
    <div className="bg-warning border border-accent/30 rounded-xl p-4 mb-6 animate-fade-in">
      <div className="flex gap-3">
        <div className="flex-shrink-0">
          <div className="w-6 h-6 rounded-full bg-accent flex items-center justify-center">
            <Info className="w-4 h-4 text-accent-foreground" />
          </div>
        </div>
        <p className="text-sm text-warning-foreground leading-relaxed">
          Descreva de forma clara o que você precisa para que o Assistente Gerdau possa interpretar 
          e encaminhar sua solicitação ao setor responsável. Caso prefira, você também pode 
          preencher sua solicitação manualmente utilizando o formulário disponível.
        </p>
      </div>
    </div>
  );
};
