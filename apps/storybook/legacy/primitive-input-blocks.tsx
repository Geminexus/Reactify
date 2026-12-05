import { useState } from "react";
import { BoldIcon, ItalicIcon, MinusIcon, PlusIcon, SearchIcon } from "lucide-react";

import { PrimitiveCell, PrimitiveGallery } from "./primitive-cell";
import { Button } from "@geminexus/reactify/primitives/button";
import { ButtonGroup, ButtonGroupText } from "@geminexus/reactify/primitives/button-group";
import { Calendar } from "@geminexus/reactify/primitives/calendar";
import { Checkbox } from "@geminexus/reactify/primitives/checkbox";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@geminexus/reactify/primitives/combobox";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@geminexus/reactify/primitives/command";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@geminexus/reactify/primitives/dropdown-menu";
import { Field, FieldDescription, FieldLabel } from "@geminexus/reactify/primitives/field";
import { Input } from "@geminexus/reactify/primitives/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@geminexus/reactify/primitives/input-group";
import { Label } from "@geminexus/reactify/primitives/label";
import { RadioGroup, RadioGroupItem } from "@geminexus/reactify/primitives/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@geminexus/reactify/primitives/select";
import { Slider } from "@geminexus/reactify/primitives/slider";
import { Switch } from "@geminexus/reactify/primitives/switch";
import { Textarea } from "@geminexus/reactify/primitives/textarea";
import { Toggle } from "@geminexus/reactify/primitives/toggle";

const paymentMethods = [
  { value: "pix", label: "Pix" },
  { value: "card", label: "Cartão de crédito" },
  { value: "invoice", label: "Boleto" },
];

const products = ["Caderno universitário", "Caneta esferográfica", "Papel A4", "Grampeador"];

/** Ações e entrada de valor: botões, campos soltos e controles de escolha simples. */
export function PrimitiveInputs() {
  return (
    <PrimitiveGallery>
      <PrimitiveCell name="button">
        <Button>Salvar</Button>
        <Button variant="outline">Cancelar</Button>
        <Button variant="ghost" size="icon" aria-label="Buscar">
          <SearchIcon aria-hidden />
        </Button>
      </PrimitiveCell>
      <PrimitiveCell name="button-group">
        <ButtonGroup aria-label="Quantidade">
          <Button variant="outline" size="icon" aria-label="Diminuir">
            <MinusIcon aria-hidden />
          </Button>
          <ButtonGroupText>3 itens</ButtonGroupText>
          <Button variant="outline" size="icon" aria-label="Aumentar">
            <PlusIcon aria-hidden />
          </Button>
        </ButtonGroup>
      </PrimitiveCell>
      <PrimitiveCell name="toggle">
        <Toggle aria-label="Negrito" defaultPressed>
          <BoldIcon aria-hidden />
        </Toggle>
        <Toggle aria-label="Itálico">
          <ItalicIcon aria-hidden />
        </Toggle>
      </PrimitiveCell>
      <PrimitiveCell name="input">
        <Input aria-label="Cliente" placeholder="Nome do cliente" />
      </PrimitiveCell>
      <PrimitiveCell name="input-group">
        <InputGroup>
          <InputGroupAddon>
            <SearchIcon aria-hidden />
          </InputGroupAddon>
          <InputGroupInput aria-label="Buscar pedidos" placeholder="Buscar pedidos" />
        </InputGroup>
      </PrimitiveCell>
      <PrimitiveCell name="textarea">
        <Textarea aria-label="Observações" placeholder="Observações da entrega" />
      </PrimitiveCell>
      <PrimitiveCell name="label">
        <Label htmlFor="primitive-label-email">E-mail para a fatura</Label>
        <Input id="primitive-label-email" type="email" placeholder="financeiro@exemplo.com" />
      </PrimitiveCell>
      <PrimitiveCell name="field">
        <Field>
          <FieldLabel htmlFor="primitive-field-code">Código do produto</FieldLabel>
          <Input id="primitive-field-code" placeholder="PRD-0042" />
          <FieldDescription>Aparece na etiqueta da caixa.</FieldDescription>
        </Field>
      </PrimitiveCell>
      <PrimitiveCell name="checkbox">
        <Label className="flex items-center gap-2">
          <Checkbox defaultChecked />
          Enviar nota fiscal por e-mail
        </Label>
      </PrimitiveCell>
      <PrimitiveCell name="radio-group">
        <RadioGroup defaultValue="pix" aria-label="Forma de pagamento">
          {paymentMethods.map((method) => (
            <Label key={method.value} className="flex items-center gap-2">
              <RadioGroupItem value={method.value} />
              {method.label}
            </Label>
          ))}
        </RadioGroup>
      </PrimitiveCell>
      <PrimitiveCell name="switch">
        <Label className="flex items-center gap-2">
          <Switch defaultChecked />
          Avisar quando o pedido sair
        </Label>
      </PrimitiveCell>
      <PrimitiveCell name="slider">
        <Slider aria-label="Desconto" defaultValue={[10]} max={30} showValue="always" />
      </PrimitiveCell>
    </PrimitiveGallery>
  );
}

/** Escolha numa lista: select, combobox, comandos, calendário e menu. */
export function PrimitiveChoices() {
  const [day, setDay] = useState<Date | undefined>(new Date(2026, 11, 15));
  return (
    <PrimitiveGallery>
      <PrimitiveCell name="select">
        <Select items={paymentMethods} defaultValue="pix">
          <SelectTrigger aria-label="Forma de pagamento">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {paymentMethods.map((method) => (
              <SelectItem key={method.value} value={method.value}>
                {method.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </PrimitiveCell>
      <PrimitiveCell name="combobox">
        <Combobox items={products}>
          <ComboboxInput aria-label="Produto" placeholder="Buscar produto" />
          <ComboboxContent>
            <ComboboxEmpty>Nenhum produto encontrado.</ComboboxEmpty>
            <ComboboxList>
              {(product: string) => (
                <ComboboxItem key={product} value={product}>
                  {product}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </PrimitiveCell>
      <PrimitiveCell name="command">
        <Command className="rounded-lg border border-border">
          <CommandInput placeholder="Buscar ação" />
          <CommandList>
            <CommandEmpty>Nenhuma ação encontrada.</CommandEmpty>
            <CommandGroup heading="Pedidos">
              <CommandItem>Novo pedido</CommandItem>
              <CommandItem>Exportar faturas</CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </PrimitiveCell>
      <PrimitiveCell name="calendar" wide>
        <Calendar
          mode="single"
          selected={day}
          onSelect={setDay}
          defaultMonth={new Date(2026, 11, 1)}
          holidays={[{ date: new Date(2026, 11, 25), name: "Natal" }]}
        />
      </PrimitiveCell>
      <PrimitiveCell name="dropdown-menu">
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="outline" />}>Exibir</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuGroup>
              <DropdownMenuLabel>Colunas</DropdownMenuLabel>
              <DropdownMenuCheckboxItem defaultChecked>Cliente</DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem>Vencimento</DropdownMenuCheckboxItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Restaurar padrão</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </PrimitiveCell>
    </PrimitiveGallery>
  );
}
