import { z } from "zod";

import type { FieldConfig } from "@geminexus/reactify/components/form/field-types";
import type { FormSection } from "@geminexus/reactify/components/form/form-sections";
import { categoryOptions, channelOptions, findPerson, searchPeople } from "./product-form.fixtures";

/*
 * Dados das stories de campos (`fields*.stories.tsx`): um campo de exemplo
 * por tipo do registro, todos num schema só. Cada story é um `FormBuilder`
 * de um campo: o campo nunca se usa solto, sempre pela config.
 */
export const fieldsSchema = z.object({
  text: z.string().min(1),
  textarea: z.string().min(1),
  number: z.number().int().min(2).max(50),
  currency: z.number().min(1),
  otp: z.string().length(6),
  tags: z.array(z.string()).max(5).optional(),
  color: z.string().optional(),
  select: z.string().min(1),
  autocomplete: z.string().min(1),
  channels: z.array(z.string()).min(1),
  checkbox: z.literal(true),
  switch: z.boolean().optional(),
  radio: z.enum(["pickup", "standard", "express"]),
  slider: z.number().min(0).max(50),
  date: z.date(),
  time: z.iso.time().optional(),
  secret: z.string().min(20),
  file: z.array(z.instanceof(File)).min(1, "Anexe ao menos um arquivo."),
});
export type FieldsValues = z.infer<typeof fieldsSchema>;

export const sampleFields: Record<keyof FieldsValues, FieldConfig<FieldsValues>> = {
  text: { type: "text", name: "text", label: "Nome do cliente", placeholder: "Mercado Bom Preço" },
  textarea: {
    type: "textarea",
    name: "textarea",
    label: "Observações do pedido",
    hint: "O que a equipe de entrega precisa saber.",
  },
  number: { type: "number", name: "number", label: "Quantidade por caixa", min: 2, max: 50 },
  currency: { type: "currency", name: "currency", label: "Limite de crédito mensal" },
  otp: { type: "otp", name: "otp", label: "Código de verificação", length: 6 },
  tags: {
    type: "tags",
    name: "tags",
    label: "Etiquetas do pedido",
    suggestions: ["Frágil", "Urgente", "Presente"],
  },
  select: { type: "select", name: "select", label: "Categoria", options: categoryOptions },
  autocomplete: {
    type: "autocomplete",
    name: "autocomplete",
    label: "Responsável",
    hint: "Busca no servidor enquanto você digita.",
    loadOptions: searchPeople,
    loadOption: findPerson,
  },
  channels: {
    type: "autocomplete",
    name: "channels",
    label: "Canais de venda",
    multiple: true,
    options: channelOptions,
  },
  checkbox: {
    type: "checkbox",
    name: "checkbox",
    label: "Li e aceito a política de uso de dados",
  },
  switch: { type: "switch", name: "switch", label: "Avisar quando o pedido for entregue" },
  radio: {
    type: "radio",
    name: "radio",
    label: "Modalidade de entrega",
    options: [
      { value: "pickup", label: "Retirada na loja", description: "Sem custo, no mesmo dia." },
      { value: "standard", label: "Padrão", description: "Até 5 dias úteis." },
      { value: "express", label: "Expressa", description: "Até 2 dias úteis." },
    ],
  },
  slider: {
    type: "slider",
    name: "slider",
    label: "Desconto (%)",
    min: 0,
    max: 50,
    step: 5,
  },
  date: { type: "date", name: "date", label: "Repor em" },
  time: { type: "time", name: "time", label: "Horário da entrega", min: "08:00", max: "18:00" },
  color: {
    type: "color",
    name: "color",
    label: "Cor da etiqueta",
    swatches: ["#1D4ED8", "#16A34A", "#F59E0B", "#DC2626"],
  },
  secret: {
    type: "secret",
    name: "secret",
    label: "Token do fornecedor",
    hint: "Guardado cifrado; ninguém consegue ler depois de salvo.",
  },
  file: { type: "file", name: "file", label: "Contrato", accept: ".pdf", hint: "Só PDF." },
};

/** `args` de uma story com só o campo de exemplo do tipo dado. */
export function oneField(name: keyof FieldsValues): { sections: FormSection<FieldsValues>[] } {
  return { sections: [{ fields: [sampleFields[name]] }] };
}
