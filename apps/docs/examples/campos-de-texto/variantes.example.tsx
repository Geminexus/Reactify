import { TextField } from "@geminexus/reactify";

// As quatro molduras do mesmo campo: a borda inteira, o fundo com o fio de
// baixo, o fundo com o raio inteiro (aqui em pílula) e só o fio de baixo, que
// acende no foco.
export default function FieldVariants() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <TextField label="Cliente (outlined)" defaultValue="Mercado Bom Preço" />
      <TextField label="Cliente (filled)" variant="filled" defaultValue="Padaria Central" />
      <TextField
        label="Cliente (tonal)"
        variant="tonal"
        rounded="full"
        defaultValue="Empório Santa Luzia"
      />
      <TextField
        label="Cliente (underlined)"
        variant="underlined"
        defaultValue="Hortifruti Vila Nova"
      />
    </div>
  );
}
