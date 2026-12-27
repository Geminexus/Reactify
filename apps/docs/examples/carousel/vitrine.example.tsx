import { Button, Carousel } from "@geminexus/reactify";

import { highlights } from "./slides";

export default function StoreHighlights() {
  return (
    <Carousel
      label="Destaques da loja"
      // O slide do meio fica no centro e os vizinhos espiam dos dois lados.
      align="center"
      slidesPerView={{ base: 1.1, md: 1.35 }}
      gap={{ base: "sm", md: "md" }}
      loop
      // Os vizinhos ficam um pouco menores: o olho vai para o slide à vista,
      // e o texto deles segue legível.
      classNames={{
        slide: ({ active }) =>
          active
            ? "transition-transform duration-(--duration-base)"
            : "scale-95 transition-transform duration-(--duration-base)",
      }}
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
