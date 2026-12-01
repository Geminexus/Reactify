import { z } from "zod";

import type { FieldOption } from "./field-types";
import type { FormSection } from "./form-sections";

/*
 * Dados fictícios das stories do formulário. O schema segue a forma do
 * `AgentsCreateBody` gerado pelo Orval (`modelConfig.model`, `autonomy`…),
 * escrito à mão porque o kit não importa o app (R5). Na tela de verdade, o
 * `schema` é o gerado: `import { AgentsCreateBody } from
 * "@/lib/api/generated/zod/agents/agents.zod"`.
 */
export const agentSchema = z.object({
  name: z.string().min(1).max(80),
  description: z.string().max(400).optional(),
  modelConfig: z.object({
    model: z.string().min(1),
    temperature: z.number().min(0).max(2).optional(),
  }),
  autonomy: z.enum(["supervisionado", "semi", "autonomo"]),
  capabilities: z.array(z.string()).min(1),
  ownerId: z.string().min(1),
  apiKey: z.string().min(20).optional(),
  maxIterations: z.number().int().min(2).max(50).optional(),
  notifyOnFinish: z.boolean().optional(),
  usesOwnKey: z.boolean().optional(),
  reviewAt: z.date().optional(),
});

export type AgentFormValues = z.infer<typeof agentSchema>;

export const modelOptions: FieldOption[] = [
  { value: "claude-sonnet", label: "Sonnet (equilíbrio)" },
  { value: "claude-haiku", label: "Haiku (rápido e barato)" },
  { value: "claude-opus", label: "Opus (raciocínio longo)" },
];

export const capabilityOptions: FieldOption[] = [
  { value: "web-search", label: "Busca na web" },
  { value: "read-files", label: "Ler arquivos" },
  { value: "send-email", label: "Enviar e-mail" },
  { value: "open-ticket", label: "Abrir chamado" },
  { value: "query-crm", label: "Consultar CRM" },
];

const people: FieldOption[] = [
  { value: "u-01", label: "Ana Lúcia Ferreira", description: "Atendimento" },
  { value: "u-02", label: "Bruno Takahashi", description: "Financeiro" },
  { value: "u-03", label: "Carla Mendonça", description: "Operações" },
  { value: "u-04", label: "Diego Albuquerque", description: "Jurídico" },
];

/** Busca fictícia com atraso de rede, para o autocomplete. */
export async function searchPeople(query: string): Promise<FieldOption[]> {
  await new Promise((resolve) => setTimeout(resolve, 400));
  const needle = query.trim().toLocaleLowerCase("pt-BR");
  return people.filter((person) => person.label.toLocaleLowerCase("pt-BR").includes(needle));
}

/** Rótulo fictício de um valor já salvo, para o autocomplete abrir a edição com o nome. */
export async function findPerson(value: string): Promise<FieldOption | null> {
  await new Promise((resolve) => setTimeout(resolve, 400));
  return people.find((person) => person.value === value) ?? null;
}

export const agentSections: FormSection<AgentFormValues>[] = [
  {
    id: "identity",
    title: "Identidade",
    description: "Como o agente aparece nas execuções e nas automações.",
    fields: [
      { type: "text", name: "name", label: "Nome", placeholder: "Triagem de chamados", colSpan: 8 },
      {
        type: "autocomplete",
        name: "ownerId",
        label: "Responsável",
        loadOptions: searchPeople,
        loadOption: findPerson,
        colSpan: 4,
      },
      {
        type: "textarea",
        name: "description",
        label: "Descrição",
        hint: "Uma frase sobre o que ele resolve. Só documenta; não muda a execução.",
        rows: 3,
      },
    ],
  },
  {
    id: "model",
    title: "Modelo e autonomia",
    fields: [
      {
        type: "select",
        name: "modelConfig.model",
        label: "Modelo",
        options: modelOptions,
        colSpan: 6,
      },
      {
        type: "slider",
        name: "modelConfig.temperature",
        label: "Temperatura",
        hint: "Mais baixo repete respostas; mais alto varia mais.",
        min: 0,
        max: 2,
        step: 0.1,
        colSpan: 6,
      },
      {
        type: "radio",
        name: "autonomy",
        label: "Autonomia",
        options: [
          {
            value: "supervisionado",
            label: "Supervisionado",
            description: "Pede aprovação antes de cada ação.",
          },
          {
            value: "semi",
            label: "Semiautônomo",
            description: "Pede aprovação só nas ações sensíveis.",
          },
          { value: "autonomo", label: "Autônomo", description: "Age sozinho dentro da política." },
        ],
      },
    ],
  },
  {
    id: "capabilities",
    title: "Capacidades",
    fields: [
      {
        type: "autocomplete",
        name: "capabilities",
        label: "Capacidades",
        hint: "O que o agente pode fazer durante a execução.",
        multiple: true,
        options: capabilityOptions,
      },
      { type: "switch", name: "usesOwnKey", label: "Usar chave própria do provedor" },
      {
        type: "secret",
        name: "apiKey",
        label: "Chave de API",
        hint: "Guardada cifrada; ninguém consegue ler depois de salva.",
        show: (values) => values.usesOwnKey === true,
      },
    ],
  },
  {
    id: "execution",
    title: "Execução",
    fields: [
      {
        type: "number",
        name: "maxIterations",
        label: "Máximo de passos",
        min: 2,
        max: 50,
        colSpan: 4,
      },
      { type: "date", name: "reviewAt", label: "Revisar em", colSpan: 4 },
      { type: "checkbox", name: "notifyOnFinish", label: "Avisar quando terminar", colSpan: 4 },
    ],
  },
];

export const agentDefaults: Partial<AgentFormValues> = {
  name: "",
  autonomy: "supervisionado",
  capabilities: [],
  modelConfig: { model: "", temperature: 0.7 },
};

/** Um agente já salvo, para os exemplos de edição. */
export const savedAgent: Partial<AgentFormValues> = {
  name: "Triagem de chamados",
  description: "Lê o chamado, classifica a urgência e encaminha para a fila certa.",
  ownerId: "u-03",
  modelConfig: { model: "claude-sonnet", temperature: 0.3 },
  autonomy: "semi",
  capabilities: ["read-files", "open-ticket"],
  maxIterations: 12,
  notifyOnFinish: true,
  usesOwnKey: true,
  reviewAt: new Date(2027, 0, 15),
};
