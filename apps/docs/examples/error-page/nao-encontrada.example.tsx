import { Button, ErrorPage, Stack, TextField } from "@geminexus/reactify";
import { SearchIcon } from "lucide-react";
import { useState } from "react";

// A página que não existe: o número grande, a volta ao início e, abaixo, um
// atalho para a pessoa achar o que procurava sem recomeçar do zero.
export default function PageNotFound() {
  const [query, setQuery] = useState("");
  return (
    <ErrorPage status={404} code homeHref="#inicio">
      <Stack gap="md" align="center">
        <TextField
          label="Buscar na loja"
          labelPlacement="hidden"
          placeholder="Buscar pedidos, clientes, produtos"
          prependIcon={<SearchIcon aria-hidden />}
          value={query}
          onChange={(next) => setQuery(next ?? "")}
        />
        <Stack direction="horizontal" wrap gap="xs" justify="center">
          <Button variant="text" size="sm" href="#pedidos">
            Pedidos
          </Button>
          <Button variant="text" size="sm" href="#clientes">
            Clientes
          </Button>
          <Button variant="text" size="sm" href="#ajuda">
            Central de ajuda
          </Button>
        </Stack>
      </Stack>
    </ErrorPage>
  );
}
