import { AppBar, Avatar, Button, hideClass } from "@geminexus/reactify";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@geminexus/reactify/primitives";
import { PlusIcon, SearchIcon, StoreIcon } from "lucide-react";

export default function BuscaEAcoes() {
  return (
    <div className="w-full overflow-hidden rounded-lg border border-border">
      <AppBar
        brand={
          <>
            <StoreIcon aria-hidden className="size-5 text-primary" />
            Loja Aurora
          </>
        }
        actions={
          <>
            {/* No celular, só o ícone: a busca fica com o espaço. */}
            <Button
              variant="flat"
              color="primary"
              size={{ mobile: "icon" }}
              aria-label="Novo pedido"
              prependIcon={<PlusIcon aria-hidden />}
            >
              Novo pedido
            </Button>
            {/* No celular, o avatar sai (`hideClass`): mais espaço para a busca. */}
            <Avatar name="Marina Alves" size="sm" className={hideClass("mobile")} />
          </>
        }
      >
        {/* O `children` fica no meio e ocupa o espaço que sobra. */}
        <InputGroup className="max-w-96">
          <InputGroupAddon>
            <SearchIcon aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            aria-label="Buscar pedido, cliente ou produto"
            placeholder="Buscar pedido, cliente ou produto"
          />
        </InputGroup>
      </AppBar>
    </div>
  );
}
