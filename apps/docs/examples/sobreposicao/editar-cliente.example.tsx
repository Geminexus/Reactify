import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Label,
} from "@geminexus/reactify/primitives";

export default function EditarCliente() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>Editar cliente</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar cliente</DialogTitle>
          <DialogDescription>Papelaria Modelo, cliente desde 2021.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          <Label htmlFor="cliente-email">E-mail de cobrança</Label>
          <Input id="cliente-email" type="email" defaultValue="financeiro@papelariamodelo.com.br" />
        </div>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancelar</DialogClose>
          <DialogClose render={<Button />}>Salvar</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
