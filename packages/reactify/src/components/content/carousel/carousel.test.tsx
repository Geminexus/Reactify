import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Button } from "../../actions/button/button";
import { Carousel, useCarousel } from "./carousel";
import { pageOf, pageStarts, stepFrom } from "./carousel-scroll";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const products = ["Cafeteira", "Chaleira", "Torradeira", "Liquidificador", "Batedeira"];
const slides = (count = products.length) =>
  products.slice(0, count).map((name) => <p key={name}>{name}</p>);

const activeSlides = () =>
  screen
    .getAllByRole("group")
    .filter((element) => element.dataset.slot === "carousel-slide" && "active" in element.dataset)
    .map((element) => element.textContent);

describe("páginas do Carousel", () => {
  it("a última página para no último slide que alinha, sem página pela metade", () => {
    // Sete slides, três por vez: 0-2, 3-5 e 4-6.
    expect(pageStarts(4, 3)).toEqual([0, 3, 4]);
    expect(pageStarts(0, 3)).toEqual([0]);
    expect(pageOf([0, 3, 4], 3)).toBe(1);
    expect(pageOf([0, 3, 4], 4)).toBe(2);
  });

  it("o passo dá a volta só com laço", () => {
    expect(stepFrom([0, 3, 4], 4, "next", false)).toBeUndefined();
    expect(stepFrom([0, 3, 4], 4, "next", true)).toBe(0);
    expect(stepFrom([0, 3, 4], 0, "previous", true)).toBe(4);
    expect(stepFrom([0, 3, 4], 4, "previous", false)).toBe(3);
  });
});

describe("Carousel", () => {
  it("as setas trocam de slide e a da ponta fica desabilitada sem laço", () => {
    const onValueChange = vi.fn();
    render(
      <Carousel label="Destaques" onValueChange={onValueChange}>
        {slides(3)}
      </Carousel>,
    );
    const previous = screen.getByRole("button", { name: "Slide anterior" });
    const next = screen.getByRole("button", { name: "Próximo slide" });
    expect(previous.getAttribute("aria-disabled")).toBe("true");

    fireEvent.click(previous);
    expect(onValueChange).not.toHaveBeenCalled();

    fireEvent.click(next);
    fireEvent.click(next);
    expect(onValueChange.mock.calls).toEqual([[1], [2]]);
    expect(activeSlides()).toEqual(["Torradeira"]);
    expect(next.getAttribute("aria-disabled")).toBe("true");
  });

  it("com laço, avançar na última página volta à primeira", () => {
    render(
      <Carousel label="Destaques" loop defaultValue={2}>
        {slides(3)}
      </Carousel>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Próximo slide" }));
    expect(activeSlides()).toEqual(["Cafeteira"]);
  });

  it("vários por vez: os pontos são páginas e o nome diz os slides de cada uma", () => {
    render(
      <Carousel label="Destaques" slidesPerView={2}>
        {slides(5)}
      </Carousel>,
    );
    const dots = screen
      .getAllByRole("button")
      .filter((element) => element.dataset.slot === "carousel-indicator");
    expect(dots.map((dot) => dot.getAttribute("aria-label"))).toEqual([
      "Slides 1 a 2 de 5",
      "Slides 3 a 4 de 5",
      "Slides 4 a 5 de 5",
    ]);
    fireEvent.click(dots[1]);
    expect(activeSlides()).toEqual(["Torradeira", "Liquidificador"]);
    expect(dots[1].getAttribute("aria-current")).toBe("true");
  });

  it("os pontos são uma parada de Tab e as setas do teclado andam entre eles", () => {
    render(<Carousel label="Destaques">{slides(3)}</Carousel>);
    const group = screen.getByRole("group", { name: "Escolher slide" });
    const dots = Array.from(group.querySelectorAll("button"));
    expect(dots.map((dot) => dot.tabIndex)).toEqual([0, -1, -1]);
    dots[0].focus();
    fireEvent.keyDown(dots[0], { key: "ArrowRight" });
    expect(document.activeElement).toBe(dots[1]);
    expect(activeSlides()).toEqual(["Chaleira"]);
    fireEvent.keyDown(dots[1], { key: "End" });
    expect(activeSlides()).toEqual(["Torradeira"]);
  });

  it("tudo à vista: sem setas, pontos nem botão de pausa", () => {
    render(
      <Carousel label="Destaques" slidesPerView={3} autoplay>
        {slides(3)}
      </Carousel>,
    );
    expect(screen.queryAllByRole("button")).toEqual([]);
  });

  it("a troca automática avança, dá a volta e para no botão de pausa", () => {
    vi.useFakeTimers();
    // No jsdom não há observer: a visibilidade na tela é simulada à vista.
    const observers: IntersectionObserverCallback[] = [];
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback: IntersectionObserverCallback) {
          observers.push(callback);
        }
        observe(target: Element) {
          observers.at(-1)?.(
            [{ target, isIntersecting: true, intersectionRatio: 1 } as IntersectionObserverEntry],
            this as unknown as IntersectionObserver,
          );
        }
        unobserve() {}
        disconnect() {}
        takeRecords() {
          return [];
        }
      },
    );
    render(
      <Carousel label="Destaques" autoplay={1000}>
        {slides(2)}
      </Carousel>,
    );
    act(() => void vi.advanceTimersByTime(1000));
    expect(activeSlides()).toEqual(["Chaleira"]);
    act(() => void vi.advanceTimersByTime(1000));
    expect(activeSlides()).toEqual(["Cafeteira"]);

    fireEvent.click(screen.getByRole("button", { name: "Pausar a troca automática" }));
    act(() => void vi.advanceTimersByTime(3000));
    expect(activeSlides()).toEqual(["Cafeteira"]);
    expect(screen.getByRole("button", { name: "Retomar a troca automática" })).toBeTruthy();
    vi.unstubAllGlobals();
  });

  it("o conteúdo do slide comanda o carrossel pelo useCarousel", () => {
    function NextStep() {
      const { next } = useCarousel();
      return <Button onClick={next}>Continuar</Button>;
    }
    render(
      <Carousel label="Etapas" arrows="none">
        <NextStep />
        <p>Endereço</p>
      </Carousel>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    expect(activeSlides()).toEqual(["Endereço"]);
  });
});
