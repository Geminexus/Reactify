import { Button, Carousel } from "@geminexus/reactify";

import { highlights } from "./slides";

export default function StoreHero() {
  return (
    <Carousel
      label="Destaques da loja"
      // Os slides trocam no lugar, por opacidade, um por vez.
      transition="fade"
      // A cada 6 s; o ponto ativo enche no tempo do intervalo.
      autoplay={6000}
      loop
      className="mx-auto w-full max-w-2xl"
    >
      {highlights.map((highlight) => (
        <article
          key={highlight.id}
          className="flex flex-col overflow-hidden rounded-xl border border-border bg-card"
        >
          <img src={highlight.src} alt="" className="aspect-video w-full object-cover" />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4">
            <div className="flex min-w-0 flex-1 basis-56 flex-col gap-1">
              <h3 className="text-title">{highlight.title}</h3>
              <p className="text-body text-muted-foreground">{highlight.text}</p>
            </div>
            <Button variant="outlined" color="neutral" href={`#${highlight.id}`}>
              Ver detalhes
            </Button>
          </div>
        </article>
      ))}
    </Carousel>
  );
}
