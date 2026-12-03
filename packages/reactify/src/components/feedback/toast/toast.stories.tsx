import { useState } from "react";
import type { Decorator } from "@storybook/react-vite";

import { Button } from "../../actions/button/button";
import { toast, Toaster, type ToasterProps, type ToastPosition } from "./toast";
import preview from "../../../../.storybook/preview";

const meta = preview.meta({
  title: "Feedback/Toast",
  component: Toaster,
  args: { position: "bottom-right" },
  argTypes: {
    position: {
      control: "select",
      options: [
        "top-left",
        "top-center",
        "top-right",
        "bottom-left",
        "bottom-center",
        "bottom-right",
      ],
      description: "Canto da tela onde os toasts aparecem.",
      table: { defaultValue: { summary: "bottom-right" } },
    },
  },
  // O host entra por story (`withToaster`): a de posições monta o próprio, e
  // dois hosts mostrariam cada toast duas vezes.
  parameters: {
    docs: {
      description: {
        component: `Notificação passageira de algo que acabou de acontecer.

Monte um \`<Toaster />\` uma vez na raiz do app e chame \`toast.success\`, \`toast.info\`,
\`toast.warning\` ou \`toast.error\` (título, \`description\`, \`action\`, \`duration\`, \`id\`).
\`toast.promise\` acompanha uma promessa: carregando, depois sucesso ou erro.

**Quando usar**
- Confirmar uma ação ("Pedido salvo") ou avisar uma falha que não bloqueia a tela.

**Fechar**
- O X fica sempre visível; arrastar para o lado também dispensa.

**Responsividade**
- A partir de 600px, o toast tem largura fixa no canto escolhido em \`position\`.
- Abaixo de 600px, ocupa a largura da tela (menos a margem) e só vale o lado de cima ou de baixo de \`position\`.

**Quando não usar**
- Aviso que precisa continuar visível: use \`Alert\`.
- Decisão que exige resposta: use \`confirm()\`.`,
      },
    },
  },
});

const withToaster: Decorator<ToasterProps>[] = [
  (Story, context) => (
    <>
      <Story />
      <Toaster position={context.args.position} />
    </>
  ),
];

export const Playground = meta.story({
  decorators: withToaster,
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Button onClick={() => toast.success("Pedido salvo")}>Sucesso</Button>
      <Button
        onClick={() =>
          toast.error("Não deu para salvar o pedido", {
            description: "A conexão caiu. Tente de novo.",
          })
        }
      >
        Erro
      </Button>
      <Button
        onClick={() =>
          toast.warning("Estoque baixo", {
            description: "Restam 3 unidades da cadeira ergonômica.",
          })
        }
      >
        Aviso
      </Button>
      <Button onClick={() => toast.info("Fatura enviada ao cliente")}>Informação</Button>
    </div>
  ),
});

/** A ação roda o callback e dispensa o toast. */
export const ComAcao = meta.story({
  name: "Com ação",
  decorators: withToaster,
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Button
        onClick={() =>
          toast.info("Pedido arquivado", {
            description: "Ele sai da lista de pedidos abertos.",
            action: { label: "Desfazer", onClick: () => toast.success("Pedido restaurado") },
          })
        }
      >
        Arquivar pedido
      </Button>
      <Button
        onClick={() =>
          toast.success("Fatura #1093 emitida", {
            action: { label: "Ver fatura", onClick: () => {} },
          })
        }
      >
        Emitir fatura
      </Button>
    </div>
  ),
});

// Espera fingida de uma chamada ao servidor.
function wait(ms: number, fail = false) {
  return new Promise<number>((resolve, reject) =>
    setTimeout(() => (fail ? reject(new Error("tempo esgotado")) : resolve(128)), ms),
  );
}

/** Um toast só: carregando até a promessa terminar, depois sucesso ou erro. */
export const Promessa = meta.story({
  decorators: withToaster,
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Button
        onClick={() =>
          void toast.promise(wait(2000), {
            loading: "Exportando clientes",
            success: (total) => `${total} clientes exportados`,
            error: "Não deu para exportar",
          })
        }
      >
        Exportar (dá certo)
      </Button>
      <Button
        onClick={() =>
          toast
            .promise(wait(2000, true), {
              loading: "Gerando relatório de vendas",
              success: "Relatório pronto",
              error: (reason) => `Falhou: ${reason instanceof Error ? reason.message : "erro"}`,
            })
            .catch(() => {})
        }
      >
        Gerar relatório (falha)
      </Button>
    </div>
  ),
});

/** Texto longo quebra em linhas dentro da largura do toast. */
export const TextoLongo = meta.story({
  name: "Texto longo",
  decorators: withToaster,
  render: () => (
    <Button
      onClick={() =>
        toast.warning("Alguns produtos da planilha ficaram de fora da importação", {
          description:
            "42 linhas não têm preço de venda ou código de barras. Baixe o relatório de erros, corrija as linhas e envie de novo só elas.",
          action: { label: "Baixar relatório", onClick: () => {} },
        })
      }
    >
      Importar planilha
    </Button>
  ),
});

const positions: ReadonlyArray<ToastPosition> = [
  "top-left",
  "top-center",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
];

function PositionsDemo() {
  const [position, setPosition] = useState<ToastPosition>("top-center");
  return (
    <>
      <div className="flex flex-wrap gap-2">
        {positions.map((option) => (
          <Button
            key={option}
            variant={option === position ? "flat" : "outlined"}
            color={option === position ? "primary" : "neutral"}
            onClick={() => {
              setPosition(option);
              toast.info(`Toast em ${option}`);
            }}
          >
            {option}
          </Button>
        ))}
      </div>
      <Toaster position={position} />
    </>
  );
}

/** `position` no `Toaster` escolhe o canto. Aqui o host da story troca de canto a cada clique. */
export const Posicoes = meta.story({
  name: "Posições",
  // A story monta o próprio host, que acompanha a posição escolhida.
  render: () => <PositionsDemo />,
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  decorators: [
    ...withToaster,
    (Story) => (
      <div className="w-full max-w-[358px]">
        <Story />
      </div>
    ),
  ],
  render: Playground.input.render,
});

/** Classes da chamada: `className` no cartão e `classNames` por parte (`toastParts`). */
export const Customizado = meta.story({
  decorators: withToaster,
  parameters: {
    docs: {
      description: {
        story:
          "Cada chamada aceita `className` (o cartão) e `classNames` por parte (`icon`, `title`, `description`, `action` e `close`, listadas em `toastParts`), somadas às do kit: aqui o título em caixa alta, a descrição em itálico e o cartão com sombra maior. As mesmas chaves valem nos padrões (`KitProvider.defaults` e `KitDefaults`, chave `Toast`); no conflito, vence a da chamada. O `close` já traz margem responsiva (`sm:-my-2 sm:-me-2`): para trocá-la, use o mesmo prefixo.",
      },
    },
  },
  render: () => (
    <Button
      onClick={() =>
        toast.success("Fatura #1093 emitida", {
          description: "Enviada ao cliente por e-mail.",
          action: { label: "Ver fatura", onClick: () => {} },
          className: "shadow-xl",
          classNames: {
            title: "tracking-wide uppercase",
            description: "italic",
            close: "hover:not-data-disabled:bg-foreground/20",
          },
        })
      }
    >
      Emitir fatura
    </Button>
  ),
});
