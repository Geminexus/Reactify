import { useEffect, useLayoutEffect } from "react";
import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { KitProvider } from "../../../lib/kit-provider";
import { toast, Toaster } from "./toast";

// Arquivo próprio: o `warnOnce` deduplica por módulo, e aqui o aviso falso de
// "sem host" precisa poder aparecer em cada teste.
const settle = () =>
  act(async () => void (await new Promise((resolve) => setTimeout(resolve, 20))));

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
  vi.restoreAllMocks();
});

describe("toast disparado na montagem, com host montado depois", () => {
  it("Toaster do app depois dos filhos e toast no efeito de um filho: sem aviso", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    function Welcome() {
      useEffect(() => {
        toast("Bem-vindo");
      }, []);
      return null;
    }
    render(
      <KitProvider toaster={false}>
        <Welcome />
        <Toaster />
      </KitProvider>,
    );
    await settle();

    expect(await screen.findByText("Bem-vindo")).toBeInTheDocument();
    expect(spy).not.toHaveBeenCalled();
  });

  it("toast no useLayoutEffect de um filho do provider: sem aviso", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    function Welcome() {
      useLayoutEffect(() => {
        toast("Bem-vindo de novo");
      }, []);
      return null;
    }
    render(
      <KitProvider>
        <Welcome />
      </KitProvider>,
    );
    await settle();

    expect(await screen.findByText("Bem-vindo de novo")).toBeInTheDocument();
    expect(spy).not.toHaveBeenCalled();
  });
});
