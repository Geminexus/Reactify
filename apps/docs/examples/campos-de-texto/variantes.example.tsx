import { TextField } from "@geminexus/reactify";

// As três molduras do mesmo campo: a borda inteira, o fundo com o fio de baixo
// e só o fio de baixo, que acende no foco.
export default function FieldVariants() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <TextField label="Cliente (outlined)" defaultValue="Mercado Bom Preço" />
      <TextField label="Cliente (filled)" variant="filled" defaultValue="Padaria Central" />
      <TextField
        label="Cliente (underlined)"
        variant="underlined"
        defaultValue="Hortifruti Vila Nova"
      />
    </div>
  );
}
