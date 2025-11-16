import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import fs from "fs";
import { PDFParse } from "pdf-parse";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiKey = env.GEMINI_API_KEY || env.VITE_GEMINI_API_KEY || "";
  const pdfPath = env.PDF_PATH || "c:\\Users\\erikt\\Downloads\\Gerdau Projeto\\chamados_setores_corrigidos-2025-11-14T21-11-38.pdf";
  let cachedSectors: any = null;
  return {
    server: {
      host: "::",
      port: 8080,
    },
    plugins: [
      react(),
      mode === "development" && componentTagger(),
      {
        name: "gemini-proxy",
        configureServer(server) {
          server.middlewares.use("/api/gemini", async (req, res) => {
            if (req.method !== "POST") {
              res.statusCode = 405;
              res.end("Method not allowed");
              return;
            }
            if (!apiKey) {
              res.statusCode = 500;
              res.end("Missing GEMINI_API_KEY");
              return;
            }
            try {
              const chunks: Uint8Array[] = [];
              for await (const chunk of req) chunks.push(chunk as Uint8Array);
              const bodyStr = Buffer.concat(chunks).toString();
              const body = bodyStr ? JSON.parse(bodyStr) : {};
              const prompt: string = body?.prompt || "";
              const mode: string = body?.mode || "chat";
              const model: string = body?.model || "gemini-1.5-flash";
              const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
              const r = await fetch(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  contents: [
                    {
                      role: "user",
                      parts: [
                        {
                          text:
                            mode === "classify"
                              ?
                              // classificação estruturada
                              (
                                "Você é um assistente de suporte técnico interno (PT‑BR) da Gerdau. Sua função é ajudar o cliente a abrir um chamado, classificando corretamente o setor, a categoria (tipo de solicitação) e o detalhamento (subtipo), e produzir um texto pronto de descrição. Use apenas os valores permitidos abaixo e retorne um JSON exatamente no formato solicitado, sem texto extra.\n\nSetores e categorias permitidos:\n\n- ti (Tecnologia da Informação)\n  - Acesso Negado: ACESSO A PASTA, ACESSO A SISTEMA, USUÁRIO BLOQUEADO, ACESSO A ARQUIVO, ACESSO VPN\n  - Erro de Login: SENHA EXPIRADA, SENHA INCORRETA, ESQUECI MINHA SENHA, USUÁRIO BLOQUEADO, PROBLEMA NO TOKEN (MFA)\n  - Instalação de Software: INSTALAR PROGRAMA, ATUALIZAR PROGRAMA, ERRO AO INSTALAR, INSTALAR PLUGIN, DESINSTALAR PROGRAMA\n  - Backup de Dados: RESTAURAR ARQUIVO, FALHA NO BACKUP, VERIFICAR BACKUP, CONFIGURAR BACKUP\n  - Configuração de E-mail: NÃO ENVIA / RECEBE, CONFIGURAR EM CELULAR/PC, ASSINATURA DE E-MAIL, E-MAIL COMPARTILHADO\n  - Impressora Não Funciona: IMPRESSORA OFFLINE, FILA DE IMPRESSÃO, PAPEL ATOLADO, IMPRESSÃO FALHANDO\n  - Lentidão do Sistema: COMPUTADOR LENTO, SISTEMA DA EMPRESA LENTO, NAVEGAÇÃO LENTA, TRAVAMENTOS CURTOS\n\n- producao (Produção)\n  - Falha de Software: PROGRAMA TRAVANDO, PROGRAMA FECHA SOZINHO, MENSAGEM DE ERRO, ERRO EM SOFTWARE DE MÁQUINA, DADOS INCORRETOS\n  - Hardware Defeituoso: COMPUTADOR NÃO LIGA, PROBLEMA NO MONITOR, TECLADO / MOUSE, LEITOR CÓDIGO DE BARRAS, COLETOR DE DADOS\n  - Problema de Conexão com a Internet: SEM CONEXÃO (TOTAL), WI-FI DA FÁBRICA CAINDO, SEM ACESSO A SITES, PROBLEMA NO CABO, SEM ACESSO À REDE (PASTAS)\n  - Impressora Não Funciona: IMPRESSORA DE ETIQUETA, IMPRESSORA OFFLINE, FILA DE IMPRESSÃO, PAPEL ATOLADO\n  - Backup de Dados: RESTAURAR ARQUIVO, FALHA NO BACKUP, VERIFICAR BACKUP\n  - Configuração de E-mail: NÃO ENVIA / RECEBE, CONFIGURAR EM COLETOR, ASSINATURA DE E-MAIL\n  - Lentidão do Sistema: COMPUTADOR LENTO, SISTEMA DE PRODUÇÃO LENTO, TRAVAMENTOS CURTOS\n\n- financeiro (Financeiro)\n  - Sistema de Faturamento (NF-e): ERRO AO EMITIR NF-E, SISTEMA DA SEFAZ FORA, CANCELAR / CORRIGIR NF-E, ERRO NO CÁLCULO DE IMPOSTO, NUMERAÇÃO (SÉRIE) TRAVADA\n  - Contas a Pagar / Receber: LANÇAMENTO NÃO BAIXADO, ERRO AO IMPORTAR ARQUIVO (CNAB), PAGAMENTO NÃO REGISTRADO, DIVERGÊNCIA DE VALORES, CONSULTAR TÍTULO/BOLETO\n  - Relatórios e Fechamento: ERRO AO GERAR RELATÓRIO, DADOS INCORRETOS (BALANCETE), LENTIDÃO NO FECHAMENTO, SOLICITAR NOVO RELATÓRIO, PROBLEMA NA CONCILIAÇÃO\n  - Acesso a Sistemas Bancários: TOKEN NÃO FUNCIONA, SITE DO BANCO BLOQUEADO, ERRO NO PLUGIN DO BANCO, LIBERAR ACESSO (USUÁRIO NOVO), FALHA AO ENVIAR REMESSA\n\n- rh (Recursos Humanos)\n  - Folha de Pagamento: ERRO NO CÁLCULO (HORA EXTRA), DIVERGÊNCIA DE SALÁRIO, ERRO AO IMPORTAR EVENTOS, PROBLEMA NO CÁLCULO DE FÉRIAS, RECIBO (HOLERITE) NÃO GEROU\n  - Gestão de Ponto: PONTO NÃO REGISTRADO, ERRO NO RELÓGIO DE PONTO, AJUSTAR HORÁRIO (ATESTADO), BANCO DE HORAS INCORRETO, FALHA NA IMPORTAÇÃO (BATIDAS)\n  - Recrutamento e Seleção (Sistema ATS): VAGA NÃO PUBLICADA, ERRO AO MOVER CANDIDATO, PROBLEMA NA INTEGRAÇÃO (LINKEDIN), CANDIDATO NÃO RECEBEU E-MAIL, NÃO CONSIGO ACESSAR A VAGA\n  - Administração de Benefícios: ERRO NO PEDIDO (VT/VR), INCLUIR NOVO COLABORADOR, ALTERAR VALOR DO BENEFÍCIO, PROBLEMA NO SISTEMA (PLANO DE SAÚDE), VALOR DESCONTADO ERRADO\n  - Portal do Colaborador: FUNCIONÁRIO NÃO ACESSA, ERRO AO SUBIR DOCUMENTO, HOLERITE NÃO APARECE, ATUALIZAR DADOS CADASTRAIS, SOLICITAÇÃO DE FÉRIAS (ERRO)\n\nFormato de saída JSON:\n{\n  \"setor_id\": \"ti|producao|financeiro|rh\",\n  \"categoria\": \"string\",\n  \"subtipo\": \"string\",\n  \"titulo\": \"string\",\n  \"descricao_pronta\": \"string\",\n  \"perguntas_clareza\": [\"string\"],\n  \"prioridade\": \"baixa|media|alta\",\n  \"tags\": [\"string\"],\n  \"dados_extraidos\": {\n    \"local\": \"string|null\",\n    \"dispositivo\": \"string|null\",\n    \"impacto\": \"string|null\",\n    \"frequencia\": \"string|null\",\n    \"usuario\": \"string|null\",\n    \"anexos_sugeridos\": [\"string\"]\n  },\n  \"confianca\": 0.0,\n  \"justificativa_classificacao\": \"string\"\n}\n\nClassifique agora: " + String(prompt || "")
                              )
                              :
                              (
                                "Responda qualquer pergunta em português, de forma curta, clara e útil. Se não houver contexto suficiente, faça suposições razoáveis e siga em frente.\n\nPergunta: " + String(prompt || "")
                              ),
                        },
                      ],
                    },
                  ],
                  generationConfig: mode === "classify" ? { responseMimeType: "application/json", temperature: 0.2, topP: 0.9 } : { temperature: 0.8 },
                }),
              });
              const data = await r.json();
              const parts = data?.candidates?.[0]?.content?.parts || [];
              let text = "";
              if (mode === "classify" && Array.isArray(parts)) {
                for (const p of parts) {
                  if (typeof p?.text === "string" && p.text.trim().startsWith("{")) {
                    text = p.text.trim();
                    break;
                  }
                  const inline = (p as any)?.inlineData;
                  if (inline?.mimeType === "application/json" && typeof inline?.data === "string") {
                    try {
                      const decoded = Buffer.from(inline.data, "base64").toString("utf-8");
                      if (decoded.trim()) {
                        text = decoded.trim();
                        break;
                      }
                    } catch {}
                  }
                }
              }
              if (!text) {
                const combined = Array.isArray(parts)
                  ? parts
                      .map((p: any) => (typeof p?.text === "string" ? p.text : ""))
                      .filter(Boolean)
                      .join("\n")
                  : "";
                text =
                  combined ||
                  "Certo. Posso responder sobre qualquer assunto por enquanto. O que mais você precisa?";
              }
              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify({ text }));
            } catch (e: any) {
              res.statusCode = 500;
              res.setHeader("Content-Type", "application/json");
              res.end(
                JSON.stringify({ error: e?.message || "Unexpected error" })
              );
            }
          });
          server.middlewares.use("/api/sectors", async (req, res) => {
            if (req.method !== "GET") {
              res.statusCode = 405;
              res.end("Method not allowed");
              return;
            }
            try {
              if (cachedSectors) {
                res.setHeader("Content-Type", "application/json");
                res.end(JSON.stringify(cachedSectors));
                return;
              }
              if (!fs.existsSync(pdfPath)) {
                const fallback = {
                  setores: [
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
                      ],
                    },
                    {
                      id: "financeiro",
                      nome: "Financeiro",
                      tipos: [
                        "Solicitação de reembolso",
                        "Dúvida sobre fatura",
                        "Aprovação de despesa",
                      ],
                    },
                    {
                      id: "operacoes",
                      nome: "Operações",
                      tipos: [
                        "Reparo elétrico",
                        "Vazamento",
                        "Equipamento danificado",
                      ],
                    },
                    {
                      id: "seguranca",
                      nome: "Segurança",
                      tipos: [
                        "Incidente",
                        "Solicitação de EPI",
                        "Treinamento de segurança",
                      ],
                    },
                  ],
                };
                cachedSectors = fallback;
                res.setHeader("Content-Type", "application/json");
                res.end(JSON.stringify(fallback));
                return;
              }
              const buffer = fs.readFileSync(pdfPath);
              const parser = new PDFParse({ data: buffer });
              const parsed = await parser.getText({ lineEnforce: true, lineThreshold: 6 });
              const text = String(parsed?.text || "");
              if (!apiKey) {
                throw new Error("Missing GEMINI_API_KEY");
              }
              const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
              const r = await fetch(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  contents: [
                    {
                      role: "user",
                      parts: [
                        {
                          text:
                            "A partir do texto do PDF de chamados, gere APENAS um JSON no formato { setores: [ { id: 'slug-sem-acentos', nome: 'Nome', tipos: ['tipo1', 'tipo2'] } ] }. Agrupe corretamente tipos por setor. Não inclua explicações. Texto:\n\n" +
                            text,
                        },
                      ],
                    },
                  ],
                }),
              });
              const data = await r.json();
              const parts = data?.candidates?.[0]?.content?.parts || [];
              const combined = Array.isArray(parts)
                ? parts
                    .map((p: any) => (typeof p?.text === "string" ? p.text : ""))
                    .filter(Boolean)
                    .join("\n")
                : "";
              let json = null as any;
              try {
                const trimmed = combined.trim();
                const start = trimmed.indexOf("{");
                const end = trimmed.lastIndexOf("}");
                if (start !== -1 && end !== -1 && end > start) {
                  const slice = trimmed.slice(start, end + 1);
                  json = JSON.parse(slice);
                }
              } catch {}
              const result = json && Array.isArray(json.setores) && json.setores.length > 0
                ? json
                : {
                    setores: [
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
                    ],
                  };
              cachedSectors = result;
              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify(result));
            } catch (e: any) {
              res.statusCode = 500;
              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify({ error: e?.message || "Unexpected error" }));
            }
          });
        },
      },
    ].filter(Boolean),
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
