import { z } from "zod";

import type {
  FieldOption,
  FieldOptionValue,
} from "@geminexus/reactify/components/form/field-types";
import type { FormSection } from "@geminexus/reactify/components/form/form-sections";

/*
 * Dados fictícios das stories do formulário: o cadastro de um produto de
 * loja. O schema é escrito à mão; na tela de verdade, ele vem do contrato da
 * API (por exemplo, o schema Zod gerado a partir do OpenAPI).
 */
export const productSchema = z.object({
  name: z.string().min(1).max(80),
  description: z.string().max(400).optional(),
  pricing: z.object({
    category: z.string().min(1),
    discount: z.number().min(0).max(50).optional(),
  }),
  availability: z.enum(["in-stock", "on-demand", "discontinued"]),
  channels: z.array(z.string()).min(1),
  ownerId: z.string().min(1),
  supplierToken: z.string().min(20).optional(),
  minStock: z.number().int().min(1).max(500).optional(),
  notifyLowStock: z.boolean().optional(),
  syncsSupplier: z.boolean().optional(),
  restockAt: z.date().optional(),
});

export type ProductFormValues = z.infer<typeof productSchema>;

export const categoryOptions: FieldOption[] = [
  { value: "kitchen", label: "Cozinha" },
  { value: "office", label: "Escritório" },
  { value: "garden", label: "Jardim e varanda" },
  { value: "lighting", label: "Iluminação" },
];

export const channelOptions: FieldOption[] = [
  { value: "online-store", label: "Loja online" },
  { value: "marketplace", label: "Marketplace" },
  { value: "physical-store", label: "Loja física" },
  { value: "wholesale", label: "Atacado" },
  { value: "phone-sales", label: "Televendas" },
];

const people: FieldOption[] = [
  { value: "u-01", label: "Ana Lúcia Ferreira", description: "Compras" },
  { value: "u-02", label: "Bruno Takahashi", description: "Financeiro" },
  { value: "u-03", label: "Carla Mendonça", description: "Estoque" },
  { value: "u-04", label: "Diego Albuquerque", description: "Vendas" },
];

/** Busca fictícia com atraso de rede, para o autocomplete. */
export async function searchPeople(query: string): Promise<FieldOption[]> {
  await new Promise((resolve) => setTimeout(resolve, 400));
  const needle = query.trim().toLocaleLowerCase("pt-BR");
  // O rótulo é nó (`ReactNode`): o texto da busca é o `textValue` ou o rótulo em texto.
  return people.filter((person) =>
    (person.textValue ?? String(person.label)).toLocaleLowerCase("pt-BR").includes(needle),
  );
}

/** Rótulo fictício de um valor já salvo, para o autocomplete abrir a edição com o nome. */
export async function findPerson(value: FieldOptionValue): Promise<FieldOption | null> {
  await new Promise((resolve) => setTimeout(resolve, 400));
  return people.find((person) => person.value === value) ?? null;
}

export const productSections: FormSection<ProductFormValues>[] = [
  {
    id: "identity",
    title: "Produto",
    description: "Como o produto aparece no catálogo e nas notas.",
    fields: [
      {
        type: "text",
        name: "name",
        label: "Nome",
        placeholder: "Cafeteira italiana 6 xícaras",
        colSpan: 8,
      },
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
        hint: "Uma frase sobre o produto. Aparece na página da loja.",
        rows: 3,
      },
    ],
  },
  {
    id: "pricing",
    title: "Categoria e preço",
    fields: [
      {
        type: "select",
        name: "pricing.category",
        label: "Categoria",
        options: categoryOptions,
        colSpan: 6,
      },
      {
        type: "slider",
        name: "pricing.discount",
        label: "Desconto máximo (%)",
        hint: "O quanto a equipe de vendas pode descontar sem aprovação.",
        min: 0,
        max: 50,
        step: 5,
        colSpan: 6,
      },
      {
        type: "radio",
        name: "availability",
        label: "Disponibilidade",
        options: [
          {
            value: "in-stock",
            label: "Em estoque",
            description: "Sai do depósito no mesmo dia.",
          },
          {
            value: "on-demand",
            label: "Sob encomenda",
            description: "O prazo conta a partir do pedido ao fornecedor.",
          },
          {
            value: "discontinued",
            label: "Fora de linha",
            description: "Vende só o que resta.",
          },
        ],
      },
    ],
  },
  {
    id: "channels",
    title: "Canais de venda",
    fields: [
      {
        type: "autocomplete",
        name: "channels",
        label: "Canais",
        hint: "Onde o produto pode ser vendido.",
        multiple: true,
        options: channelOptions,
      },
      { type: "switch", name: "syncsSupplier", label: "Sincronizar estoque com o fornecedor" },
      {
        type: "secret",
        name: "supplierToken",
        label: "Token do fornecedor",
        hint: "Guardado cifrado; ninguém consegue ler depois de salvo.",
        show: (values) => values.syncsSupplier === true,
      },
    ],
  },
  {
    id: "stock",
    title: "Estoque",
    fields: [
      {
        type: "number",
        name: "minStock",
        label: "Estoque mínimo",
        min: 1,
        max: 500,
        colSpan: 4,
      },
      { type: "date", name: "restockAt", label: "Repor em", colSpan: 4 },
      {
        type: "checkbox",
        name: "notifyLowStock",
        label: "Avisar com estoque baixo",
        colSpan: 4,
      },
    ],
  },
];

export const productDefaults: Partial<ProductFormValues> = {
  name: "",
  availability: "in-stock",
  channels: [],
  pricing: { category: "", discount: 10 },
};

/** Um produto já salvo, para os exemplos de edição. */
export const savedProduct: Partial<ProductFormValues> = {
  name: "Cafeteira italiana 6 xícaras",
  description: "Alumínio fundido, cabo de baquelite e válvula de segurança. Vai ao fogão a gás.",
  ownerId: "u-03",
  pricing: { category: "kitchen", discount: 15 },
  availability: "on-demand",
  channels: ["online-store", "marketplace"],
  minStock: 12,
  notifyLowStock: true,
  syncsSupplier: true,
  restockAt: new Date(2027, 0, 15),
};
