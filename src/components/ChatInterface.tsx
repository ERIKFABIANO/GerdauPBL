import { useState } from "react";
import { Send } from "lucide-react";
import type { RequestFormClassification } from "./RequestForm";

interface Message {
  text: string;
  isBot: boolean;
}

interface ChatProps {
  onAutofillRequest?: (data: RequestFormClassification) => void;
}

export const ChatInterface = ({ onAutofillRequest }: ChatProps) => {
  const [messages, setMessages] = useState<Message[]>([
    { text: "Olá! Sou o ChatDau, assistente da Gerdau! Como posso ajudá-lo hoje?", isBot: true }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [pendingClassification, setPendingClassification] = useState<RequestFormClassification | null>(null);

  const classifyFallback = (t: string): any => {
    const s = t.toLowerCase();
    const contains = (k: string) => s.includes(k);
    let setor = "ti";
    let categoria = "Lentidão do Sistema";
    let subtipo = "NAVEGAÇÃO LENTA";
    if (contains("wi-fi") || contains("wifi")) {
      setor = "producao";
      categoria = "Problema de Conexão com a Internet";
      if (contains("pasta") || contains("rede")) subtipo = "SEM ACESSO À REDE (PASTAS)";
      else subtipo = "WI-FI DA FÁBRICA CAINDO";
    } else if (contains("nf-e") || contains("nf ") || contains("nota fiscal") || contains("sefaz")) {
      setor = "financeiro";
      categoria = "Sistema de Faturamento (NF-e)";
      subtipo = contains("sefaz") ? "SISTEMA DA SEFAZ FORA" : "ERRO AO EMITIR NF-E";
    } else if (contains("holerite") || contains("recibo")) {
      setor = "rh";
      categoria = "Portal do Colaborador";
      subtipo = "HOLERITE NÃO APARECE";
    } else if (contains("senha expirada")) {
      setor = "ti";
      categoria = "Erro de Login";
      subtipo = "SENHA EXPIRADA";
    } else if (contains("senha incorreta")) {
      setor = "ti";
      categoria = "Erro de Login";
      subtipo = "SENHA INCORRETA";
    } else if (contains("esqueci minha senha")) {
      setor = "ti";
      categoria = "Erro de Login";
      subtipo = "ESQUECI MINHA SENHA";
    } else if (contains("impressora")) {
      setor = s.includes("etiqueta") ? "producao" : "ti";
      categoria = "Impressora Não Funciona";
      subtipo = s.includes("offline") ? "IMPRESSORA OFFLINE" : s.includes("fila") ? "FILA DE IMPRESSÃO" : "PAPEL ATOLADO";
    }
    const prioridade = contains("não liga") || contains("sem conexão") || contains("sefaz") ? "alta" : contains("lento") || contains("queda") ? "media" : "media";
    const titulo = "Classificação automática para abertura de chamado";
    const descricao_pronta = `Descrição: ${t}. Solicito análise considerando o impacto operacional.`;
    return { setor_id: setor, categoria, subtipo, titulo, descricao_pronta, prioridade };
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = { text: input, isBot: false };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    
    if (pendingClassification) {
      const s = userMessage.text.trim().toLowerCase();
      const yes = ["sim", "pode abrir", "abrir", "ok", "isso", "confirmo", "quero", "por favor"].some(k => s.includes(k));
      const no = ["não", "nao", "não abrir", "deixa", "cancelar", "cancelado"].some(k => s.includes(k));
      if (yes) {
        onAutofillRequest?.(pendingClassification);
        setPendingClassification(null);
        setMessages(prev => [...prev, { text: "Perfeito — vou preparar o chamado e preencher o formulário abaixo com essa classificação. Se precisar de algo mais, estou à disposição.", isBot: true }]);
        return;
      }
      if (no) {
        setPendingClassification(null);
        setMessages(prev => [...prev, { text: "Tudo bem — não vou abrir o chamado agora. Se precisar de algo mais, estou à disposição.", isBot: true }]);
        return;
      }
      setMessages(prev => [...prev, { text: "Para prosseguir, responda “sim” para abrir ou “não” para não abrir. Se precisar de algo mais, estou à disposição.", isBot: true }]);
      return;
    }

    setLoading(true);
    try {
      const prompt = `Você é um assistente de suporte técnico interno (PT‑BR) da Gerdau. Sua função é ajudar o cliente a abrir um chamado, classificando corretamente o setor, a categoria (tipo de solicitação) e o detalhamento (subtipo), e produzir um texto pronto de descrição. Use apenas os valores permitidos abaixo e retorne um JSON exatamente no formato solicitado, sem texto extra.\n\nSetores e categorias permitidos:\n\n- ti (Tecnologia da Informação)\n  - Acesso Negado: ACESSO A PASTA, ACESSO A SISTEMA, USUÁRIO BLOQUEADO, ACESSO A ARQUIVO, ACESSO VPN\n  - Erro de Login: SENHA EXPIRADA, SENHA INCORRETA, ESQUECI MINHA SENHA, USUÁRIO BLOQUEADO, PROBLEMA NO TOKEN (MFA)\n  - Instalação de Software: INSTALAR PROGRAMA, ATUALIZAR PROGRAMA, ERRO AO INSTALAR, INSTALAR PLUGIN, DESINSTALAR PROGRAMA\n  - Backup de Dados: RESTAURAR ARQUIVO, FALHA NO BACKUP, VERIFICAR BACKUP, CONFIGURAR BACKUP\n  - Configuração de E-mail: NÃO ENVIA / RECEBE, CONFIGURAR EM CELULAR/PC, ASSINATURA DE E-MAIL, E-MAIL COMPARTILHADO\n  - Impressora Não Funciona: IMPRESSORA OFFLINE, FILA DE IMPRESSÃO, PAPEL ATOLADO, IMPRESSÃO FALHANDO\n  - Lentidão do Sistema: COMPUTADOR LENTO, SISTEMA DA EMPRESA LENTO, NAVEGAÇÃO LENTA, TRAVAMENTOS CURTOS\n\n- producao (Produção)\n  - Falha de Software: PROGRAMA TRAVANDO, PROGRAMA FECHA SOZINHO, MENSAGEM DE ERRO, ERRO EM SOFTWARE DE MÁQUINA, DADOS INCORRETOS\n  - Hardware Defeituoso: COMPUTADOR NÃO LIGA, PROBLEMA NO MONITOR, TECLADO / MOUSE, LEITOR CÓDIGO DE BARRAS, COLETOR DE DADOS\n  - Problema de Conexão com a Internet: SEM CONEXÃO (TOTAL), WI-FI DA FÁBRICA CAINDO, SEM ACESSO A SITES, PROBLEMA NO CABO, SEM ACESSO À REDE (PASTAS)\n  - Impressora Não Funciona: IMPRESSORA DE ETIQUETA, IMPRESSORA OFFLINE, FILA DE IMPRESSÃO, PAPEL ATOLADO\n  - Backup de Dados: RESTAURAR ARQUIVO, FALHA NO BACKUP, VERIFICAR BACKUP\n  - Configuração de E-mail: NÃO ENVIA / RECEBE, CONFIGURAR EM COLETOR, ASSINATURA DE E-MAIL\n  - Lentidão do Sistema: COMPUTADOR LENTO, SISTEMA DE PRODUÇÃO LENTO, TRAVAMENTOS CURTOS\n\n- financeiro (Financeiro)\n  - Sistema de Faturamento (NF-e): ERRO AO EMITIR NF-E, SISTEMA DA SEFAZ FORA, CANCELAR / CORRIGIR NF-E, ERRO NO CÁLCULO DE IMPOSTO, NUMERAÇÃO (SÉRIE) TRAVADA\n  - Contas a Pagar / Receber: LANÇAMENTO NÃO BAIXADO, ERRO AO IMPORTAR ARQUIVO (CNAB), PAGAMENTO NÃO REGISTRADO, DIVERGÊNCIA DE VALORES, CONSULTAR TÍTULO/BOLETO\n  - Relatórios e Fechamento: ERRO AO GERAR RELATÓRIO, DADOS INCORRETOS (BALANCETE), LENTIDÃO NO FECHAMENTO, SOLICITAR NOVO RELATÓRIO, PROBLEMA NA CONCILIAÇÃO\n  - Acesso a Sistemas Bancários: TOKEN NÃO FUNCIONA, SITE DO BANCO BLOQUEADO, ERRO NO PLUGIN DO BANCO, LIBERAR ACESSO (USUÁRIO NOVO), FALHA AO ENVIAR REMESSA\n\n- rh (Recursos Humanos)\n  - Folha de Pagamento: ERRO NO CÁLCULO (HORA EXTRA), DIVERGÊNCIA DE SALÁRIO, ERRO AO IMPORTAR EVENTOS, PROBLEMA NO CÁLCULO DE FÉRIAS, RECIBO (HOLERITE) NÃO GEROU\n  - Gestão de Ponto: PONTO NÃO REGISTRADO, ERRO NO RELÓGIO DE PONTO, AJUSTAR HORÁRIO (ATESTADO), BANCO DE HORAS INCORRETO, FALHA NA IMPORTAÇÃO (BATIDAS)\n  - Recrutamento e Seleção (Sistema ATS): VAGA NÃO PUBLICADA, ERRO AO MOVER CANDIDATO, PROBLEMA NA INTEGRAÇÃO (LINKEDIN), CANDIDATO NÃO RECEBEU E-MAIL, NÃO CONSIGO ACESSAR A VAGA\n  - Administração de Benefícios: ERRO NO PEDIDO (VT/VR), INCLUIR NOVO COLABORADOR, ALTERAR VALOR DO BENEFÍCIO, PROBLEMA NO SISTEMA (PLANO DE SAÚDE), VALOR DESCONTADO ERRADO\n  - Portal do Colaborador: FUNCIONÁRIO NÃO ACESSA, ERRO AO SUBIR DOCUMENTO, HOLERITE NÃO APARECE, ATUALIZAR DADOS CADASTRAIS, SOLICITAÇÃO DE FÉRIAS (ERRO)\n\nRegras:\n1) Sempre responda em PT‑BR e retorne SOMENTE JSON na estrutura definida (sem texto fora do JSON).\n2) Classifique setor → categoria → subtipo pelos termos e contexto do usuário. Utilize sinônimos.\n3) Se faltar informação essencial, inclua perguntas em \"perguntas_clareza\" (máx. 3).\n4) Gere \"titulo\" e \"descricao_pronta\" profissionais.\n5) Defina \"prioridade\" por impacto.\n6) Popule \"dados_extraidos\" e \"anexos_sugeridos\".\n7) Preencha \"confianca\" e \"justificativa_classificacao\".\n\nAgora classifique: ${userMessage.text}`;
      const r = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, mode: "classify" }),
      });
      const data = await r.json();
      const raw = String(data?.text || "");
      let json: any = null;
      try { json = JSON.parse(raw); } catch {
        const match = raw.match(/\{[\s\S]*\}/);
        if (match) {
          try { json = JSON.parse(match[0]); } catch {}
        }
      }
      if (json) {
        const resumo = json?.descricao_pronta || "Descrição gerada.";
        const info = `Classificação: Setor ${json?.setor_id}, ${json?.categoria} → ${json?.subtipo}.`;
        setPendingClassification(json);
        setMessages(prev => [...prev, { text: `${resumo}\n\n${info}\n\nDeseja abrir o chamado agora? Responda “sim” ou “não”.\n\nSe precisar de algo mais, estou à disposição.`, isBot: true }]);
      } else {
        const fallback = classifyFallback(userMessage.text);
        const resumo = fallback.descricao_pronta;
        const info = `Classificação: Setor ${fallback.setor_id}, ${fallback.categoria} → ${fallback.subtipo}.`;
        setPendingClassification(fallback);
        setMessages(prev => [...prev, { text: `${resumo}\n\n${info}\n\nDeseja abrir o chamado agora? Responda “sim” ou “não”.\n\nSe precisar de algo mais, estou à disposição.`, isBot: true }]);
      }
    } catch (e) {
      const botResponse = {
        text:
          "Sem problemas. Vou responder genericamente por enquanto. Conte mais.",
        isBot: true,
      };
      setMessages(prev => [...prev, botResponse]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="bg-card rounded-xl overflow-hidden border-2 border-secondary mb-6 animate-fade-in">
      <div className="bg-primary p-4 flex items-center gap-3">
        <img src="/gerdau.png" alt="Gerdau" className="w-10 h-10 flex-shrink-0" />
        <h2 className="text-primary-foreground font-semibold text-lg">ChatDau</h2>
      </div>
      
      <div className="bg-white p-6 min-h-[300px] max-h-[400px] overflow-y-auto">
        <div className="space-y-4">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex gap-3 animate-slide-up ${!message.isBot ? 'flex-row-reverse' : ''}`}
            >
              {message.isBot && (
                <img src="/gerdau.png" alt="Gerdau" className="w-8 h-8 flex-shrink-0" />
              )}
              <div
                className={`rounded-lg p-3 max-w-[80%] ${
                  message.isBot
                    ? 'bg-muted text-foreground'
                    : 'bg-secondary text-secondary-foreground'
                }`}
              >
                <p className="text-sm leading-relaxed">{message.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      <div className="bg-white border-t-2 border-secondary p-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Digite sua mensagem..."
            className="flex-1 px-4 py-2 border-2 border-muted rounded-full text-sm focus:outline-none focus:border-accent transition-smooth"
          />
          <button
            onClick={handleSend}
            className="w-10 h-10 rounded-full bg-accent hover:bg-accent/90 flex items-center justify-center button-hover flex-shrink-0"
            aria-label="Enviar mensagem"
            disabled={loading}
          >
            <Send className="w-5 h-5 text-accent-foreground" />
          </button>
        </div>
      </div>
    </div>
  );
};
