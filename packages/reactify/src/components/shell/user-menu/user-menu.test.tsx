import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { UserMenu } from "./user-menu";
import { KitProvider } from "../../../lib/kit-provider";

function renderMenu(props: Partial<React.ComponentProps<typeof UserMenu>> = {}) {
  const onProfile = vi.fn();
  const onSignOut = vi.fn();
  render(
    <KitProvider>
      <UserMenu
        name="Renata Souza"
        email="renata@lojaaurora.com.br"
        actions={[
          { id: "sign-out", label: "Sair", destructive: true, onSelect: onSignOut },
          { id: "profile", label: "Meu perfil", onSelect: onProfile },
        ]}
        {...props}
      />
    </KitProvider>,
  );
  return { onProfile, onSignOut };
}

describe("UserMenu", () => {
  it("o gatilho tem o nome da conta e abre o menu com a pessoa e as ações", async () => {
    const user = userEvent.setup();
    const { onProfile } = renderMenu();

    await user.click(screen.getByRole("button", { name: "Conta de Renata Souza" }));
    const menu = await screen.findByRole("menu");
    expect(menu).toHaveTextContent("renata@lojaaurora.com.br");

    // A destrutiva vai para o fim, como no ActionMenu.
    const items = screen.getAllByRole("menuitem");
    expect(items.map((item) => item.textContent)).toEqual(["Meu perfil", "Sair"]);

    await user.click(screen.getByRole("menuitem", { name: "Meu perfil" }));
    expect(onProfile).toHaveBeenCalledTimes(1);
  });

  it("as seções vêm antes das ações, com o título do grupo", async () => {
    const user = userEvent.setup();
    const onSwitch = vi.fn();
    renderMenu({
      sections: [
        {
          id: "orgs",
          label: "Organizações",
          actions: [{ id: "org-aurora", label: "Loja Aurora", onSelect: onSwitch }],
        },
      ],
    });

    await user.click(screen.getByRole("button", { name: "Conta de Renata Souza" }));
    expect(await screen.findByRole("group", { name: "Organizações" })).toBeInTheDocument();
    const items = screen.getAllByRole("menuitem");
    expect(items[0]).toHaveTextContent("Loja Aurora");
  });

  it("trigger person mostra o nome no gatilho; collapsed deixa só o avatar à vista", () => {
    const { rerender } = render(
      <KitProvider>
        <UserMenu
          trigger="person"
          name="Renata Souza"
          email="renata@lojaaurora.com.br"
          actions={[]}
        />
      </KitProvider>,
    );
    // Com o nome à vista, é ele que nomeia o gatilho (sem `aria-label` por cima).
    const button = screen.getByRole("button", { name: /Renata Souza/ });
    expect(button).toHaveAttribute("data-trigger", "person");
    expect(button).toHaveTextContent("renata@lojaaurora.com.br");

    rerender(
      <KitProvider>
        <UserMenu
          trigger="person"
          collapsed
          name="Renata Souza"
          email="renata@lojaaurora.com.br"
          actions={[]}
        />
      </KitProvider>,
    );
    expect(button).toHaveAttribute("data-trigger", "avatar");
    // O texto segue no botão só para o leitor de tela: o nome não se perde.
    expect(screen.getByText("renata@lojaaurora.com.br").parentElement).toHaveClass("sr-only");
    expect(button).toHaveAccessibleName(/Renata Souza/);
  });
});
