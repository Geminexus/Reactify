import { Feature } from "@geminexus/reactify";
import { CheckIcon, TruckIcon } from "lucide-react";

const items = [
  "Rotas do dia por entregador",
  "Prova de entrega com foto",
  "Aviso por e-mail e SMS",
];

export default function WithList() {
  return (
    <Feature
      layout="horizontal"
      icon={<TruckIcon aria-hidden />}
      title="Entregas rastreadas"
      description="Do centro de distribuição à porta do cliente, sem ligar para a transportadora."
      className="max-w-md"
    >
      {/* O `children` entra abaixo da descrição. */}
      <ul className="m-0 mt-2 flex list-none flex-col gap-1.5 p-0 text-ui text-foreground">
        {items.map((item) => (
          <li key={item} className="flex items-center gap-2">
            <CheckIcon aria-hidden className="size-4 shrink-0 text-primary" />
            {item}
          </li>
        ))}
      </ul>
    </Feature>
  );
}
