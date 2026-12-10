import { Button, SearchField, SelectField, TextField } from "@geminexus/reactify";
import { SlidersHorizontalIcon } from "lucide-react";

const views = ["Pedidos abertos", "Entregues", "Todos"];

// Uma barra de filtros: a busca em pílula sem rótulo à vista (o nome segue
// para o leitor de tela), o seletor com o rótulo ao lado e na largura dele, e
// o botão na mesma linha. No celular, a busca ocupa a linha toda.
export default function SearchBar() {
  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-wrap items-end gap-3">
        <SearchField
          label="Buscar pedidos"
          labelPlacement="hidden"
          placeholder="Cliente, número ou produto"
          variant="tonal"
          rounded="full"
          width={{ base: "full", md: "80" }}
        />
        <SelectField
          label="Ver"
          labelPlacement="inline"
          width="auto"
          options={views}
          defaultValue="Pedidos abertos"
        />
        <Button variant="outlined" prependIcon={<SlidersHorizontalIcon aria-hidden />}>
          Filtros
        </Button>
      </div>
      {/* Atributos nativos do input: o limite corta a digitação, e o Enter do
          teclado do celular diz "Enviar". */}
      <TextField
        className="max-w-sm"
        label="Apelido da entrega"
        counter={20}
        slotProps={{ input: { maxLength: 20, enterKeyHint: "send", autoComplete: "off" } }}
      />
    </div>
  );
}
