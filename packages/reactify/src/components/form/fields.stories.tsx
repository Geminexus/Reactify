import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import type { ReactNode } from "react";
import {
  AtSignIcon,
  CheckIcon,
  CircleCheckIcon,
  DatabaseIcon,
  FileTextIcon,
  GlobeIcon,
  MailIcon,
  SearchIcon,
  TicketIcon,
} from "lucide-react";
import { z } from "zod";

import { capabilityOptions, findPerson, modelOptions, searchPeople } from "./agent-form.fixtures";
import type { FieldConfig } from "./field-types";
import type { FormSection } from "./form-sections";
import { FormBuilder } from "./form-builder";
import { ListItem } from "../data/list/list-item";
import { KitProvider } from "../../lib/kit-provider";
import { cn } from "../../lib/utils";

/*
 * Uma página com os 14 tipos de campo do registro. Cada story é um
 * `FormBuilder` de um campo só: o campo nunca se usa solto, sempre pela config.
 */
const schema = z.object({
  text: z.string().min(1),
  textarea: z.string().min(1),
  number: z.number().int().min(2).max(50),
  currency: z.number().min(1),
  otp: z.string().length(6),
  select: z.string().min(1),
  autocomplete: z.string().min(1),
  capabilities: z.array(z.string()).min(1),
  checkbox: z.literal(true),
  switch: z.boolean().optional(),
  radio: z.enum(["supervisionado", "semi", "autonomo"]),
  slider: z.number().min(0).max(2),
  date: z.date(),
  secret: z.string().min(20),
  file: z.array(z.instanceof(File)).min(1, "Anexe ao menos um arquivo."),
});
type Values = z.infer<typeof schema>;

const fields: Record<keyof Values, FieldConfig<Values>> = {
  text: { type: "text", name: "text", label: "Nome do agente", placeholder: "Triagem de chamados" },
  textarea: {
    type: "textarea",
    name: "textarea",
    label: "Instruções",
    hint: "O que o agente faz, em frases curtas.",
  },
  number: { type: "number", name: "number", label: "Máximo de passos", min: 2, max: 50 },
  currency: { type: "currency", name: "currency", label: "Teto de custo mensal" },
  otp: { type: "otp", name: "otp", label: "Código de verificação", length: 6 },
  select: { type: "select", name: "select", label: "Modelo", options: modelOptions },
  autocomplete: {
    type: "autocomplete",
    name: "autocomplete",
    label: "Responsável",
    hint: "Busca no servidor enquanto você digita.",
    loadOptions: searchPeople,
    loadOption: findPerson,
  },
  capabilities: {
    type: "autocomplete",
    name: "capabilities",
    label: "Capacidades",
    multiple: true,
    options: capabilityOptions,
  },
  checkbox: {
    type: "checkbox",
    name: "checkbox",
    label: "Li e aceito a política de uso de dados",
  },
  switch: { type: "switch", name: "switch", label: "Avisar quando a execução terminar" },
  radio: {
    type: "radio",
    name: "radio",
    label: "Autonomia",
    options: [
      { value: "supervisionado", label: "Supervisionado", description: "Pede aprovação sempre." },
      { value: "semi", label: "Semiautônomo", description: "Pede aprovação nas ações sensíveis." },
      { value: "autonomo", label: "Autônomo", description: "Age sozinho dentro da política." },
    ],
  },
  slider: {
    type: "slider",
    name: "slider",
    label: "Temperatura",
    min: 0,
    max: 2,
    step: 0.1,
  },
  date: { type: "date", name: "date", label: "Revisar em" },
  secret: {
    type: "secret",
    name: "secret",
    label: "Chave de API",
    hint: "Guardada cifrada; ninguém consegue ler depois de salva.",
  },
  file: { type: "file", name: "file", label: "Contrato", accept: ".pdf", hint: "Só PDF." },
};

const meta = {
  title: "Formulário/Campos",
  component: FormBuilder<typeof schema>,
  decorators: [
    (Story) => (
      <div className="w-full max-w-md">
        <Story />
      </div>
    ),
  ],
  args: {
    schema,
    sections: [{ fields: [fields.text] }],
    onSubmit: fn(async () => {}),
    submitLabel: "Validar",
  },
  argTypes: {
    schema: { control: false, description: "Schema Zod do formulário." },
    sections: { control: "object", description: "Uma seção com o campo do exemplo." },
    defaultValues: { control: "object", description: "Valor inicial do campo." },
    onSubmit: { description: "Recebe os valores validados." },
    submitLabel: { control: "text", description: "Rótulo do botão de enviar." },
    id: { control: false },
  },
  parameters: {
    docs: {
      description: {
        component: `Os 14 tipos de campo do \`FormBuilder\`, sobre os primitivos do kit. O tipo vem da config (\`type\`); um tipo sem entrada no registro não compila.

**Quando usar**
- \`text\`/\`textarea\`: texto livre; \`text\` com \`mask\` para documento, telefone ou CEP. \`number\`: inteiro ou decimal com setas. \`currency\`: dinheiro, guardado como número. \`slider\`: faixa contínua com o número à vista.
- \`otp\`: código de verificação de N dígitos.
- \`select\` e \`radio\`: escolha única (\`radio\` até ~5 opções, à vista). \`autocomplete\`: escolha com busca, numa lista fixa (\`options\`) ou buscada no servidor (\`loadOptions\`); com \`multiple\`, várias, em chips; com \`allowCreate\`, tags livres.
- \`checkbox\`: aceite ou opção que vale ao salvar. \`switch\`: liga um comportamento. \`date\`: data sem hora, digitada ou no calendário (ou um intervalo, com \`range\`). \`secret\`: chave ou senha, só de escrita. \`file\`: arquivos soltos ou escolhidos, com limites e, se quiser, envio por arquivo.

**Quando não usar**
- Campo solto fora de formulário: use os primitivos (\`Input\`, \`Select\`…).`,
      },
    },
  },
} satisfies Meta<typeof FormBuilder<typeof schema>>;

export default meta;
type Story = StoryObj<typeof meta>;

const one = (name: keyof Values): Story["args"] => ({ sections: [{ fields: [fields[name]] }] });

export const Playground: Story = {};

export const Textarea: Story = { args: one("textarea") };

export const Numero: Story = {
  name: "Número",
  args: { ...one("number"), defaultValues: { number: 12 } },
};

const numberSchema = z.object({
  batch: z.number().optional(),
  temperature: z.number().optional(),
});

export const NumeroComPasso: Story = {
  name: "Número com step e precision",
  render: () => (
    <FormBuilder
      schema={numberSchema}
      sections={[
        {
          fields: [
            {
              type: "number",
              name: "batch",
              label: "Tamanho do lote",
              hint: "De 5 em 5, entre 5 e 100.",
              step: 5,
              min: 5,
              max: 100,
            },
            {
              type: "number",
              name: "temperature",
              label: "Temperatura",
              step: 0.05,
              min: 0,
              max: 2,
              precision: 2,
            },
          ],
        },
      ]}
      defaultValues={{ batch: 10, temperature: 0.7 }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getAllByRole("button", { name: "Aumentar" })[0]!);
    await expect(canvas.getByLabelText("Tamanho do lote")).toHaveValue("15");
  },
  parameters: {
    docs: {
      description: {
        story:
          "`step` (padrão 1) vale para os botões e para as setas do teclado, que param em `min` e `max`. `precision` fixa as casas decimais na exibição, no `locale` do `KitProvider`.",
      },
    },
  },
};

const maskSchema = z.object({
  cpf: z.string().optional(),
  cnpj: z.string().optional(),
  phone: z.string().optional(),
  cep: z.string().optional(),
  plate: z.string().optional(),
  cpfMasked: z.string().optional(),
});

export const Mascara: Story = {
  name: "Máscara",
  render: () => (
    <FormBuilder
      schema={maskSchema}
      sections={[
        {
          title: "Presets",
          fields: [
            { type: "text", name: "cpf", label: "CPF", mask: "cpf", colSpan: 6 },
            { type: "text", name: "cnpj", label: "CNPJ", mask: "cnpj", colSpan: 6 },
            {
              type: "text",
              name: "phone",
              label: "Telefone",
              hint: "Fixo com 10 dígitos ou celular com 11.",
              mask: "phone",
              colSpan: 6,
            },
            { type: "text", name: "cep", label: "CEP", mask: "cep", colSpan: 6 },
          ],
        },
        {
          title: "Padrão próprio e preserveMask",
          fields: [
            {
              type: "text",
              name: "plate",
              label: "Placa",
              hint: "Padrão AAA#A##: três letras, um dígito, uma letra e dois dígitos.",
              mask: "AAA#A##",
              colSpan: 6,
            },
            {
              type: "text",
              name: "cpfMasked",
              label: "CPF com a máscara no valor",
              mask: "cpf",
              preserveMask: true,
              colSpan: 6,
            },
          ],
        },
      ]}
      defaultValues={{ cpf: "12345678901", phone: "11987654321" }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText("CEP"), "01310100");
    await expect(canvas.getByLabelText("CEP")).toHaveValue("01310-100");
  },
  parameters: {
    docs: {
      description: {
        story:
          '`mask` aceita um preset (`cpf`, `cnpj`, `phone`, `cep`), um padrão (`#` dígito, `A` letra, `X` qualquer; o resto é fixo) ou uma função que devolve o padrão para o texto digitado. O campo sempre mostra o valor mascarado; o formulário recebe só o que foi digitado nos tokens ("12345678901"), ou o valor mascarado com `preserveMask`.',
      },
    },
  },
};

const currencySchema = z.object({ budget: z.number().optional() });

export const Moeda: Story = {
  render: () => (
    <FormBuilder
      schema={currencySchema}
      sections={[
        {
          fields: [
            { type: "currency", name: "budget", label: "Teto de custo mensal", clearable: true },
          ],
        },
      ]}
      defaultValues={{ budget: 1234.5 }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          '`currency` (padrão: a `currency` do `KitProvider`, `"BRL"` sem ela) no formato do `locale` do `KitProvider`. Ao focar, vira o número simples ("1234,50"); enquanto se digita, o texto fica como foi escrito; ao sair, aparece formatado. O formulário guarda o número puro (`1234.5`), arredondado às casas da moeda: o que se guarda é o que aparece.',
      },
    },
  },
};

export const MoedaEmOutroLocale: Story = {
  name: "Moeda em outro locale",
  render: () => (
    <KitProvider locale="en-US">
      <FormBuilder
        schema={currencySchema}
        sections={[
          {
            fields: [
              { type: "currency", name: "budget", label: "Monthly budget", currency: "USD" },
            ],
          },
        ]}
        defaultValues={{ budget: 1234.5 }}
        onSubmit={fn(async () => {})}
        submitLabel="Validar"
      />
    </KitProvider>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Com `KitProvider locale="en-US"` e `currency: "USD"`, o mesmo valor aparece como "$1,234.50", e a vírgula passa a separar milhar na digitação.',
      },
    },
  },
};

export const Codigo: Story = {
  name: "Código (OTP)",
  args: one("otp"),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByLabelText("Dígito 1 de 6"));
    await userEvent.paste("482913");
    await expect(canvas.getByLabelText("Dígito 6 de 6")).toHaveValue("3");
  },
  parameters: {
    docs: {
      description: {
        story:
          "`length` casas, uma por dígito; o valor é a string inteira. Digitar avança, Backspace volta, e colar o código (ou o preenchimento automático do celular) preenche todas as casas. O grupo leva o rótulo do campo e cada casa tem o próprio nome.",
      },
    },
  },
};

export const Select: Story = { args: one("select") };

export const Autocomplete: Story = {
  args: one("autocomplete"),
  parameters: {
    docs: {
      description: {
        story:
          "`loadOptions` com 400ms de rede fictícia: a busca roda ao abrir a lista e a cada tecla, a moldura fica `loading` enquanto a resposta mais recente não chega e uma resposta antiga nunca troca a lista.",
      },
    },
  },
};

export const AutocompleteMultiplo: Story = {
  name: "Autocomplete múltiplo",
  args: {
    ...one("capabilities"),
    defaultValues: { capabilities: ["read-files", "open-ticket"] },
  },
  parameters: {
    docs: {
      description: {
        story:
          "`multiple`: cada escolha vira um Chip; o fechar do Chip tira o valor. Com `options`, o texto digitado filtra a lista fixa.",
      },
    },
  },
};

const capabilityIcons: Record<string, ReactNode> = {
  "web-search": <GlobeIcon />,
  "read-files": <FileTextIcon />,
  "send-email": <MailIcon />,
  "open-ticket": <TicketIcon />,
  "query-crm": <DatabaseIcon />,
};

/** Caixa de marcar só visual: a escolha quem diz é a opção (`aria-selected`). */
function CheckboxMark({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-4 items-center justify-center rounded-xs border border-input",
        checked && "border-primary bg-primary text-primary-foreground",
      )}
    >
      {checked && <CheckIcon className="size-3" />}
    </span>
  );
}

const renderItemSchema = z.object({
  withIcon: z.array(z.string()).optional(),
  withCheckbox: z.array(z.string()).optional(),
});

export const AutocompleteRenderItem: Story = {
  name: "Autocomplete com renderItem",
  render: () => (
    <FormBuilder
      schema={renderItemSchema}
      sections={[
        {
          fields: [
            {
              type: "autocomplete",
              name: "withIcon",
              label: "Capacidades (com ícone)",
              multiple: true,
              options: capabilityOptions,
              renderItem: (option, { selected }) => (
                <ListItem
                  density="compact"
                  icon={capabilityIcons[option.value]}
                  title={option.label}
                  meta={selected ? <CheckIcon className="size-4" aria-hidden /> : undefined}
                  selected={selected}
                />
              ),
            },
            {
              type: "autocomplete",
              name: "withCheckbox",
              label: "Capacidades (com caixa de marcar)",
              multiple: true,
              options: capabilityOptions,
              renderItem: (option, { selected }) => (
                <ListItem
                  density="compact"
                  icon={<CheckboxMark checked={selected} />}
                  title={option.label}
                  selected={selected}
                />
              ),
            },
          ],
        },
      ]}
      defaultValues={{ withIcon: ["web-search"], withCheckbox: ["send-email"] }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`renderItem(option, { selected, active })` desenha a opção; aqui, um `ListItem` com ícone ou com uma caixa de marcar visual. O papel de opção e o teclado continuam do campo.",
      },
    },
  },
};

const tagsSchema = z.object({ tags: z.array(z.string()).optional() });

export const AutocompleteTags: Story = {
  name: "Autocomplete com tags (allowCreate)",
  render: () => (
    <FormBuilder
      schema={tagsSchema}
      sections={[
        {
          fields: [
            {
              type: "autocomplete",
              name: "tags",
              label: "Etiquetas",
              hint: "Escolha uma sugestão ou digite uma nova e tecle Enter.",
              multiple: true,
              allowCreate: true,
              clearable: true,
              options: [
                { value: "financeiro", label: "financeiro" },
                { value: "juridico", label: "jurídico" },
                { value: "urgente", label: "urgente" },
              ],
            },
          ],
        },
      ]}
      defaultValues={{ tags: ["urgente"] }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("combobox", { name: "Etiquetas" }), "contratos{Enter}");
    await userEvent.keyboard("{Escape}");
    await expect(canvas.getByRole("button", { name: "Remover contratos" })).toBeInTheDocument();
  },
  parameters: {
    docs: {
      description: {
        story:
          "`allowCreate` com `multiple`: Enter com um texto que não é rótulo de opção guarda o próprio texto como valor.",
      },
    },
  },
};

export const Checkbox: Story = { args: one("checkbox") };

export const Switch: Story = { args: { ...one("switch"), defaultValues: { switch: true } } };

export const Radio: Story = { args: { ...one("radio"), defaultValues: { radio: "semi" } } };

export const Slider: Story = { args: { ...one("slider"), defaultValues: { slider: 0.7 } } };

export const Data: Story = {
  args: { ...one("date"), defaultValues: { date: new Date(2027, 0, 15) } },
  parameters: {
    docs: {
      description: {
        story:
          'Digita-se com máscara no formato do `locale` do `KitProvider` ("dd/mm/aaaa" em pt-BR) ou escolhe-se no calendário, pelo ícone. No calendário, o rótulo do mês abre a grade de meses, e o ano no topo dela abre a de anos; hoje tem contorno fixo. O valor é um `Date`; texto incompleto, de data que não existe ou fora dos limites não vira valor e mostra o motivo ao sair do campo.',
      },
    },
  },
};

const dateSchema = z.object({ date: z.date().optional() });

/** Um campo de data num formulário de exemplo. */
function DateExample({
  field,
}: {
  field: Omit<Extract<FieldConfig<z.infer<typeof dateSchema>>, { type: "date" }>, "type">;
}) {
  return (
    <FormBuilder
      schema={dateSchema}
      sections={[{ fields: [{ type: "date", ...field }] }]}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  );
}

export const DataComLimites: Story = {
  name: "Data com limites",
  render: () => (
    <DateExample
      field={{
        name: "date",
        label: "Início da campanha",
        hint: "Entre 01/12/2026 e 31/03/2027.",
        min: new Date(2026, 11, 1),
        max: new Date(2027, 2, 31),
      }}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`min` e `max` desabilitam os dias de fora no calendário, param a navegação (e os meses e anos de fora nas grades) e fazem a data digitada fora deles mostrar erro.",
      },
    },
  },
};

export const DataSemFimDeSemana: Story = {
  name: "Data sem fim de semana",
  render: () => (
    <DateExample
      field={{
        name: "date",
        label: "Dia da implantação",
        isDateDisabled: (date) => date.getDay() === 0 || date.getDay() === 6,
      }}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`isDateDisabled` bloqueia os dias que a função apontar (aqui, sábado e domingo): desabilitados no calendário e com erro se digitados.",
      },
    },
  },
};

const rangeSchema = z.object({ period: z.object({ from: z.date(), to: z.date() }).optional() });

export const DataIntervalo: Story = {
  name: "Data em intervalo",
  render: () => (
    <FormBuilder
      schema={rangeSchema}
      sections={[
        {
          fields: [
            {
              type: "date",
              name: "period",
              label: "Período do relatório",
              range: true,
              clearable: true,
            },
          ],
        },
      ]}
      defaultValues={{ period: { from: new Date(2026, 10, 3), to: new Date(2026, 10, 14) } }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          '`range`: o valor é `{ from, to }`. O primeiro clique no calendário marca uma ponta, o segundo fecha o intervalo e o calendário. O campo mostra "dd/mm/aaaa – dd/mm/aaaa" e não aceita digitação: o intervalo se escolhe no calendário (clicar no texto também o abre).',
      },
    },
  },
};

/** Alguns feriados nacionais de 2026. */
const holidays2026 = [
  { date: new Date(2026, 3, 3), name: "Sexta-feira Santa" },
  { date: new Date(2026, 3, 21), name: "Tiradentes" },
  { date: new Date(2026, 4, 1), name: "Dia do Trabalho" },
  { date: new Date(2026, 8, 7), name: "Independência do Brasil" },
  { date: new Date(2026, 9, 12), name: "Nossa Senhora Aparecida" },
  { date: new Date(2026, 10, 2), name: "Finados" },
  { date: new Date(2026, 10, 15), name: "Proclamação da República" },
  { date: new Date(2026, 10, 20), name: "Dia da Consciência Negra" },
  { date: new Date(2026, 11, 25), name: "Natal" },
];

export const DataComFeriados: Story = {
  name: "Data com feriados",
  render: () => (
    <DateExample field={{ name: "date", label: "Data da entrega", holidays: holidays2026 }} />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`holidays` marca os dias com um ponto e mostra o nome em tooltip; o nome entra também no nome acessível do dia. O feriado não fica bloqueado (para isso, `isDateDisabled`).",
      },
    },
  },
};

export const DataEmOutroLocale: Story = {
  name: "Data em outro locale",
  render: () => (
    <KitProvider locale="en-US">
      <DateExample field={{ name: "date", label: "Review on" }} />
    </KitProvider>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Com `KitProvider locale="en-US"`, a digitação segue "mm/dd/yyyy" e o calendário fala inglês. O calendário conhece pt-BR, pt-PT, en-US, en e es; outro locale faz o campo falhar ao montar, com a lista dos aceitos no erro. As letras do padrão vêm das mensagens (`datePartLetters`).',
      },
    },
  },
};

export const Segredo: Story = { args: one("secret") };

export const SegredoDefinido: Story = {
  name: "Segredo definido",
  args: {
    sections: [
      { fields: [{ type: "secret", name: "secret", label: "Chave de API", configured: true }] },
    ],
  },
  parameters: {
    docs: {
      description: {
        story: 'Já existe um valor no servidor: o campo mostra "Definido" e o botão Substituir.',
      },
    },
  },
};

export const SegredoRevelavel: Story = {
  name: "Segredo com mostrar",
  args: {
    sections: [
      {
        fields: [{ type: "secret", name: "secret", label: "Senha do banco", revealable: true }],
      },
    ],
    defaultValues: { secret: "s3nh4-de-exemplo" },
  },
  parameters: {
    docs: {
      description: {
        story:
          '`revealable`: o botão "Mostrar valor" dentro da moldura deixa o texto à vista; o nome é fixo e o `aria-pressed` diz se está à vista. Só muda a exibição; o valor é o mesmo. Com valor inicial e sem `configured`, o campo é uma senha comum (sem "Manter o atual").',
      },
    },
  },
};

/*
 * Arquivos de exemplo. As imagens são SVG desenhados aqui, para a miniatura
 * aparecer sem baixar nada; os outros só têm o tamanho pedido.
 */
function sampleFile(name: string, type: string, bytes: number) {
  return new File([new Uint8Array(bytes)], name, { type });
}

function sampleImage(name: string, fill: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="${fill}"/><circle cx="14" cy="14" r="6" fill="#ffffff"/><path d="M0 40 L16 22 L26 32 L32 26 L40 34 L40 40 Z" fill="#00000055"/></svg>`;
  return new File([svg], name, { type: "image/svg+xml" });
}

const KB = 1024;
const MB = 1024 * KB;

const filesSchema = z.object({ files: z.array(z.instanceof(File)) });

function fileStory(
  field: Omit<Extract<FieldConfig<z.infer<typeof filesSchema>>, { type: "file" }>, "type" | "name">,
  files: File[] = [],
) {
  return () => (
    <FormBuilder
      schema={filesSchema}
      sections={[{ fields: [{ type: "file", name: "files", ...field }] }]}
      defaultValues={{ files }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  );
}

/** Solta os arquivos na área do campo, como o arraste do sistema. */
function dropFiles(canvasElement: HTMLElement, label: RegExp, files: File[]) {
  const zone = within(canvasElement).getByRole("button", { name: label });
  const transfer = new DataTransfer();
  for (const file of files) transfer.items.add(file);
  zone.dispatchEvent(
    new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: transfer }),
  );
}

export const Arquivo: Story = {
  render: fileStory({ label: "Contrato assinado", accept: ".pdf", hint: "PDF, até 10 MB." }),
  parameters: {
    docs: {
      description: {
        story:
          "Um arquivo: a área de soltar também é botão (clique, Enter ou espaço abrem o seletor do sistema). Sem `multiple`, cada escolha substitui a anterior. O valor é `File[]`; o kit não sobe nada sozinho.",
      },
    },
  },
};

export const ArquivoCarregando: Story = {
  name: "Arquivo carregando",
  render: fileStory({ label: "Contrato assinado", accept: ".pdf", loading: true }),
  parameters: {
    docs: {
      description: {
        story:
          "`loading`: um traço percorre a borda da área de soltar e ela fica `aria-busy`; segue usável. Com movimento reduzido, sem traço: o fio da área passa à cor do texto.",
      },
    },
  },
};

export const ArquivosComMiniatura: Story = {
  name: "Arquivos com miniatura",
  render: fileStory({ label: "Fotos do equipamento", multiple: true, accept: "image/*,.pdf" }, [
    sampleImage("painel-frontal.svg", "#7c9cbf"),
    sampleImage("etiqueta-de-serie.svg", "#c9a26b"),
    sampleFile("laudo-tecnico.pdf", "application/pdf", 1_258_291),
  ]),
  parameters: {
    docs: {
      description: {
        story:
          "`multiple`: imagem ganha miniatura (URL de objeto, revogada quando o arquivo sai); o resto, ícone. Nome e tamanho no `locale` do `KitProvider`. Cada arquivo tem o botão de remover.",
      },
    },
  },
};

export const ArquivosComLimites: Story = {
  name: "Arquivos com limites",
  render: fileStory({
    label: "Anexos do chamado",
    multiple: true,
    accept: "image/*,.pdf",
    maxSize: 2 * MB,
    maxFiles: 2,
    hint: "Imagens ou PDF, até 2 MB cada, no máximo 2.",
  }),
  play: async ({ canvasElement }) => {
    dropFiles(canvasElement, /Anexos do chamado/, [
      sampleImage("tela-do-erro.svg", "#b7c99a"),
      sampleFile("log-completo.pdf", "application/pdf", 5 * MB),
      sampleFile("planilha.xlsx", "application/vnd.ms-excel", 40 * KB),
      sampleFile("recibo.pdf", "application/pdf", 300 * KB),
      sampleFile("outro-recibo.pdf", "application/pdf", 200 * KB),
    ]);
    await expect(
      await within(canvasElement).findByText("Envie no máximo 2 arquivos."),
    ).toBeInTheDocument();
  },
  parameters: {
    docs: {
      description: {
        story:
          "`accept`, `maxSize` e `maxFiles`: o arquivo recusado fica na lista com o próprio erro (o limite formatado) e fora do valor; os demais entram. Nenhum some em silêncio.",
      },
    },
  },
};

// Envio simulado: 10% a cada passo; o arquivo com "falha" no nome cai na
// primeira tentativa e passa na segunda ("Tentar de novo").
const failedOnce = new Set<string>();

function simulatedUpload(file: File, onProgress: (ratio: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const failing = file.name.includes("falha") && !failedOnce.has(file.name);
    let ratio = 0;
    const timer = setInterval(() => {
      ratio = Math.min(1, ratio + 0.1);
      onProgress(ratio);
      if (failing && ratio >= 0.6) {
        clearInterval(timer);
        failedOnce.add(file.name);
        reject(new Error("Conexão perdida."));
      } else if (ratio >= 1) {
        clearInterval(timer);
        resolve();
      }
    }, 600);
  });
}

export const ArquivosComUpload: Story = {
  name: "Arquivos com upload",
  render: fileStory({
    label: "Documentos da proposta",
    multiple: true,
    upload: simulatedUpload,
  }),
  play: async ({ canvasElement }) => {
    failedOnce.clear();
    dropFiles(canvasElement, /Documentos da proposta/, [
      sampleFile("proposta-comercial.pdf", "application/pdf", 820 * KB),
      sampleFile("anexo-tecnico-falha.pdf", "application/pdf", 3 * MB),
      sampleImage("diagrama.svg", "#a99bc4"),
    ]);
    await expect(await within(canvasElement).findAllByRole("progressbar")).not.toHaveLength(0);
  },
  parameters: {
    docs: {
      description: {
        story:
          '`upload(file, onProgress)`: cada arquivo aceito sobe ao entrar, com barra de progresso. Se a promessa rejeitar, o arquivo mostra o erro e "Tentar de novo" (aqui, o de "falha" no nome cai uma vez). Enquanto houver envio em andamento ou que falhou, "Validar" não envia: o campo mostra o motivo.',
      },
    },
  },
};

export const TodosComErro: Story = {
  name: "Todos com erro",
  args: { sections: [{ fields: Object.values(fields) }] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Validar" }));
    await expect(await canvas.findByRole("textbox", { name: "Nome do agente" })).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  },
  parameters: {
    docs: {
      description: { story: "Cada tipo com o erro do schema: ícone e texto, nunca só a cor." },
    },
  },
};

// Moldura: cada campo é opcional, para a story mostrar a aparência sem erro.
const frameSchema = z.object({
  outlinedDefault: z.string().optional(),
  outlinedComfortable: z.string().optional(),
  outlinedCompact: z.string().optional(),
  filledDefault: z.string().optional(),
  filledComfortable: z.string().optional(),
  filledCompact: z.string().optional(),
  roundedMd: z.string().optional(),
  roundedLg: z.string().optional(),
  roundedFull: z.string().optional(),
  filledSelect: z.string().optional(),
  filledNumber: z.number().optional(),
  filledDate: z.date().optional(),
  filledTextarea: z.string().optional(),
});
type FrameValues = z.infer<typeof frameSchema>;

const frameSections: FormSection<FrameValues>[] = [
  {
    title: "outlined (padrão)",
    fields: [
      {
        type: "text",
        name: "outlinedDefault",
        label: "Densidade padrão",
        placeholder: "Buscar agente",
        prependIcon: <SearchIcon />,
      },
      {
        type: "text",
        name: "outlinedComfortable",
        label: "Confortável",
        placeholder: "Buscar agente",
        density: "comfortable",
        prependIcon: <SearchIcon />,
      },
      {
        type: "text",
        name: "outlinedCompact",
        label: "Compacta",
        placeholder: "Buscar agente",
        density: "compact",
        prependIcon: <SearchIcon />,
      },
    ],
  },
  {
    title: "filled",
    fields: [
      {
        type: "text",
        name: "filledDefault",
        label: "Densidade padrão",
        placeholder: "nome@empresa.com",
        variant: "filled",
        prependIcon: <AtSignIcon />,
        appendIcon: <CircleCheckIcon />,
      },
      {
        type: "text",
        name: "filledComfortable",
        label: "Confortável",
        placeholder: "nome@empresa.com",
        variant: "filled",
        density: "comfortable",
        prependIcon: <AtSignIcon />,
      },
      {
        type: "text",
        name: "filledCompact",
        label: "Compacta",
        placeholder: "nome@empresa.com",
        variant: "filled",
        density: "compact",
        prependIcon: <AtSignIcon />,
      },
    ],
  },
  {
    title: "Raio",
    fields: [
      { type: "text", name: "roundedMd", label: "rounded md", rounded: "md" },
      { type: "text", name: "roundedLg", label: "rounded lg", variant: "filled", rounded: "lg" },
      {
        type: "text",
        name: "roundedFull",
        label: "rounded full",
        rounded: "full",
        prependIcon: <SearchIcon />,
      },
    ],
  },
  {
    title: "Outros campos em filled",
    fields: [
      {
        type: "select",
        name: "filledSelect",
        label: "Modelo",
        options: modelOptions,
        variant: "filled",
      },
      { type: "number", name: "filledNumber", label: "Máximo de passos", variant: "filled" },
      { type: "date", name: "filledDate", label: "Revisar em", variant: "filled" },
      { type: "textarea", name: "filledTextarea", label: "Instruções", variant: "filled" },
    ],
  },
];

export const Moldura: Story = {
  render: () => (
    <FormBuilder
      schema={frameSchema}
      sections={frameSections}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "A moldura dos campos de texto: `variant` (`outlined` ou `filled`), `density`, `rounded` e os ícones `prependIcon`/`appendIcon`, que ficam dentro da moldura; clicar no ícone foca o campo. Checkbox, switch, radio e slider não têm moldura.",
      },
    },
  },
};

// Carregando: o campo segue editável; só a borda e o `aria-busy` mudam.
const loadingSchema = z.object({
  text: z.string().optional(),
  number: z.number().optional(),
  autocomplete: z.string().optional(),
  date: z.date().optional(),
  filledText: z.string().optional(),
  filledNumber: z.number().optional(),
  filledAutocomplete: z.string().optional(),
  filledDate: z.date().optional(),
  roundedFull: z.string().optional(),
});
type LoadingValues = z.infer<typeof loadingSchema>;

const loadingSections: FormSection<LoadingValues>[] = [
  {
    title: "outlined",
    fields: [
      { type: "text", name: "text", label: "Nome do agente", loading: true },
      { type: "number", name: "number", label: "Máximo de passos", loading: true },
      {
        type: "autocomplete",
        name: "autocomplete",
        label: "Responsável",
        loadOptions: searchPeople,
        loading: true,
      },
      { type: "date", name: "date", label: "Revisar em", loading: true },
    ],
  },
  {
    title: "filled",
    fields: [
      {
        type: "text",
        name: "filledText",
        label: "Nome do agente",
        variant: "filled",
        loading: true,
      },
      {
        type: "number",
        name: "filledNumber",
        label: "Máximo de passos",
        variant: "filled",
        loading: true,
      },
      {
        type: "autocomplete",
        name: "filledAutocomplete",
        label: "Responsável",
        loadOptions: searchPeople,
        variant: "filled",
        loading: true,
      },
      { type: "date", name: "filledDate", label: "Revisar em", variant: "filled", loading: true },
    ],
  },
  {
    title: "Raio",
    fields: [
      {
        type: "text",
        name: "roundedFull",
        label: "Buscar agente",
        rounded: "full",
        prependIcon: <SearchIcon />,
        loading: true,
      },
    ],
  },
];

export const Carregando: Story = {
  render: () => (
    <FormBuilder
      schema={loadingSchema}
      sections={loadingSections}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`loading` nos campos com moldura: um traço percorre a borda, no raio da moldura (no `filled`, só no fio de baixo), e o controle fica `aria-busy`. O campo segue editável. Com movimento reduzido, sem traço: o fio da moldura passa à cor do texto (no `filled`, só o de baixo). Checkbox, switch, radio e slider não têm moldura nem `loading`.",
      },
    },
  },
};

export const Celular: Story = {
  args: { sections: [{ fields: Object.values(fields) }] },
  globals: { viewport: { value: "celular", isRotated: false } },
};

/*
 * Props comuns dos campos de texto, uma story por grupo. Cada campo é
 * opcional, para a story mostrar a aparência sem erro.
 */

const hintSchema = z.object({ name: z.string().optional(), webhook: z.string().optional() });

export const AjudaERotulo: Story = {
  name: "Ajuda e rótulo",
  render: () => (
    <FormBuilder
      schema={hintSchema}
      sections={[
        {
          fields: [
            {
              type: "text",
              name: "name",
              label: "Nome do agente",
              hint: "Aparece no Maestro e nos relatórios.",
            },
            {
              type: "text",
              name: "webhook",
              label: (
                <span className="inline-flex items-center gap-1.5">
                  <AtSignIcon className="size-4 text-muted-foreground" aria-hidden />
                  Endereço de aviso <em className="text-muted-foreground not-italic">(opcional)</em>
                </span>
              ),
              hint: (
                <>
                  Recebe um POST ao fim de cada execução. <a href="#formato">Ver o formato</a>.
                </>
              ),
            },
          ],
        },
      ]}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`hint` é o texto de apoio sob o campo (aceita link) e entra na descrição acessível do controle. Todo campo aceita `hint`. O `label` aceita componente; o nome acessível é o texto que ele renderiza.",
      },
    },
  },
};

const clearableSchema = z.object({
  text: z.string().optional(),
  textarea: z.string().optional(),
  number: z.number().optional(),
  autocomplete: z.string().optional(),
  date: z.date().optional(),
});

export const Limpar: Story = {
  render: () => (
    <FormBuilder
      schema={clearableSchema}
      sections={[
        {
          fields: [
            { type: "text", name: "text", label: "Nome do agente", clearable: true },
            { type: "textarea", name: "textarea", label: "Instruções", clearable: true, rows: 2 },
            { type: "number", name: "number", label: "Máximo de passos", clearable: true },
            {
              type: "autocomplete",
              name: "autocomplete",
              label: "Responsável",
              loadOptions: searchPeople,
              clearable: true,
            },
            { type: "date", name: "date", label: "Revisar em", clearable: true },
          ],
        },
      ]}
      defaultValues={{
        text: "Triagem de chamados",
        textarea: "Classifique o chamado e encaminhe para a fila certa.",
        number: 12,
        autocomplete: "u-02",
        date: new Date(2027, 0, 15),
      }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("textbox", { name: "Nome do agente" });
    const [clear] = canvas.getAllByRole("button", { name: "Limpar" });
    await userEvent.click(clear!);
    await expect(input).toHaveValue("");
    await expect(input).toHaveFocus();
  },
  parameters: {
    docs: {
      description: {
        story:
          '`clearable` mostra o botão "Limpar" dentro da moldura, só quando há valor. Limpar passa pelo formulário (validação e estado de alterado acompanham) e devolve o foco ao campo. Vale para text, textarea, number, autocomplete e date.',
      },
    },
  },
};

const counterSchema = z.object({
  title: z.string().max(40).optional(),
  summary: z.string().optional(),
});

export const Contador: Story = {
  render: () => (
    <FormBuilder
      schema={counterSchema}
      sections={[
        {
          fields: [
            { type: "text", name: "title", label: "Título da execução", counter: 40 },
            { type: "textarea", name: "summary", label: "Resumo", counter: true, rows: 3 },
          ],
        },
      ]}
      defaultValues={{ title: "Fechamento do mês", summary: "" }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          '`counter` mostra quantos caracteres há (`true`) ou "atual/máximo" (um número), ao lado da ajuda e ligado ao campo pela descrição acessível. Só mostra: o limite é regra do schema (`max`), e a digitação não é cortada. Vale para text e textarea.',
      },
    },
  },
};

const affixSchema = z.object({
  price: z.string().optional(),
  site: z.string().optional(),
  weight: z.number().optional(),
});

export const PrefixoESufixo: Story = {
  name: "Prefixo e sufixo",
  render: () => (
    <FormBuilder
      schema={affixSchema}
      sections={[
        {
          fields: [
            { type: "text", name: "price", label: "Teto de custo", prefix: "R$", suffix: "/mês" },
            { type: "text", name: "site", label: "Site", prefix: "https://" },
            { type: "number", name: "weight", label: "Peso máximo", suffix: "kg" },
          ],
        },
      ]}
      defaultValues={{ price: "250,00", weight: 12 }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`prefix` e `suffix` são texto fixo dentro da moldura, fora do valor. Como dão sentido ao valor (a moeda, a unidade), entram na descrição acessível do campo. Vale para text e number.",
      },
    },
  },
};

const readonlySchema = z.object({
  text: z.string().optional(),
  textarea: z.string().optional(),
  number: z.number().optional(),
  autocomplete: z.string().optional(),
  date: z.date().optional(),
  secret: z.string().optional(),
  filled: z.string().optional(),
});

export const SoLeitura: Story = {
  name: "Só leitura",
  render: () => (
    <FormBuilder
      schema={readonlySchema}
      sections={[
        {
          fields: [
            { type: "text", name: "text", label: "Identificador", readonly: true, clearable: true },
            { type: "textarea", name: "textarea", label: "Instruções", readonly: true, rows: 2 },
            { type: "number", name: "number", label: "Máximo de passos", readonly: true },
            {
              type: "autocomplete",
              name: "autocomplete",
              label: "Responsável",
              loadOptions: searchPeople,
              readonly: true,
            },
            { type: "date", name: "date", label: "Criado em", readonly: true },
            {
              type: "secret",
              name: "secret",
              label: "Chave de API",
              configured: true,
              readonly: true,
            },
            {
              type: "text",
              name: "filled",
              label: "Identificador (filled)",
              variant: "filled",
              readonly: true,
            },
          ],
        },
      ]}
      defaultValues={{
        text: "agt_01HZX4Q9",
        textarea: "Classifique o chamado e encaminhe para a fila certa.",
        number: 12,
        autocomplete: "u-03",
        date: new Date(2026, 10, 20),
        filled: "agt_01HZX4Q9",
      }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`readonly` não esmaece (diferente de desabilitado): o campo segue legível, focável e com o valor selecionável, mas não edita. A moldura troca o fio cheio pelo tracejado e perde a sombra; o botão de limpar some. Vale para text, textarea, number, autocomplete, date e secret.",
      },
    },
  },
};

// Radio: o indicador cresce ao trocar de opção (duração rápida, curva de entrada) e o anterior sai mais curto.
export const RadioTransicao: Story = {
  name: "Radio com transição",
  args: { ...one("radio"), defaultValues: { radio: "supervisionado" } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("radio", { name: /Semiautônomo/ }));
    await expect(canvas.getByRole("radio", { name: /Semiautônomo/ })).toBeChecked();
  },
  parameters: {
    docs: {
      description: {
        story:
          "Ao trocar de opção, o ponto do indicador cresce de 50% a 100% com fade e a cor do aro troca, na duração `fast` e na curva de entrada; o ponto da opção anterior sai na duração `press` e na curva de saída. Sem deslocar nada no layout. Com movimento reduzido, a troca é direta.",
      },
    },
  },
};

// Slider: marcas, snap, intervalo e valor sempre à vista.
const levelMarks = [
  { value: 0, label: "Baixo" },
  { value: 25, label: "25" },
  { value: 50, label: "Médio" },
  { value: 75, label: "75" },
  { value: 100, label: "Alto" },
];

const sliderSchema = z.object({
  plain: z.number(),
  snap: z.number(),
  window: z.tuple([z.number(), z.number()]).refine(([from, to]) => from <= to),
  always: z.number(),
});
type SliderValues = z.infer<typeof sliderSchema>;

const sliderSections: FormSection<SliderValues>[] = [
  {
    fields: [
      {
        type: "slider",
        name: "plain",
        label: "Criatividade (marcas)",
        hint: "As marcas só orientam; o valor é livre.",
        marks: levelMarks,
      },
      {
        type: "slider",
        name: "snap",
        label: "Autonomia (snap)",
        hint: "As setas e o arraste ficam nas marcas.",
        marks: levelMarks,
        snap: true,
      },
      {
        type: "slider",
        name: "window",
        label: "Janela de custo (intervalo)",
        range: true,
        marks: [
          { value: 0, label: "0" },
          { value: 100, label: "100" },
        ],
      },
      {
        type: "slider",
        name: "always",
        label: "Limite (valor sempre à vista)",
        showValue: "always",
      },
    ],
  },
];

export const SliderMarcas: Story = {
  name: "Slider com marcas, snap e intervalo",
  render: () => (
    <FormBuilder
      schema={sliderSchema}
      sections={sliderSections}
      defaultValues={{ plain: 40, snap: 50, window: [20, 70], always: 30 }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          '`marks` desenha a régua com rótulos opcionais (no celular, com mais de 3 rótulos, só o primeiro e o último). `snap` prende o valor às marcas. `range` dá dois polegares e um valor `[de, até]`. O balão do valor aparece ao arrastar, ao passar o mouse e ao focar pelo teclado; `showValue="always"` o deixa sempre à vista.',
      },
    },
  },
};
