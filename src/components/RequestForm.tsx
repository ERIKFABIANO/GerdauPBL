import { useEffect, useMemo, useState, forwardRef, useImperativeHandle } from "react";
import { CheckCircle } from "lucide-react";
import { Button } from "./ui/button";
import { SuccessModal } from "./SuccessModal";
import { toast } from "sonner";

type Setor = { id: string; nome: string; tipos: string[] };

export type RequestFormClassification = {
  setor_id?: string;
  categoria?: string;
  subtipo?: string;
  descricao_pronta?: string;
};

export type RequestFormHandle = {
  applyClassification: (c: RequestFormClassification) => void;
};

export const RequestForm = forwardRef<RequestFormHandle>((_, ref) => {
  const [formData, setFormData] = useState({
    setor: "",
    tipo: "",
    subtipo: "",
    descricao: "",
    telefone: "",
    email: ""
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [protocolNumber, setProtocolNumber] = useState<number>(0);
  const [setores, setSetores] = useState<Setor[]>([]);
  const [loadingSetores, setLoadingSetores] = useState(true);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailTitle, setDetailTitle] = useState("");
  const [detailOptions, setDetailOptions] = useState<string[]>([]);
  const [attachments, setAttachments] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);

  const issueMap: Record<string, Record<string, string[]>> = useMemo(() => ({
    ti: {
      "Acesso Negado": [
        "ACESSO A PASTA",
        "ACESSO A SISTEMA",
        "USUÁRIO BLOQUEADO",
        "ACESSO A ARQUIVO",
        "ACESSO VPN"
      ],
      "Erro de Login": [
        "SENHA EXPIRADA",
        "SENHA INCORRETA",
        "ESQUECI MINHA SENHA",
        "USUÁRIO BLOQUEADO",
        "PROBLEMA NO TOKEN (MFA)"
      ],
      "Instalação de Software": [
        "INSTALAR PROGRAMA",
        "ATUALIZAR PROGRAMA",
        "ERRO AO INSTALAR",
        "INSTALAR PLUGIN",
        "DESINSTALAR PROGRAMA"
      ],
      "Backup de Dados": [
        "RESTAURAR ARQUIVO",
        "FALHA NO BACKUP",
        "VERIFICAR BACKUP",
        "CONFIGURAR BACKUP"
      ],
      "Configuração de E-mail": [
        "NÃO ENVIA / RECEBE",
        "CONFIGURAR EM CELULAR/PC",
        "ASSINATURA DE E-MAIL",
        "E-MAIL COMPARTILHADO"
      ],
      "Impressora Não Funciona": [
        "IMPRESSORA OFFLINE",
        "FILA DE IMPRESSÃO",
        "PAPEL ATOLADO",
        "IMPRESSÃO FALHANDO"
      ],
      "Lentidão do Sistema": [
        "COMPUTADOR LENTO",
        "SISTEMA DA EMPRESA LENTO",
        "NAVEGAÇÃO LENTA",
        "TRAVAMENTOS CURTOS"
      ]
    },
    producao: {
      "Falha de Software": [
        "PROGRAMA TRAVANDO",
        "PROGRAMA FECHA SOZINHO",
        "MENSAGEM DE ERRO",
        "ERRO EM SOFTWARE DE MÁQUINA",
        "DADOS INCORRETOS"
      ],
      "Hardware Defeituoso": [
        "COMPUTADOR NÃO LIGA",
        "PROBLEMA NO MONITOR",
        "TECLADO / MOUSE",
        "LEITOR CÓDIGO DE BARRAS",
        "COLETOR DE DADOS"
      ],
      "Problema de Conexão com a Internet": [
        "SEM CONEXÃO (TOTAL)",
        "WI-FI DA FÁBRICA CAINDO",
        "SEM ACESSO A SITES",
        "PROBLEMA NO CABO",
        "SEM ACESSO À REDE (PASTAS)"
      ],
      "Impressora Não Funciona": [
        "IMPRESSORA DE ETIQUETA",
        "IMPRESSORA OFFLINE",
        "FILA DE IMPRESSÃO",
        "PAPEL ATOLADO"
      ],
      "Backup de Dados": [
        "RESTAURAR ARQUIVO",
        "FALHA NO BACKUP",
        "VERIFICAR BACKUP"
      ],
      "Configuração de E-mail": [
        "NÃO ENVIA / RECEBE",
        "CONFIGURAR EM COLETOR",
        "ASSINATURA DE E-MAIL"
      ],
      "Lentidão do Sistema": [
        "COMPUTADOR LENTO",
        "SISTEMA DE PRODUÇÃO LENTO",
        "TRAVAMENTOS CURTOS"
      ]
    },
    financeiro: {
      "Sistema de Faturamento (NF-e)": [
        "ERRO AO EMITIR NF-E",
        "SISTEMA DA SEFAZ FORA",
        "CANCELAR / CORRIGIR NF-E",
        "ERRO NO CÁLCULO DE IMPOSTO",
        "NUMERAÇÃO (SÉRIE) TRAVADA"
      ],
      "Contas a Pagar / Receber": [
        "LANÇAMENTO NÃO BAIXADO",
        "ERRO AO IMPORTAR ARQUIVO (CNAB)",
        "PAGAMENTO NÃO REGISTRADO",
        "DIVERGÊNCIA DE VALORES",
        "CONSULTAR TÍTULO/BOLETO"
      ],
      "Relatórios e Fechamento": [
        "ERRO AO GERAR RELATÓRIO",
        "DADOS INCORRETOS (BALANCETE)",
        "LENTIDÃO NO FECHAMENTO",
        "SOLICITAR NOVO RELATÓRIO",
        "PROBLEMA NA CONCILIAÇÃO"
      ],
      "Acesso a Sistemas Bancários": [
        "TOKEN NÃO FUNCIONA",
        "SITE DO BANCO BLOQUEADO",
        "ERRO NO PLUGIN DO BANCO",
        "LIBERAR ACESSO (USUÁRIO NOVO)",
        "FALHA AO ENVIAR REMESSA"
      ]
    },
    rh: {
      "Folha de Pagamento": [
        "ERRO NO CÁLCULO (HORA EXTRA)",
        "DIVERGÊNCIA DE SALÁRIO",
        "ERRO AO IMPORTAR EVENTOS",
        "PROBLEMA NO CÁLCULO DE FÉRIAS",
        "RECIBO (HOLERITE) NÃO GEROU"
      ],
      "Gestão de Ponto": [
        "PONTO NÃO REGISTRADO",
        "ERRO NO RELÓGIO DE PONTO",
        "AJUSTAR HORÁRIO (ATESTADO)",
        "BANCO DE HORAS INCORRETO",
        "FALHA NA IMPORTAÇÃO (BATIDAS)"
      ],
      "Recrutamento e Seleção (Sistema ATS)": [
        "VAGA NÃO PUBLICADA",
        "ERRO AO MOVER CANDIDATO",
        "PROBLEMA NA INTEGRAÇÃO (LINKEDIN)",
        "CANDIDATO NÃO RECEBEU E-MAIL",
        "NÃO CONSIGO ACESSAR A VAGA"
      ],
      "Administração de Benefícios": [
        "ERRO NO PEDIDO (VT/VR)",
        "INCLUIR NOVO COLABORADOR",
        "ALTERAR VALOR DO BENEFÍCIO",
        "PROBLEMA NO SISTEMA (PLANO DE SAÚDE)",
        "VALOR DESCONTADO ERRADO"
      ],
      "Portal do Colaborador": [
        "FUNCIONÁRIO NÃO ACESSA",
        "ERRO AO SUBIR DOCUMENTO",
        "HOLERITE NÃO APARECE",
        "ATUALIZAR DADOS CADASTRAIS",
        "SOLICITAÇÃO DE FÉRIAS (ERRO)"
      ]
    }
  }), []);

  const tiposDisponiveis = useMemo(() => {
    if (!formData.setor) return [];
    const mapa = issueMap[formData.setor];
    if (mapa) return Object.keys(mapa);
    return setores.find((s) => s.id === formData.setor)?.tipos || [];
  }, [formData.setor, issueMap, setores]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const r = await fetch("/api/sectors");
        const data = await r.json();
        const lista: Setor[] = Array.isArray(data?.setores) ? data.setores : [];
        if (mounted) setSetores(lista);
      } catch {
        if (mounted)
          setSetores([
            {
              id: "ti",
              nome: "Tecnologia da Informação",
              tipos: [
                "Erro de login",
                "Problema no sistema",
                "Solicitar acesso",
                "Computador não liga",
              ],
            },
            {
              id: "producao",
              nome: "Produção",
              tipos: [
                "Parada de máquina",
                "Ajuste de linha",
                "Qualidade do produto",
                "Inspeção",
              ],
            },
            {
              id: "rh",
              nome: "Recursos Humanos",
              tipos: [
                "Dúvida sobre pagamento",
                "Atualização de cadastro",
                "Benefícios",
                "Férias e ponto",
              ],
            },
            {
              id: "financeiro",
              nome: "Financeiro",
              tipos: [
                "Solicitação de reembolso",
                "Dúvida sobre fatura",
                "Aprovação de despesa",
                "Boleto e notas",
              ],
            },
          ]);
      } finally {
        if (mounted) setLoadingSetores(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const urls = attachments.map((f) => URL.createObjectURL(f));
    setPreviews(urls);
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [attachments]);

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 2) return numbers;
    if (numbers.length <= 7) return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`;
    return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhone(e.target.value);
    setFormData(prev => ({ ...prev, telefone: formatted }));
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.setor) newErrors.setor = "Selecione um setor";
    if (!formData.tipo) newErrors.tipo = "Selecione o tipo de solicitação";
    const hasDetail = formData.setor && issueMap[formData.setor]?.[formData.tipo];
    if (hasDetail && !formData.subtipo) newErrors.subtipo = "Selecione o detalhamento do problema";
    if (!formData.descricao.trim()) newErrors.descricao = "Descreva sua solicitação";
    if (!formData.telefone) {
      newErrors.telefone = "Informe seu telefone";
    } else if (formData.telefone.replace(/\D/g, '').length < 11) {
      newErrors.telefone = "Telefone inválido";
    }
    if (!formData.email) {
      newErrors.email = "Informe seu e-mail";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "E-mail inválido";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error("Por favor, corrija os erros no formulário");
      return;
    }

    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const newProtocol = Math.floor(100000 + Math.random() * 900000);
    setProtocolNumber(newProtocol);
    setIsSubmitting(false);
    setShowSuccess(true);
  };

  const handleFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const allowed = ["image/jpeg", "image/png"];
    const valid: File[] = [];
    let rejected = 0;
    files.forEach((f) => {
      if (allowed.includes(f.type)) valid.push(f);
      else rejected++;
    });
    if (rejected) toast.error("Alguns arquivos foram rejeitados (apenas JPG/PNG)");
    setAttachments((prev) => [...prev, ...valid]);
    e.currentTarget.value = "";
  };

  const removeAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  useImperativeHandle(ref, () => ({
    applyClassification: (c: RequestFormClassification) => {
      const setorId = String(c.setor_id || "").toLowerCase();
      const categoria = c.categoria || "";
      const subtipo = c.subtipo || "";
      const descricaoPronta = c.descricao_pronta || "";
      setFormData((prev) => ({
        ...prev,
        setor: setorId || prev.setor,
        tipo: categoria || prev.tipo,
        subtipo: subtipo || prev.subtipo,
        descricao: descricaoPronta || prev.descricao,
      }));
      if (subtipo) setDetailOpen(false);
    },
  }));

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-4 animate-fade-in">
        {/* Setor */}
        <div className="border-2 border-secondary rounded-xl p-4">
          <label className="block text-sm font-medium text-foreground mb-2">
            *Setor
          </label>
          <select
            value={formData.setor}
            onChange={(e) => setFormData(prev => ({ ...prev, setor: e.target.value, tipo: "", subtipo: "" }))}
            className="w-full px-4 py-2 border-2 border-muted rounded-lg text-sm focus:outline-none focus:border-accent transition-smooth bg-white"
          >
            <option value="">
              {loadingSetores ? "Carregando setores..." : "Selecione o setor"}
            </option>
            {setores.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nome}
              </option>
            ))}
          </select>
          {errors.setor && <p className="text-destructive text-xs mt-1">{errors.setor}</p>}
        </div>

        {/* Tipo de solicitação */}
        <div className="border-2 border-secondary rounded-xl p-4">
          <label className="block text-sm font-medium text-foreground mb-2">
            *Tipo de solicitação
          </label>
          <select
            value={formData.tipo}
            onChange={(e) => {
              const novoTipo = e.target.value;
              setFormData(prev => ({ ...prev, tipo: novoTipo, subtipo: "" }));
              const options = issueMap[formData.setor]?.[novoTipo];
              if (options && options.length) {
                setDetailTitle(novoTipo);
                setDetailOptions(options);
                setDetailOpen(true);
              }
            }}
            className="w-full px-4 py-2 border-2 border-muted rounded-lg text-sm focus:outline-none focus:border-accent transition-smooth bg-white"
            disabled={!formData.setor}
          >
            <option value="">
              {formData.setor ? "Selecione o tipo" : "Selecione um setor primeiro"}
            </option>
            {tiposDisponiveis.map((tipo) => (
              <option key={tipo} value={tipo}>
                {tipo}
              </option>
            ))}
          </select>
          {errors.tipo && <p className="text-destructive text-xs mt-1">{errors.tipo}</p>}
          {formData.subtipo && (
            <p className="text-xs mt-2 text-muted-foreground">Detalhamento: <span className="font-medium text-foreground">{formData.subtipo}</span></p>
          )}
          {errors.subtipo && <p className="text-destructive text-xs mt-1">{errors.subtipo}</p>}
        </div>

        <div className="border-2 border-secondary rounded-xl p-4 mt-2">
          <label className="block text-sm font-medium text-foreground mb-2">
            Anexos (JPG/PNG)
          </label>
          <input
            type="file"
            accept="image/jpeg,image/png"
            multiple
            onChange={handleFilesChange}
            className="w-full px-4 py-2 border-2 border-muted rounded-lg text-sm focus:outline-none focus:border-accent transition-smooth bg-white"
          />
          {attachments.length > 0 && (
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {attachments.map((file, idx) => (
                <div key={idx} className="border-2 border-muted rounded-lg p-2 flex flex-col gap-2">
                  {previews[idx] && (
                    <img src={previews[idx]} alt={file.name} className="w-full h-24 object-cover rounded" />
                  )}
                  <div className="text-xs text-muted-foreground truncate">{file.name}</div>
                  <Button
                    variant="outline"
                    className="text-xs"
                    onClick={() => removeAttachment(idx)}
                  >
                    Remover
                  </Button>
                </div>
              ))}
            </div>
          )}
          <p className="text-xs text-muted-foreground mt-2">Opcional. Aceita imagens JPG/PNG.</p>
        </div>

        

        {/* Descrição */}
        <div className="border-2 border-secondary rounded-xl p-4">
          <label className="block text-sm font-medium text-foreground mb-2">
            *Descrição da solicitação
          </label>
          <textarea
            value={formData.descricao}
            onChange={(e) => setFormData(prev => ({ ...prev, descricao: e.target.value }))}
            placeholder="Descreva detalhadamente sua solicitação"
            rows={4}
            className="w-full px-4 py-2 border-2 border-muted rounded-lg text-sm focus:outline-none focus:border-accent transition-smooth resize-none"
          />
          {errors.descricao && <p className="text-destructive text-xs mt-1">{errors.descricao}</p>}
        </div>

        {/* Telefone */}
        <div className="border-2 border-secondary rounded-xl p-4">
          <label className="block text-sm font-medium text-foreground mb-2">
            *Telefone
          </label>
          <input
            type="tel"
            value={formData.telefone}
            onChange={handlePhoneChange}
            placeholder="Informe um telefone com DDD"
            maxLength={15}
            className="w-full px-4 py-2 border-2 border-muted rounded-lg text-sm focus:outline-none focus:border-accent transition-smooth"
          />
          {errors.telefone && <p className="text-destructive text-xs mt-1">{errors.telefone}</p>}
        </div>

        {/* E-mail */}
        <div className="border-2 border-secondary rounded-xl p-4">
          <label className="block text-sm font-medium text-foreground mb-2">
            *E-mail
          </label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
            placeholder="Informe um e-mail"
            className="w-full px-4 py-2 border-2 border-muted rounded-lg text-sm focus:outline-none focus:border-accent transition-smooth"
          />
          {errors.email && <p className="text-destructive text-xs mt-1">{errors.email}</p>}
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold py-6 rounded-xl text-base flex items-center justify-center gap-2 button-hover"
        >
          {isSubmitting ? (
            "ENVIANDO..."
          ) : (
            <>
              ENVIAR SOLICITAÇÃO
              <CheckCircle className="w-5 h-5" />
            </>
          )}
        </Button>
      </form>

      <SuccessModal 
        isOpen={showSuccess}
        protocolNumber={protocolNumber}
        onClose={() => {
          setShowSuccess(false);
          setFormData({ setor: "", tipo: "", subtipo: "", descricao: "", telefone: "", email: "" });
          setAttachments([]);
        }} 
      />

      {detailOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-card rounded-xl p-6 max-w-lg w-full animate-slide-up">
            <h3 className="text-xl font-bold text-card-foreground mb-4">{detailTitle}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-6">
              {detailOptions.map((opt) => (
                <button
                  key={opt}
                  onClick={() => {
                    setFormData(prev => ({ ...prev, subtipo: opt }));
                    setDetailOpen(false);
                  }}
                  className="px-3 py-2 border-2 border-secondary rounded-lg text-sm hover:bg-secondary hover:text-secondary-foreground transition-smooth text-left"
                >
                  {opt}
                </button>
              ))}
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1 border-2 border-secondary"
                onClick={() => {
                  setDetailOpen(false);
                }}
              >
                Cancelar
              </Button>
              <Button
                className="flex-1 bg-accent text-accent-foreground"
                onClick={() => setDetailOpen(false)}
              >
                Confirmar
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
});
