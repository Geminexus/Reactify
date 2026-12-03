import { act, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { KitProvider } from "./kit-provider";
import { Alert } from "../components/feedback/alert/alert";
import { Chip } from "../components/content/chip/chip";
import { Dialog } from "../components/overlay/dialog/dialog";
import { StatusBadge, statusPresets } from "../components/data/status-badge/status-badge";
import { toast, Toaster } from "../components/feedback/toast/toast";
import { Checkbox } from "../primitives/checkbox";
import { Select, SelectTrigger, SelectValue } from "../primitives/select";
import type { KitIcons } from "./icons";
import { KitIcon } from "./kit-icon";

// O jsdom não tem `matchMedia`; o sonner e o Dialog o leem.
beforeEach(() => {
  window.matchMedia = vi.fn().mockImplementation(() => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
});

afterEach(() => {
  act(() => {
    toast.dismiss();
  });
});

function OpenDialog() {
  return (
    <Dialog open onOpenChange={() => {}} title="Editar pedido" mobile="dialog">
      <p>Itens do pedido</p>
    </Dialog>
  );
}

describe("ícones do kit", () => {
  it("o X do Dialog desenha o `close` passado ao provider", () => {
    render(
      <KitProvider icons={{ close: <span data-testid="custom-close" /> }}>
        <OpenDialog />
      </KitProvider>,
    );

    const close = screen.getByRole("button", { name: "Fechar" });
    expect(within(close).getByTestId("custom-close")).toBeInTheDocument();
  });

  it("sem provider, o X do Dialog desenha o ícone padrão", () => {
    render(<OpenDialog />);

    const close = screen.getByRole("button", { name: "Fechar" });
    expect(close.querySelector("svg")).not.toBeNull();
    expect(within(close).queryByTestId("custom-close")).not.toBeInTheDocument();
  });

  it("o fechar do Chip segue o `close` do provider", () => {
    render(
      <KitProvider icons={{ close: <span data-testid="custom-close" /> }}>
        <Chip closable onClose={() => {}}>
          Status: pago
        </Chip>
      </KitProvider>,
    );

    const close = screen.getByRole("button", { name: "Remover" });
    expect(within(close).getByTestId("custom-close")).toBeInTheDocument();
  });

  it("trocar um ícone mantém os outros no padrão", () => {
    render(
      <KitProvider icons={{ success: <span data-testid="custom-success" /> }}>
        <Alert tone="success" title="Fatura paga" onDismiss={() => {}} />
      </KitProvider>,
    );

    expect(screen.getByTestId("custom-success")).toBeInTheDocument();
    const dismiss = screen.getByRole("button", { name: "Dispensar aviso" });
    expect(dismiss.querySelector("svg")).not.toBeNull();
  });

  it("chave passada como undefined mantém o ícone padrão", () => {
    render(
      <KitProvider icons={{ close: undefined }}>
        <OpenDialog />
      </KitProvider>,
    );

    const close = screen.getByRole("button", { name: "Fechar" });
    expect(close.querySelector("svg")).not.toBeNull();
  });

  it("o preset de status espalhado num mapa próprio segue o provider", () => {
    render(
      <KitProvider icons={{ statusSuccess: <span data-testid="custom-paid" /> }}>
        <StatusBadge
          status="paid"
          statuses={{ paid: { ...statusPresets.success, label: "Pago" } }}
        />
      </KitProvider>,
    );

    expect(screen.getByTestId("custom-paid")).toBeInTheDocument();
  });

  it("o toast desenha o ícone do tom e o X do provider", async () => {
    render(
      <KitProvider
        icons={{
          success: <span data-testid="custom-success" />,
          close: <span data-testid="custom-close" />,
        }}
      >
        <Toaster />
      </KitProvider>,
    );

    act(() => {
      toast.success("Pedido salvo");
    });

    expect(await screen.findByTestId("custom-success")).toBeInTheDocument();
    expect(screen.getByTestId("custom-close")).toBeInTheDocument();
  });

  it("chave desconhecida falha na tipagem e não troca nenhum ícone", () => {
    // @ts-expect-error `trash` não é uma chave de `KitIcons`.
    const icons: Partial<KitIcons> = { trash: <span data-testid="custom-trash" /> };
    render(
      <KitProvider icons={icons}>
        <OpenDialog />
      </KitProvider>,
    );

    const close = screen.getByRole("button", { name: "Fechar" });
    expect(close.querySelector("svg")).not.toBeNull();
    expect(screen.queryByTestId("custom-trash")).not.toBeInTheDocument();
  });
});

// Primitivos usados sozinhos, sem o componente do kit em volta: leem os
// ícones do mesmo provider.
describe("ícones do kit nos primitivos", () => {
  it("o Checkbox marcado desenha o `check` do provider", () => {
    render(
      <KitProvider icons={{ check: <span data-testid="custom-check" /> }}>
        <Checkbox defaultChecked aria-label="Aceito os termos" />
      </KitProvider>,
    );

    const checkbox = screen.getByRole("checkbox", { name: "Aceito os termos" });
    expect(within(checkbox).getByTestId("custom-check")).toBeInTheDocument();
  });

  it("o SelectTrigger desenha o `dropdown` do provider", () => {
    render(
      <KitProvider icons={{ dropdown: <span data-testid="custom-dropdown" /> }}>
        <Select items={[{ value: "pix", label: "Pix" }]}>
          <SelectTrigger aria-label="Forma de pagamento">
            <SelectValue />
          </SelectTrigger>
        </Select>
      </KitProvider>,
    );

    const trigger = screen.getByRole("combobox", { name: "Forma de pagamento" });
    expect(within(trigger).getByTestId("custom-dropdown")).toBeInTheDocument();
  });

  it("sem provider, o primitivo desenha o ícone padrão", () => {
    render(<Checkbox defaultChecked aria-label="Aceito os termos" />);

    const checkbox = screen.getByRole("checkbox", { name: "Aceito os termos" });
    expect(checkbox.querySelector("svg")).not.toBeNull();
  });

  it("nome desconhecido no provider e no KitIcon falha na tipagem", () => {
    // Guarda de tipo: sem erro de execução possível, o `@ts-expect-error` é o teste.
    // @ts-expect-error nome de ícone desconhecido no provider
    void (<KitProvider icons={{ closee: <span /> }}>{null}</KitProvider>);
    // @ts-expect-error nome de ícone desconhecido no KitIcon
    void (<KitIcon name="closee" />);
  });
});
