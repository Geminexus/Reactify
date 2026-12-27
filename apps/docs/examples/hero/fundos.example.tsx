import { Hero, Stack } from "@geminexus/reactify";

const backdrops = [
  {
    backdrop: "grid",
    title: "Malha de fios",
    text: "Passa a ideia de precisão: painéis, relatórios.",
  },
  { backdrop: "dots", title: "Pontos", text: "Mais leve que a malha, para páginas de texto." },
  { backdrop: "glow", title: "Clarão", text: "A cor primária no topo, para o lançamento." },
] as const;

export default function Backdrops() {
  return (
    <Stack gap="md" className="w-full">
      {backdrops.map((item) => (
        <Hero
          key={item.backdrop}
          headingLevel={3}
          backdrop={item.backdrop}
          eyebrow={`backdrop="${item.backdrop}"`}
          title={item.title}
          description={item.text}
          className="rounded-xl border border-border"
          // Um quadro de amostra: menos respiro e título menor que o da página.
          classNames={{ container: "py-12", title: "text-section" }}
        />
      ))}
    </Stack>
  );
}
