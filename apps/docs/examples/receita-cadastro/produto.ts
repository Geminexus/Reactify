import { type FormSection } from "@geminexus/reactify";
import { z } from "zod";

// O schema é o contrato do cadastro: valida e tipa o envio.
export const productSchema = z.object({
  name: z.string({ error: "Informe o nome do produto." }).min(3, "Informe o nome do produto."),
  sku: z
    .string({ error: "Informe o SKU." })
    .regex(/^[A-Z0-9-]{3,12}$/, "Use de 3 a 12 letras maiúsculas, números ou hífen."),
  category: z.string({ error: "Escolha a categoria." }),
  price: z.number({ error: "Informe o preço." }).min(0.01, "Informe o preço."),
  cost: z.number().min(0).optional(),
  stock: z.number({ error: "Informe o estoque." }).int().min(0, "O estoque não fica negativo."),
  minStock: z.number().int().min(0).optional(),
  channels: z.array(z.string()).min(1, "Escolha ao menos um canal de venda."),
  active: z.boolean(),
  description: z.string().max(280, "Use até 280 caracteres.").optional(),
  photos: z.array(z.instanceof(File)).max(4, "Use até 4 fotos.").optional(),
});

export type NewProduct = z.infer<typeof productSchema>;

export const categories = [
  { value: "cafes", label: "Mercearia · Cafés" },
  { value: "acucares", label: "Mercearia · Açúcares" },
  { value: "laticinios", label: "Frios · Laticínios" },
  { value: "utensilios", label: "Casa · Utensílios" },
];

export const productSections: FormSection<NewProduct>[] = [
  {
    title: "Identificação",
    fields: [
      { name: "name", type: "text", label: "Nome", colSpan: { base: 12, md: 8 } },
      {
        name: "sku",
        type: "text",
        label: "SKU",
        hint: "O código da etiqueta.",
        colSpan: { base: 12, md: 4 },
      },
      {
        name: "category",
        type: "select",
        label: "Categoria",
        options: categories,
        colSpan: { base: 12, md: 8 },
      },
      { name: "description", type: "textarea", label: "Descrição", counter: 280, rows: 3 },
    ],
  },
  // #region preco-e-estoque
  {
    title: "Preço e estoque",
    fields: [
      { name: "price", type: "currency", label: "Preço de venda", colSpan: { base: 6, md: 3 } },
      { name: "cost", type: "currency", label: "Custo", colSpan: { base: 6, md: 3 } },
      {
        name: "stock",
        type: "number",
        label: "Estoque",
        suffix: "un.",
        min: 0,
        colSpan: { base: 6, md: 3 },
      },
      {
        name: "minStock",
        type: "number",
        label: "Estoque mínimo",
        suffix: "un.",
        min: 0,
        colSpan: { base: 6, md: 3 },
      },
    ],
  },
  // #endregion
  {
    title: "Venda",
    fields: [
      {
        name: "channels",
        type: "checkbox",
        label: "Canais de venda",
        inline: true,
        options: [
          { value: "site", label: "Site" },
          { value: "app", label: "Aplicativo" },
          { value: "store", label: "Loja física" },
        ],
      },
      {
        name: "active",
        type: "switch",
        label: "Disponível para venda",
        hint: "Desligado, o produto fica cadastrado, mas fora da vitrine.",
      },
      {
        name: "photos",
        type: "file",
        label: "Fotos",
        hint: "JPG ou PNG, até 4 fotos de 5 MB.",
        accept: "image/*",
        multiple: true,
        maxFiles: 4,
        maxSize: 5 * 1024 * 1024,
      },
    ],
  },
];

export interface Product {
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  active: boolean;
}

export const initialProducts: Product[] = [
  {
    sku: "CAF-1KG",
    name: "Café torrado em grãos 1 kg",
    category: "cafes",
    price: 64.9,
    stock: 148,
    active: true,
  },
  {
    sku: "ACU-5KG",
    name: "Açúcar cristal 5 kg",
    category: "acucares",
    price: 27.5,
    stock: 6,
    active: true,
  },
  {
    sku: "LEI-1L",
    name: "Leite integral 1 L, caixa com 12",
    category: "laticinios",
    price: 71.4,
    stock: 73,
    active: true,
  },
  {
    sku: "XIC-090",
    name: "Xícara de porcelana 90 ml",
    category: "utensilios",
    price: 18.9,
    stock: 0,
    active: false,
  },
];
