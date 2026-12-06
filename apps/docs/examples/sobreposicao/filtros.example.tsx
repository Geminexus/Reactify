import {
  Button,
  Checkbox,
  Label,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@geminexus/reactify/primitives";
import { ListFilterIcon } from "lucide-react";

const situacoes = [
  { id: "em-aberto", label: "Em aberto", total: 14 },
  { id: "vencidas", label: "Vencidas", total: 3 },
  { id: "pagas", label: "Pagas", total: 52 },
];

export default function FiltrosDeFaturas() {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" />}>
        <ListFilterIcon data-icon="inline-start" aria-hidden />
        Filtros
      </SheetTrigger>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>Filtrar faturas</SheetTitle>
          <SheetDescription>Escolha as situações que entram na lista.</SheetDescription>
        </SheetHeader>
        <fieldset className="grid gap-3 px-4">
          <legend className="sr-only">Situação</legend>
          {situacoes.map((situacao) => (
            <Label key={situacao.id} className="font-normal">
              <Checkbox defaultChecked={situacao.id !== "pagas"} />
              {situacao.label}
              <span className="ml-auto text-muted-foreground tabular-nums">{situacao.total}</span>
            </Label>
          ))}
        </fieldset>
        <SheetFooter>
          <SheetClose render={<Button />}>Aplicar filtros</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
