import { Header } from "@/components/Header";
import { InfoBanner } from "@/components/InfoBanner";
import { ChatInterface } from "@/components/ChatInterface";
import { RequestForm } from "@/components/RequestForm";
import { useRef } from "react";
import type { RequestFormHandle } from "@/components/RequestForm";

const Index = () => {
  const formRef = useRef<RequestFormHandle>(null);
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 py-8">
        <InfoBanner />
        
        <ChatInterface onAutofillRequest={(data) => formRef.current?.applyClassification(data)} />
        
        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-4 bg-background text-muted-foreground font-medium">
              OU PREENCHA MANUALMENTE
            </span>
          </div>
        </div>
        
        <RequestForm ref={formRef} />
      </main>
    </div>
  );
};

export default Index;
