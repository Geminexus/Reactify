import { Kbd } from "@geminexus/reactify";

export default function SizeAndSeparator() {
  return (
    <div className="grid w-full max-w-lg grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] gap-6 text-ui">
      <div className="flex flex-col items-start gap-2">
        <span className="text-meta text-muted-foreground">Tamanho padrão</span>
        <Kbd keys="mod+shift+p" />
        <Kbd keys="mod+shift+p" separator="+" />
      </div>
      <div className="flex flex-col items-start gap-2">
        <span className="text-meta text-muted-foreground">Pequeno, para menu e dica</span>
        <Kbd keys="mod+shift+p" size="sm" />
        <Kbd keys="mod+shift+p" size="sm" separator="+" />
      </div>
    </div>
  );
}
