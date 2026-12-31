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

  it("as miniaturas levam ao slide, ficam no lugar dos pontos e são uma parada de Tab", () => {
    const onValueChange = vi.fn();
    render(
      <Carousel
        label="Fotos"
        onValueChange={onValueChange}
        thumbnails={["/frente.jpg", "/lado.jpg", <span key="aberta">Aberta</span>]}
      >
        {slides(3)}
      </Carousel>,
    );
    // Um grupo só de escolha de slide: as miniaturas, sem os pontos.
    const group = screen.getByRole("group", { name: "Escolher slide" });
    expect(group.dataset.slot).toBe("carousel-thumbnails");
    const thumbnails = Array.from(group.querySelectorAll("button"));
    expect(thumbnails.map((thumbnail) => thumbnail.getAttribute("aria-label"))).toEqual([
      "Slide 1 de 3",
      "Slide 2 de 3",
      "Slide 3 de 3",
    ]);
    // Texto é o endereço da imagem; o nó entra como veio.
    expect(thumbnails[0].querySelector("img")?.getAttribute("src")).toBe("/frente.jpg");
    expect(thumbnails[2].textContent).toBe("Aberta");
    expect(thumbnails.map((thumbnail) => thumbnail.tabIndex)).toEqual([0, -1, -1]);

    fireEvent.click(thumbnails[2]);
    expect(onValueChange).toHaveBeenLastCalledWith(2);
    expect(activeSlides()).toEqual(["Torradeira"]);
    expect(thumbnails[2].getAttribute("aria-current")).toBe("true");
    expect("active" in thumbnails[2].dataset).toBe(true);

    thumbnails[2].focus();
    fireEvent.keyDown(thumbnails[2], { key: "ArrowRight" });
    expect(document.activeElement).toBe(thumbnails[0]);
    expect(activeSlides()).toEqual(["Cafeteira"]);
  });

  it("a faixa ao lado anda com a seta de baixo e a de cima", () => {
    render(
      <Carousel label="Fotos" thumbnailsPosition="end" thumbnails={["/a.jpg", "/b.jpg", "/c.jpg"]}>
        {slides(3)}
      </Carousel>,
    );
    const root = screen.getByRole("group", { name: "Fotos" });
    expect(root.dataset.thumbnails).toBe("end");
    const thumbnails = Array.from(
      screen.getByRole("group", { name: "Escolher slide" }).querySelectorAll("button"),
    );
    thumbnails[0].focus();
    fireEvent.keyDown(thumbnails[0], { key: "ArrowRight" });
    expect(activeSlides()).toEqual(["Cafeteira"]);
    fireEvent.keyDown(thumbnails[0], { key: "ArrowDown" });
    expect(activeSlides()).toEqual(["Chaleira"]);
  });

  it("na vertical, as teclas dos pontos são a de baixo e a de cima", () => {
    render(
      <Carousel label="Novidades" orientation="vertical">
        {slides(3)}
      </Carousel>,
    );
    expect(screen.getByRole("group", { name: "Novidades" }).dataset.orientation).toBe("vertical");
    const dots = Array.from(
      screen.getByRole("group", { name: "Escolher slide" }).querySelectorAll("button"),
    );
    dots[0].focus();
    fireEvent.keyDown(dots[0], { key: "ArrowRight" });
    expect(activeSlides()).toEqual(["Cafeteira"]);
    fireEvent.keyDown(dots[0], { key: "ArrowDown" });
    expect(activeSlides()).toEqual(["Chaleira"]);
    fireEvent.keyDown(dots[1], { key: "ArrowUp" });
    expect(activeSlides()).toEqual(["Cafeteira"]);
  });

  it("na troca por opacidade, é um slide por vez e o que está fora de vista fica inerte", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <Carousel label="Destaques" transition="fade" slidesPerView={2}>
        {slides(3)}
      </Carousel>,
    );
    // O `slidesPerView` não vale: três páginas de um slide, com aviso em dev.
    expect(error).toHaveBeenCalledWith(expect.stringContaining('transition="fade"'));
    const all = screen
      .getAllByRole("group")
      .filter((element) => element.dataset.slot === "carousel-slide");
    expect(all.map((slide) => slide.hasAttribute("inert"))).toEqual([false, true, true]);
    expect(activeSlides()).toEqual(["Cafeteira"]);

    fireEvent.click(screen.getByRole("button", { name: "Próximo slide" }));
    expect(all.map((slide) => slide.hasAttribute("inert"))).toEqual([true, false, true]);
    expect(activeSlides()).toEqual(["Chaleira"]);
    error.mockRestore();
  });

  it("na troca por opacidade, o dedo que desliza de lado troca de slide; o que sobe, não", () => {
    render(
      <Carousel label="Destaques" transition="fade">
        {slides(3)}
      </Carousel>,
    );
    const viewport = document.querySelector('[data-slot="carousel-viewport"]') as HTMLElement;
    const touch = (type: string, clientX: number, clientY: number) => {
      const event = new MouseEvent(type, { bubbles: true, clientX, clientY });
      Object.defineProperties(event, {
        pointerType: { value: "touch" },
        pointerId: { value: 7 },
      });
      act(() => void viewport.dispatchEvent(event));
    };
    // Para cima: é a rolagem da página.
    touch("pointerdown", 200, 300);
    touch("pointerup", 190, 120);
    expect(activeSlides()).toEqual(["Cafeteira"]);
    // Para a esquerda: o próximo.
    touch("pointerdown", 200, 300);
    touch("pointerup", 120, 310);
    expect(activeSlides()).toEqual(["Chaleira"]);
    // Para a direita: volta.
    touch("pointerdown", 120, 300);
    touch("pointerup", 200, 300);
    expect(activeSlides()).toEqual(["Cafeteira"]);
  });

  it("no centro com vários por vez, cada slide tem a sua parada e os vizinhos à vista contam", () => {
    render(
      <Carousel label="Destaques" align="center" slidesPerView={3}>
        {slides(4)}
      </Carousel>,
    );
    // Um ponto por slide: a seta anda um, e nenhum slide fica sem poder parar no meio.
    const dots = Array.from(
      screen.getByRole("group", { name: "Escolher slide" }).querySelectorAll("button"),
    );
    expect(dots.map((dot) => dot.getAttribute("aria-label"))).toEqual([
      "Slide 1 de 4",
      "Slide 2 de 4",
      "Slide 3 de 4",
      "Slide 4 de 4",
    ]);
    // No primeiro, só ele e o vizinho de depois estão à vista (antes dele não há slide).
    expect(activeSlides()).toEqual(["Cafeteira", "Chaleira"]);
    fireEvent.click(screen.getByRole("button", { name: "Próximo slide" }));
    // O do meio e um vizinho de cada lado.
    expect(activeSlides()).toEqual(["Cafeteira", "Chaleira", "Torradeira"]);
  });
});
