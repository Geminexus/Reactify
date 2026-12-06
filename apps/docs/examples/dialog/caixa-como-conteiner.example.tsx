import { Button, CurrencyField, Dialog, NumberField, Stack, TextField } from "@geminexus/reactify";
import { PackagePlusIcon } from "lucide-react";

export default function NewProduct() {
  return (
    <Dialog
      trigger={
        <Button variant="flat" color="primary" prependIcon={<PackagePlusIcon aria-hidden />}>
          Novo produto
        </Button>
      }
      title="Novo produto"
      description="Ele aparece no catálogo assim que for salvo."
      size="lg"
      // Os breakpoints do conteúdo seguem a caixa (672px no `lg`), não a tela.
      breakpointsOf="container"
      actions={({ close }) => (
        <>
          <Button variant="outlined" color="neutral" onClick={close}>
            Cancelar
          </Button>
          <Button variant="flat" color="primary" onClick={close}>
            Salvar produto
          </Button>
        </>
      )}
    >
      <Stack gap="md">
        <TextField label="Nome" defaultValue="Café em grãos 1 kg" />
        {/* Lado a lado a partir de 640px de caixa (`sm`); no sheet do celular, um embaixo do outro. */}
        <Stack direction={{ base: "vertical", sm: "horizontal" }} gap="md">
          <CurrencyField className="flex-1" label="Preço" defaultValue={64.9} />
          <NumberField className="flex-1" label="Estoque inicial" defaultValue={120} />
        </Stack>
      </Stack>
    </Dialog>
  );
}
