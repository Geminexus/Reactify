import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useEffect } from "react";

import { Button } from "./button";
import type { ButtonFeedbackEffectVars } from "./button-feedback";
import { KitDefaults } from "../../../lib/kit-defaults";
import { stubMatchMedia } from "../../../test/match-media";

function stubVibrate() {
  const vibrate = vi.fn((_pattern: VibratePattern) => true);
  Object.defineProperty(navigator, "vibrate", { value: vibrate, configurable: true });
  return vibrate;
}

afterEach(() => {
  Reflect.deleteProperty(navigator, "vibrate");
  vi.unstubAllGlobals();
});

// O efeito conta as montagens: cada disparo deve montar um novo.
function Burst({
  vars,
  mounts,
}: {
  vars: ButtonFeedbackEffectVars;
  mounts: ButtonFeedbackEffectVars[];
}) {
  useEffect(() => {
    mounts.push(vars);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- uma vez por montagem
  return <span data-testid="estouro" />;
}

function countingEffect(mounts: ButtonFeedbackEffectVars[]) {
  return (vars: ButtonFeedbackEffectVars) => <Burst vars={vars} mounts={mounts} />;
}

function Favorite(props: { defaultPressed?: boolean; mounts?: ButtonFeedbackEffectVars[] }) {
  return (
    <Button
      size="icon"
      variant="text"
      aria-label="Favoritar produto"
      defaultPressed={props.defaultPressed ?? false}
      feedback={{ haptic: "double", animation: "pop" }}
      slots={{ feedbackEffect: countingEffect(props.mounts ?? []) }}
    >
      <svg aria-hidden />
    </Button>
  );
}

describe("Button feedback", () => {
  it("montado já marcado, não traz o atributo, o efeito nem vibra", () => {
    const vibrate = stubVibrate();
    render(<Favorite defaultPressed />);
    const button = screen.getByRole("button", { name: "Favoritar produto" });
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(button).not.toHaveAttribute("data-feedback");
    expect(screen.queryByTestId("estouro")).toBeNull();
    expect(vibrate).not.toHaveBeenCalled();
  });

  it("na alternância, dispara só ao marcar (false → true), nunca ao desmarcar", async () => {
    const vibrate = stubVibrate();
    const mounts: ButtonFeedbackEffectVars[] = [];
    render(<Favorite mounts={mounts} />);
    const button = screen.getByRole("button", { name: "Favoritar produto" });

    await userEvent.click(button);
    expect(button).toHaveAttribute("data-feedback", "odd");
    expect(vibrate).toHaveBeenCalledTimes(1);
    expect(vibrate).toHaveBeenLastCalledWith([15, 70, 15]);

    await userEvent.click(button);
    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(button).toHaveAttribute("data-feedback", "odd");
    expect(vibrate).toHaveBeenCalledTimes(1);

    await userEvent.click(button);
    expect(button).toHaveAttribute("data-feedback", "even");
    expect(vibrate).toHaveBeenCalledTimes(2);
    expect(mounts.map((vars) => vars.activation)).toEqual([1, 2]);
  });

  it('`on: "press"` dispara a cada clique, com a vibração dada', async () => {
    const vibrate = stubVibrate();
    render(<Button feedback={{ on: "press", haptic: [30, 40, 30] }}>Registrar entrega</Button>);
    const button = screen.getByRole("button", { name: "Registrar entrega" });
    await userEvent.click(button);
    await userEvent.click(button);
    await userEvent.click(button);
    expect(vibrate.mock.calls).toEqual([[[30, 40, 30]], [[30, 40, 30]], [[30, 40, 30]]]);
    expect(button).toHaveAttribute("data-feedback", "odd");
  });

  it("o efeito monta de novo a cada disparo e sai com o `done`", async () => {
    const mounts: ButtonFeedbackEffectVars[] = [];
    render(
      <Button feedback={{}} slots={{ feedbackEffect: countingEffect(mounts) }}>
        Aprovar pedido
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Aprovar pedido" });
    await userEvent.click(button);
    await userEvent.click(button);
    expect(mounts.map((vars) => vars.activation)).toEqual([1, 2]);
    expect(screen.getAllByTestId("estouro")).toHaveLength(1);
    // O `done` de um disparo antigo não tira o efeito do disparo atual.
    act(() => mounts[0].done());
    expect(screen.getByTestId("estouro")).toBeInTheDocument();
    act(() => mounts[1].done());
    expect(screen.queryByTestId("estouro")).toBeNull();
  });

  it("o efeito fica fora do nome acessível", async () => {
    render(
      <Button feedback={{}} slots={{ feedbackEffect: <span>Brilho</span> }}>
        Aprovar pedido
      </Button>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Aprovar pedido" }));
    expect(screen.getByRole("button", { name: "Aprovar pedido" })).toBeInTheDocument();
  });

  it("o nome de vibração vem do KitDefaults.Haptics", async () => {
    const vibrate = stubVibrate();
    render(
      <KitDefaults value={{ Haptics: { patterns: { heart: [10, 30, 60] } } }}>
        <Button feedback={{ haptic: "heart" }}>Curtir</Button>
      </KitDefaults>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Curtir" }));
    expect(vibrate).toHaveBeenCalledWith([10, 30, 60]);
  });

  it("o `preventDefault` no onClick cancela o disparo", async () => {
    const vibrate = stubVibrate();
    render(
      <Button feedback={{ haptic: "tap" }} onClick={(event) => event.preventDefault()}>
        Enviar fatura
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Enviar fatura" });
    await userEvent.click(button);
    expect(button).not.toHaveAttribute("data-feedback");
    expect(vibrate).not.toHaveBeenCalled();
  });

  it("com movimento reduzido, o efeito recebe `reducedMotion` e a vibração segue", async () => {
    stubMatchMedia((query) => query === "(prefers-reduced-motion: reduce)");
    const vibrate = stubVibrate();
    const mounts: ButtonFeedbackEffectVars[] = [];
    render(
      <Button feedback={{ haptic: "tap" }} slots={{ feedbackEffect: countingEffect(mounts) }}>
        Aprovar pedido
      </Button>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Aprovar pedido" }));
    expect(mounts[0]?.reducedMotion).toBe(true);
    expect(vibrate).toHaveBeenCalledWith(15);
  });

  it('`on: "activate"` fora da alternância avisa em dev', () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Button feedback={{ on: "activate" }}>Arquivar tarefa</Button>);
    expect(error).toHaveBeenCalledWith(expect.stringContaining("Button.feedback"));
    error.mockRestore();
  });
});
