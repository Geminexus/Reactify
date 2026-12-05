import { useState, type ReactNode } from "react";
import { PackageIcon } from "lucide-react";

import { Button } from "../../actions/button/button";
import { toast, ToastCard, Toaster, type ToastPosition } from "./toast";
import preview from "../../../../../../apps/storybook/.storybook/preview";

/** Controles do Playground: o que o botão "Disparar" passa ao `toast`. */
type PlaygroundArgs = {
  tone: "neutral" | "success" | "info" | "warning" | "error" | "loading";
  title: string;
  description: string;
  withAction: boolean;
  duration?: number;
  dismissible: boolean;
};

const meta = preview.type<{ args: PlaygroundArgs }>().meta({
  title: "Feedback/Toast",
  component: Toaster,
  args: {
    tone: "neutral",
    title: "Pedido arquivado",
    description: "Ele sai da lista de pedidos abertos.",
    withAction: true,
    dismissible: true,
  },
  argTypes: {
    tone: {
      control: "inline-radio",
      options: ["neutral", "success", "info", "warning", "error", "loading"],
      description: "O método chamado: `toast`, `toast.success`, `toast.info` e os demais.",
    },
    title: { control: "text", description: "Primeiro argumento do `toast`." },
    description: { control: "text", description: "`options.description`, abaixo do título." },
    withAction: {
      control: "boolean",
      description: 'Liga `options.action` ("Desfazer"): com ação, o toast fica 8 s.',
    },
    duration: {
      control: "number",
      description:
        "`options.duration` em ms. Vazio: 4000 (8000 com ação); o carregando fica até ser trocado.",
      table: { defaultValue: { summary: "4000 (com ação, 8000)" } },
    },
    dismissible: {
      control: "boolean",
      table: { defaultValue: { summary: "true" } },
      description: "`options.dismissible`: `false` tira o X e o gesto de arrastar.",
    },
  },
  // Sem controle de `position`: as stories desenham o cartão parado e o host é
  // o da página; a prop está na story Posições.
  // O host é um por página (`withPageToaster`, no preview); só a story de
  // posições monta o próprio.
  parameters: {
    docs: {
      description: {
        component: `Notificação passageira de algo que acabou de acontecer.

O \`KitProvider\` da raiz já monta o host; chame \`toast("Pedido arquivado")\` (neutro, sem ícone) ou
\`toast.success\`, \`toast.info\`, \`toast.warning\` e \`toast.error\` (título, \`description\`, \`action\`,
\`duration\`, \`id\`, \`onClose\`). \`toast.loading\` fica até um toast de mesmo \`id\` o trocar, e
\`toast.promise\` acompanha uma promessa: carregando, depois sucesso ou erro.
Sem o provider na raiz, monte um \`<Toaster />\` uma vez.

**Quando usar**
- Confirmar uma ação ("Pedido salvo") ou avisar uma falha que não bloqueia a tela.

**Fechar**
- O X fica visível e arrastar para o lado também dispensa; \`dismissible: false\` tira os dois.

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

// Os exemplos desenham o cartão parado (`ToastCard`), sem sobreposição; o
// botão "Disparar" chama `toast.*` no host único da página.
const noop = () => {};

function Frame({ children }: { children: ReactNode }) {
  return <div className="w-[356px] max-w-full">{children}</div>;
}

function Example({ children, fire }: { children: ReactNode; fire: () => void }) {
  return (
    <div className="flex flex-col items-start gap-4">
      <div className="flex flex-wrap items-start gap-4">{children}</div>
      <Button onClick={fire}>Disparar</Button>
    </div>
  );
}

const longDescription =
  "42 linhas não têm preço de venda ou código de barras. Baixe o relatório de erros, corrija as linhas e envie de novo só elas.";

/** O botão chama o método do `tone` com os args, como o app chamaria. */
export const Playground = meta.story({
  render: ({ tone, title, description, withAction, duration, dismissible }) => (
    <Button
      onClick={() => {
        const options = {
          description: description || undefined,
          action: withAction
            ? { label: "Desfazer", onSelect: () => toast.success("Pedido restaurado") }
            : undefined,
          duration,
          dismissible,
        };
        if (tone === "neutral") toast(title, options);
        else toast[tone](title, options);
      }}
    >
      Disparar
    </Button>
  ),
});

/** `icon` troca o ícone do tom por outro; `icon={false}` o tira. */
export const Icone = meta.story({
  name: "Ícone",
  render: () => (
    <Example
      fire={() => toast.success("Fatura #1093 emitida", { icon: <PackageIcon aria-hidden /> })}
    >
      <Frame>
        <ToastCard
          tone="success"
          title="Pedido enviado"
          icon={<PackageIcon aria-hidden />}
          onDismiss={noop}
        />
      </Frame>
      <Frame>
        <ToastCard tone="warning" title="Estoque baixo" icon={false} onDismiss={noop} />
      </Frame>
    </Example>
  ),
});

/** Sem ícone e com as cores do popover: o aviso que não é bom nem ruim. */
export const Neutro = meta.story({
  render: () => (
    <Example
      fire={() =>
        toast("Pedido arquivado", {
          action: { label: "Desfazer", onSelect: () => toast.success("Pedido restaurado") },
        })
      }
    >
      <Frame>
        <ToastCard
          tone="neutral"
          title="Pedido arquivado"
          action={{ label: "Desfazer", onSelect: noop }}
          onDismiss={noop}
        />
      </Frame>
    </Example>
  ),
});

/** Os seis tons: cada um tem texto, e os com significado têm ícone; a cor nunca é a única pista. */
export const Tons = meta.story({
  render: () => (
    <Example fire={() => toast.success("Pedido salvo")}>
      <Frame>
        <ToastCard tone="neutral" title="Pedido arquivado" onDismiss={noop} />
      </Frame>
      <Frame>
        <ToastCard tone="success" title="Pedido salvo" onDismiss={noop} />
      </Frame>
      <Frame>
        <ToastCard tone="info" title="Fatura enviada ao cliente" onDismiss={noop} />
      </Frame>
      <Frame>
        <ToastCard
          tone="warning"
          title="Estoque baixo"
          description="Restam 3 unidades da cadeira ergonômica."
          onDismiss={noop}
        />
      </Frame>
      <Frame>
        <ToastCard
          tone="danger"
          title="Não deu para salvar o pedido"
          description="A conexão caiu. Tente de novo."
          onDismiss={noop}
        />
      </Frame>
      <Frame>
        <ToastCard tone="loading" title="Exportando clientes" onDismiss={noop} />
      </Frame>
    </Example>
  ),
});

/** A ação roda o callback e dispensa o toast. */
export const ComAcao = meta.story({
  name: "Com ação",
  render: () => (
    <Example
      fire={() =>
        toast.info("Pedido arquivado", {
          description: "Ele sai da lista de pedidos abertos.",
          action: { label: "Desfazer", onSelect: () => toast.success("Pedido restaurado") },
        })
      }
    >
      <Frame>
        <ToastCard
          tone="info"
          title="Pedido arquivado"
          description="Ele sai da lista de pedidos abertos."
          action={{ label: "Desfazer", onSelect: noop }}
          onDismiss={noop}
        />
      </Frame>
      <Frame>
        <ToastCard
          tone="success"
          title="Fatura #1093 emitida"
          action={{ label: "Ver fatura", onSelect: noop }}
          onDismiss={noop}
        />
      </Frame>
    </Example>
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
  render: () => (
    <Example
      fire={() =>
        toast.warning("Alguns produtos da planilha ficaram de fora da importação", {
          description: longDescription,
          action: { label: "Baixar relatório", onSelect: noop },
        })
      }
    >
      <Frame>
        <ToastCard
          tone="warning"
          title="Alguns produtos da planilha ficaram de fora da importação"
          description={longDescription}
          action={{ label: "Baixar relatório", onSelect: noop }}
          onDismiss={noop}
        />
      </Frame>
    </Example>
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
  // Exceção ao host único da página: trocar de canto exige um host próprio. Fora
  // da página de docs, onde dois hosts mostrariam cada toast duas vezes.
  tags: ["!autodocs"],
  parameters: {
    pageToaster: false,
    docs: {
      description: {
        story:
          "`position` (no `Toaster`) é o canto da tela onde os toasts aparecem: `top-left`, `top-center`, `top-right`, `bottom-left`, `bottom-center` ou `bottom-right` (o padrão). Abaixo de 600px só vale o lado de cima ou de baixo.",
      },
    },
  },
  render: () => <PositionsDemo />,
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  decorators: [
    (Story) => (
      <div className="w-full max-w-[358px]">
        <Story />
      </div>
    ),
  ],
  render: Tons.input.render,
});

const customized = {
  description: "Enviada ao cliente por e-mail.",
  action: { label: "Ver fatura", onSelect: noop },
  className: "shadow-xl",
  classNames: {
    title: "tracking-wide uppercase",
    description: "italic",
    close: "hover:not-data-disabled:bg-foreground/20",
  },
};

/** Classes da chamada:`className` no cartão e `classNames` por parte (`toastParts`). */
export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Cada chamada aceita `className` (o cartão) e `classNames` por parte (`icon`, `title`, `description`, `action` e `close`, listadas em `toastParts`), somadas às do kit: aqui o título em caixa alta, a descrição em itálico e o cartão com sombra maior. As mesmas chaves valem nos padrões (`KitProvider.defaults` e `KitDefaults`, chave `Toast`); no conflito, vence a da chamada. O `close` já traz margem responsiva (`sm:-my-2 sm:-me-2`): para trocá-la, use o mesmo prefixo.",
      },
    },
  },
  render: () => (
    <Example fire={() => toast.success("Fatura #1093 emitida", customized)}>
      <Frame>
        <ToastCard tone="success" title="Fatura #1093 emitida" onDismiss={noop} {...customized} />
      </Frame>
    </Example>
  ),
});
