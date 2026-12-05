import { expect, fn, within } from "storybook/test";
import { z } from "zod";

import { fieldsSchema, oneField } from "./field-stories.fixtures";
import type { FieldConfig } from "@geminexus/reactify/components/form/field-types";
import { FormBuilder } from "@geminexus/reactify/components/form/form-builder";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Formulário/Campos/Segredo e arquivo",
  component: FormBuilder<typeof fieldsSchema>,
  decorators: [
    (Story) => (
      <div className="w-full max-w-md">
        <Story />
      </div>
    ),
  ],
  args: {
    schema: fieldsSchema,
    sections: oneField("secret").sections,
    onSubmit: fn(async () => {}),
    submitLabel: "Validar",
  },
  parameters: {
    docs: {
      description: {
        component:
          "`secret` (chave ou senha, só de escrita) e `file` (arquivos soltos ou escolhidos, com limites e envio por arquivo). Não mudam de layout por tela, além da altura da moldura do segredo (44px abaixo de 768px, 36px a partir dele). A visão geral está em Formulário/Campos.",
      },
    },
  },
});

export const Segredo = meta.story();

export const SegredoRevelavel = meta.story({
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
          '`revealable`: o botão "Mostrar valor" dentro da moldura deixa o texto à vista; o nome é fixo e o `aria-pressed` diz se está à vista. Só muda a exibição; o valor é o mesmo.',
      },
    },
  },
});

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

export const Arquivo = meta.story({
  render: fileStory({ label: "Contrato assinado", accept: ".pdf", hint: "PDF, até 10 MB." }),
  parameters: {
    docs: {
      description: {
        story:
          "Um arquivo: a área de soltar também é botão (clique, Enter ou espaço abrem o seletor do sistema). Sem `multiple`, cada escolha substitui a anterior. O valor é `FileFieldItem[]` (`File`, e `ExistingFile` na edição); o kit não sobe nada sozinho.",
      },
    },
  },
});

export const ArquivoCarregando = meta.story({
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
});

export const ArquivosComMiniatura = meta.story({
  name: "Arquivos com miniatura",
  render: fileStory({ label: "Fotos do produto", multiple: true, accept: "image/*,.pdf" }, [
    sampleImage("vista-frontal.svg", "#7c9cbf"),
    sampleImage("etiqueta-da-caixa.svg", "#c9a26b"),
    sampleFile("ficha-tecnica.pdf", "application/pdf", 1_258_291),
  ]),
  parameters: {
    docs: {
      description: {
        story:
          "`multiple`: imagem ganha miniatura (URL de objeto, revogada quando o arquivo sai); o resto, ícone. Nome e tamanho no `locale` do `KitProvider`. Cada arquivo tem o botão de remover.",
      },
    },
  },
});

export const ArquivosComLimites = meta.story({
  name: "Arquivos com limites",
  render: fileStory({
    label: "Anexos da devolução",
    multiple: true,
    accept: "image/*,.pdf",
    maxSize: 2 * MB,
    maxFiles: 2,
    hint: "Imagens ou PDF, até 2 MB cada, no máximo 2.",
  }),
  play: async ({ canvasElement }) => {
    dropFiles(canvasElement, /Anexos da devolução/, [
      sampleImage("foto-da-avaria.svg", "#b7c99a"),
      sampleFile("nota-fiscal-digitalizada.pdf", "application/pdf", 5 * MB),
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
});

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

export const ArquivosComUpload = meta.story({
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
});

const invoiceFilesSchema = z.object({
  attachments: z.array(
    z.union([
      z.instanceof(File),
      z.object({ name: z.string(), url: z.string(), size: z.number() }),
    ]),
  ),
});

export const AnexoJaEnviado = meta.story({
  name: "Anexo já enviado",
  render: () => (
    <FormBuilder
      schema={invoiceFilesSchema}
      sections={[
        {
          fields: [
            {
              type: "file",
              name: "attachments",
              label: "Anexos da fatura 1032",
              multiple: true,
              accept: ".pdf",
              maxFiles: 3,
              hint: "PDF, até 3 arquivos no total.",
            },
          ],
        },
      ]}
      defaultValues={{
        attachments: [
          {
            name: "nota-fiscal-1032.pdf",
            url: "https://arquivos.example.com/faturas/nota-fiscal-1032.pdf",
            size: 184_320,
          },
        ],
      }}
      onSubmit={fn(async () => {})}
      submitLabel="Salvar fatura"
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Edição de uma fatura com o PDF que já está no servidor: o `ExistingFile` (`name`, `url`, `size` opcional) aparece na lista com link para a nova aba e botão de remover. Não passa por `upload`, `accept` nem `maxSize`, e conta no `maxFiles`.",
      },
    },
  },
});

export const AnexoCompacto = meta.story({
  name: "Anexo compacto",
  render: fileStory({ label: "Comprovante de entrega", layout: "input", accept: ".pdf,image/*" }, [
    sampleFile("comprovante-entrega-8841.pdf", "application/pdf", 96 * KB),
  ]),
  parameters: {
    docs: {
      description: {
        story:
          '`layout: "input"`: uma moldura de campo com os nomes dos arquivos e o botão "Escolher arquivo", para formulário denso. A lista com remover, progresso e erro segue sob a moldura. O padrão é `"dropzone"`. A moldura recebe a parte `box` da chave `Field`; `dropzone` só vale na área de soltar.',
      },
    },
  },
});

export const Customizado = meta.story({
  render: fileStory(
    {
      label: "Comprovantes das faturas de dezembro",
      hint: "PDF ou imagem, até 2 MB cada.",
      multiple: true,
      accept: ".pdf,image/*",
      maxSize: 2 * MB,
      classNames: {
        label: "font-medium",
        hint: "italic",
        dropzone: "border-2 bg-muted/40",
        file: "shadow-xs",
      },
    },
    [
      sampleFile(
        "fatura-2026-0481-comprovante-de-pagamento-banco.pdf",
        "application/pdf",
        640 * KB,
      ),
      sampleImage("recibo-papelaria-central.svg", "#9bc4a9"),
    ],
  ),
  parameters: {
    docs: {
      description: {
        story:
          "As partes próprias do arquivo (`fileFieldParts`, chave `FileField`): `dropzone`, a área de soltar, e `file`, cada arquivo da lista (aceito ou recusado). Rótulo, ajuda e erro seguem a chave `Field`. O `secret` não tem partes próprias: usa só as da moldura. Não muda de layout por largura: o nome longo quebra dentro do item.",
      },
    },
  },
});
