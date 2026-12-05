// Exemplos das stories do Dialog (fora do `dist`): cada um abre pelo
// `trigger` e fecha pelo `close()` das ações, sem estado de aberto no app.
import { useState, type ComponentProps } from "react";
import { fn } from "storybook/test";

import type { ClassNames } from "@geminexus/reactify/lib/customization";
import { KitDefaults } from "@geminexus/reactify/lib/kit-defaults";
import { Button } from "@geminexus/reactify/components/actions/button/button";
import { Dialog, type DialogPart } from "@geminexus/reactify/components/overlay/dialog/dialog";

type DemoProps = ComponentProps<typeof Dialog>;

export const fieldClass = "h-11 w-full rounded-md border border-input bg-background px-3 text-body";

export const nameField = (
  <input aria-label="Nome do projeto" defaultValue="Reforma da loja" className={fieldClass} />
);

/** Cancelar e Salvar que fecham pelo `close()` das ações. */
export function renameActions({ close }: { close: () => void }) {
  return (
    <>
      <Button variant="outlined" color="neutral" onClick={close}>
        Cancelar
      </Button>
      <Button variant="flat" color="primary" onClick={close}>
        Salvar nome
      </Button>
    </>
  );
}

export const renameTrigger = (
  <Button variant="flat" color="primary">
    Renomear projeto
  </Button>
);

/** Pedidos de exemplo da story `Controlado`. */
const orders = ["4821", "4822", "4830"];

/** Um diálogo controlado serve a lista inteira e mostra o pedido escolhido. */
export function ControlledDemo(props: DemoProps) {
  const [open, setOpen] = useState(false);
  // O pedido fica depois de fechar: o título não muda durante a saída.
  const [order, setOrder] = useState(orders[0]);
  return (
    <>
      <ul className="flex w-72 flex-col gap-2">
        {orders.map((item) => (
          <li key={item} className="flex items-center justify-between gap-4 text-body">
            <span className="tabular-nums">Pedido {item}</span>
            <Button
              variant="tonal"
              color="primary"
              aria-label={`Ver entrega do pedido ${item}`}
              onClick={() => {
                setOrder(item);
                setOpen(true);
              }}
            >
              Ver entrega
            </Button>
          </li>
        ))}
      </ul>
      <Dialog
        {...props}
        open={open}
        onOpenChange={setOpen}
        title={`Entrega do pedido ${order}`}
        description="Previsão e endereço combinados com o cliente."
        actions={({ close }) => (
          <Button variant="flat" color="primary" onClick={close}>
            Entendi
          </Button>
        )}
      >
        <p className="text-body">Sai do depósito Centro amanhã e chega em até 2 dias úteis.</p>
      </Dialog>
    </>
  );
}

/** O "salvar" do app no exemplo de formulário: recebe o nome enviado. */
export const saveCustomer = fn();

/** Formulário de cliente: Enter num campo ou o Salvar enviam. */
export function CustomerSubmitDemo(props: DemoProps) {
  return (
    <Dialog
      {...props}
      trigger={
        <Button variant="flat" color="primary">
          Novo cliente
        </Button>
      }
      title="Novo cliente"
      description="Os dados aparecem nos próximos pedidos e faturas."
      confirmOnClose
      onSubmit={(event, { close }) => {
        saveCustomer(new FormData(event.currentTarget).get("name"));
        close();
      }}
      actions={({ close }) => (
        <>
          <Button variant="outlined" color="neutral" onClick={close}>
            Cancelar
          </Button>
          <Button type="submit" variant="flat" color="primary">
            Salvar cliente
          </Button>
        </>
      )}
    >
      <div className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5 text-ui">
          Nome do cliente
          <input name="name" required autoComplete="organization" className={fieldClass} />
        </label>
        <label className="flex flex-col gap-1.5 text-ui">
          E-mail para faturas
          <input
            name="email"
            type="email"
            autoComplete="email"
            placeholder="financeiro@empresa.com.br"
            className={fieldClass}
          />
        </label>
      </div>
    </Dialog>
  );
}

/** Termos que a pessoa precisa aceitar: sem X, Esc nem clique fora. */
export function TermsDemo(props: DemoProps) {
  return (
    <Dialog
      {...props}
      trigger={
        <Button variant="flat" color="primary">
          Aceitar os termos
        </Button>
      }
      closable={false}
      persistent
      title="Termos de uso do espaço"
      description="Para continuar, aceite os termos ou saia do espaço."
      actions={({ close }) => (
        <>
          <Button variant="outlined" color="neutral" onClick={close}>
            Sair do espaço
          </Button>
          <Button variant="flat" color="primary" onClick={close}>
            Aceitar
          </Button>
        </>
      )}
    >
      <p className="text-body">
        Os projetos deste espaço guardam o histórico de alterações por 90 dias para auditoria.
      </p>
    </Dialog>
  );
}

/** O pedido só segue com um depósito escolhido; o X continua valendo. */
export function WarehouseDemo(props: DemoProps) {
  return (
    <Dialog
      {...props}
      trigger={
        <Button variant="flat" color="primary">
          Separar pedido 4821
        </Button>
      }
      persistent
      title="Escolha o depósito de saída"
      description="O pedido 4821 só segue para separação com um depósito definido."
      actions={({ close }) => (
        <>
          <Button variant="outlined" color="neutral" onClick={close}>
            Depósito Norte
          </Button>
          <Button variant="flat" color="primary" onClick={close}>
            Depósito Centro
          </Button>
        </>
      )}
    >
      <p className="text-body">
        O Centro tem as 12 unidades em estoque; o Norte, 9, e completa o resto em 2 dias.
      </p>
    </Dialog>
  );
}

/** Nomes do exemplo: o rascunho abre sempre com um diferente do salvo. */
const projectNames = ["Reforma da loja", "Reforma da loja do centro"];

/**
 * Guarda o que foi digitado: com alteração, fechar sem o Cancelar pergunta. O
 * rascunho já abre alterado, então a pergunta aparece na primeira tentativa de
 * fechar; sem isso, quem fecha sem editar vê o diálogo fechar direto e acha
 * que o `confirmOnClose` não funciona.
 */
export function ConfirmOnCloseDemo(props: DemoProps) {
  const [saved, setSaved] = useState(projectNames[0]);
  const [name, setName] = useState(saved);
  return (
    <Dialog
      {...props}
      trigger={
        <Button
          variant="flat"
          color="primary"
          onClick={() =>
            setName(projectNames.find((candidate) => candidate !== saved) ?? projectNames[0])
          }
        >
          Renomear projeto
        </Button>
      }
      confirmOnClose={() => name !== saved}
      actions={({ close }) => (
        <>
          <Button variant="outlined" color="neutral" onClick={close}>
            Cancelar
          </Button>
          <Button
            variant="flat"
            color="primary"
            onClick={() => {
              setSaved(name);
              close();
            }}
          >
            Salvar nome
          </Button>
        </>
      )}
    >
      <input
        aria-label="Nome do projeto"
        value={name}
        onChange={(event) => setName(event.target.value)}
        className={fieldClass}
      />
      <p className="mt-2 text-caption text-muted-foreground">
        O nome ainda não foi salvo: Esc, clique fora e o X perguntam antes de descartar.
      </p>
    </Dialog>
  );
}

/** O caso real da story `Customizado`: faixas marcadas e um fundo mais escuro. */
const customClassNames = {
  // O fundo escurece nos dois temas, como o `bg-black/10` padrão do kit (não
  // há token de véu; `foreground` clarearia o fundo no tema escuro).
  backdrop: "bg-black/40",
  header: "border-b border-border pb-4",
  title: "font-semibold",
  description: "text-caption",
  body: "py-4",
  footer: "border-t border-border pt-4",
  close: "rounded-full",
  handle: "after:bg-primary/60",
} satisfies ClassNames<DialogPart>;

export function CustomDemo(props: DemoProps) {
  return (
    <Dialog
      {...props}
      trigger={
        <Button variant="flat" color="primary">
          Editar endereço de entrega
        </Button>
      }
      title="Endereço de entrega"
      description="Vale para o pedido 4821 e para as próximas compras deste cliente."
      classNames={customClassNames}
      actions={({ close }) => (
        <>
          <Button variant="outlined" color="neutral" onClick={close}>
            Cancelar
          </Button>
          <Button variant="flat" color="primary" onClick={close}>
            Salvar endereço
          </Button>
        </>
      )}
    >
      <input
        aria-label="Rua e número"
        defaultValue="Rua das Laranjeiras, 120"
        className={fieldClass}
      />
    </Dialog>
  );
}

/**
 * O "Descartar" só do cadastro de cliente: o `KitDefaults` em volta do Dialog
 * troca a pergunta, embrulha o rótulo do botão e deixa o Continuar editando
 * em negrito.
 */
const customerDiscard: KitDefaults = {
  Confirmation: {
    classNames: { cancel: "font-semibold" },
    slots: {
      title: "Descartar o cadastro do cliente?",
      description: "Nome, documento e endereço preenchidos aqui não serão salvos.",
      confirm: (vars, renderDefault) =>
        vars.kind === "discard" ? <>{renderDefault()} cadastro</> : renderDefault(),
    },
  },
};

export function CustomerFormDemo(props: DemoProps) {
  return (
    <KitDefaults value={customerDiscard}>
      <Dialog
        {...props}
        trigger={
          <Button variant="flat" color="primary">
            Cadastrar cliente
          </Button>
        }
        title="Novo cliente"
        description="Os dados ficam no cadastro e aparecem nos próximos pedidos."
        confirmOnClose
        actions={({ close }) => (
          <>
            <Button variant="outlined" color="neutral" onClick={close}>
              Cancelar
            </Button>
            <Button variant="flat" color="primary" onClick={close}>
              Salvar cliente
            </Button>
          </>
        )}
      >
        <input
          aria-label="Nome do cliente"
          defaultValue="Mercearia Boa Vista"
          className={fieldClass}
        />
      </Dialog>
    </KitDefaults>
  );
}
