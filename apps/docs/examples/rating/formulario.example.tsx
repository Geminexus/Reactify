import { Button, Rating } from "@geminexus/reactify";
import { useState, type FormEvent } from "react";

export default function NativeForm() {
  const [sent, setSent] = useState<string>();

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // A nota chega pelo `name`, como qualquer campo do formulário.
    setSent(String(new FormData(event.currentTarget).get("atendimento")));
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col items-start gap-4">
      <div className="flex flex-col gap-2">
        <span className="text-ui font-semibold">Atendimento</span>
        <Rating name="atendimento" label="Atendimento" defaultValue={4} />
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-ui font-semibold text-muted-foreground">Embalagem</span>
        <Rating disabled defaultValue={5} label="Embalagem" />
        <span className="text-meta text-muted-foreground">Avaliada na entrega anterior.</span>
      </div>
      <Button type="submit" variant="flat" color="primary">
        Enviar
      </Button>
      <p className="text-meta text-muted-foreground" aria-live="polite">
        {sent === undefined ? "Nada enviado ainda." : `Enviado: atendimento=${sent}`}
      </p>
    </form>
  );
}
