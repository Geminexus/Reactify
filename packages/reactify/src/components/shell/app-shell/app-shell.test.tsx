import type { ReactNode } from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  BotIcon,
  FilesIcon,
  KeyRoundIcon,
  MessagesSquareIcon,
  PlugIcon,
  SparklesIcon,
  UsersIcon,
  WrenchIcon,
} from "lucide-react";
import { describe, expect, it } from "vitest";

import { AppShell, type NavSection } from "./app-shell";
import { KitProvider, type LinkRenderProps } from "../../../lib/kit-provider";

const product: NavSection[] = [
  {
    id: "main",
    items: [
      { id: "conversations", label: "Conversas", icon: <MessagesSquareIcon />, href: "/conversas" },
      { id: "files", label: "Arquivos", icon: <FilesIcon />, href: "/arquivos" },
    ],
  },
];

const admin: NavSection[] = [
  {
    id: "build",
    label: "Construção",
    items: [
      { id: "agents", label: "Agentes", icon: <BotIcon />, href: "/agentes" },
      { id: "skills", label: "Skills", icon: <SparklesIcon />, href: "/skills" },
      { id: "capabilities", label: "Capacidades", icon: <WrenchIcon />, href: "/capacidades" },
    ],
  },
  {
    id: "access",
    label: "Acesso",
    items: [
      { id: "connectors", label: "Conectores", icon: <PlugIcon />, href: "/conectores" },
      { id: "credentials", label: "Credenciais", icon: <KeyRoundIcon />, href: "/credenciais" },
      { id: "users", label: "Usuários", icon: <UsersIcon />, href: "/usuarios" },
    ],
  },
];

// Link sem router: o clique não navega (jsdom), só registra.
function renderLink(href: string, children: ReactNode, props: LinkRenderProps) {
  return (
    <a href={href} {...props} onClick={(event) => event.preventDefault()}>
      {children}
    </a>
  );
}

function RouterLinks({ children }: { children: ReactNode }) {
  return <KitProvider linkRenderer={renderLink}>{children}</KitProvider>;
}

describe("AppShell", () => {
  it("marca o item da página aberta como atual", () => {
    render(
      <AppShell nav={product} activeId="files">
        <p>Conteúdo</p>
      </AppShell>,
      { wrapper: RouterLinks },
    );

    const current = screen
      .getAllByRole("link", { name: "Arquivos" })
      .map((link) => link.getAttribute("aria-current"));
    expect(current.length).toBeGreaterThan(0);
    expect(current.every((value) => value === "page")).toBe(true);
    expect(
      screen
        .getAllByRole("link", { name: "Conversas" })
        .some((link) => link.hasAttribute("aria-current")),
    ).toBe(false);
  });

  it("com até cinco itens, o celular usa a barra inferior e não tem menu", () => {
    render(
      <AppShell nav={product} activeId="files">
        <p>Conteúdo</p>
      </AppShell>,
      { wrapper: RouterLinks },
    );

    expect(screen.queryByRole("button", { name: "Abrir menu" })).not.toBeInTheDocument();
  });

  it("com mais de cinco itens, o menu abre e fecha ao tocar num link", async () => {
    const user = userEvent.setup();
    render(
      <AppShell nav={admin} activeId="agents">
        <p>Conteúdo</p>
      </AppShell>,
      { wrapper: RouterLinks },
    );

    await user.click(screen.getByRole("button", { name: "Abrir menu" }));
    const menu = await screen.findByRole("dialog");
    await user.click(within(menu).getByRole("link", { name: "Credenciais" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });
});
