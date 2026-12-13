# Padrões globais

O que a peça usa quando o uso não diz, para o app inteiro ou para um trecho, com valor por breakpoint e a precedência em uma tabela.

Os padrões trocam o que a peça usa quando o uso não diz, sem tocar em cada uso. Para ver cada camada da customização mudando a mesma tela, leia [Customização](https://geminexus.github.io/Reactify/conceitos/customizacao.md).

| Onde                        | Alcance       |
| --------------------------- | ------------- |
| `defaults` do `KitProvider` | o app inteiro |
| `<KitDefaults value={…}>`   | uma subárvore |

## O formato

O objeto tem o tipo `KitDefaults`, com duas espécies de chave:

- **`global`**: o vocabulário comum (`variant`, `density`, `rounded`), para toda peça que o aceita.
- **O nome da peça** (`Button`, `Card`, `Field`…): as props dela que aceitam padrão, o `hide` (nas peças visíveis), o `className`, as `classNames` e os `slots`. `Field` vale para a moldura dos campos de texto, área de texto, número, moeda, código, select, autocomplete, data e segredo; as partes próprias de um campo vão na chave dele (`SelectField`, `FileField`).

Chave, prop ou valor desconhecido não compila. A lista completa de cada peça está no tipo `KitComponentDefaults`.

```tsx
// Fora do componente: o mesmo objeto a cada render.
const stockArea: KitDefaults = {
  // O vocabulário comum, para toda peça da área que o aceita.
  global: { density: "compact" },
  // A moldura de todos os campos: fundo tingido e marca nos obrigatórios.
  Field: { variant: "filled", requiredMark: "required" },
  Button: { variant: "tonal" },
};
```

### Área do estoque

```tsx title="area-do-estoque.tsx"
import {
  Button,
  ButtonToggle,
  Card,
  KitDefaults,
  NumberField,
  SelectField,
  TextField,
} from "@geminexus/reactify";
import { useState } from "react";

// Fora do componente: o mesmo objeto a cada render.
const stockArea: KitDefaults = {
  // O vocabulário comum, para toda peça da área que o aceita.
  global: { density: "compact" },
  // A moldura de todos os campos: fundo tingido e marca nos obrigatórios.
  Field: { variant: "filled", requiredMark: "required" },
  Button: { variant: "tonal" },
};

const reasons = [
  { value: "count", label: "Contagem do inventário" },
  { value: "damage", label: "Avaria" },
  { value: "return", label: "Devolução de cliente" },
];

function AdjustmentForm() {
  return (
    <Card
      headingLevel={3}
      title="Ajuste de estoque"
      subtitle="Café torrado em grãos 1 kg · CAF-1KG"
    >
      <div className="flex flex-col gap-4">
        <NumberField label="Quantidade contada" defaultValue={18} min={0} suffix="un." required />
        <SelectField label="Motivo" options={reasons} defaultValue="count" required />
        <TextField label="Observação" placeholder="Ex.: caixa aberta no corredor 3" />
        <div className="flex flex-wrap justify-end gap-2">
          <Button>Cancelar</Button>
          <Button color="primary">Salvar ajuste</Button>
        </div>
      </div>
    </Card>
  );
}

function StockArea() {
  const [mode, setMode] = useState("area");
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <ButtonToggle
        label="Padrões"
        mandatory
        value={[mode]}
        onValueChange={([next]) => next && setMode(next)}
        items={[
          { value: "area", label: "Padrões da área" },
          { value: "kit", label: "Padrões do kit" },
        ]}
      />
      {mode === "area" ? (
        <KitDefaults value={stockArea}>
          <AdjustmentForm />
        </KitDefaults>
      ) : (
        <AdjustmentForm />
      )}
    </div>
  );
}
```

Passe um objeto estável (constante fora do componente ou `useMemo`): um objeto novo a cada render redesenha toda peça da subárvore que lê padrões. Os `defaults` do `KitProvider` podem ir inline, desde que não tragam função.

## Por breakpoint

Os padrões aceitam o mesmo formato das props: `T | { base, sm, md, lg, xl, mobile }`. Um objeto substitui o padrão de fora por inteiro; só `{ mobile: v }` compõe com ele: vale `v` no celular e, acima, o que já valia. O exemplo abre no celular; troque a largura na barra para ver os botões voltarem ao `sm` do app.

### Botões grandes no celular

```tsx title="celular.tsx"
import { Button, Card, Chip, KitDefaults, KitProvider } from "@geminexus/reactify";
import { CameraIcon, CheckIcon, PhoneIcon } from "lucide-react";

// O app inteiro: botões pequenos e tonais.
const appDefaults: KitDefaults = { Button: { size: "sm", variant: "tonal" } };

// A tela do entregador: no celular, botões grandes para o toque. `{ mobile: v }`
// compõe com o padrão em vigor: acima do celular continua valendo o `sm` do app.
const driverDefaults: KitDefaults = { Button: { size: { mobile: "lg" } } };

const stops = [
  { id: "1", customer: "Padaria Trigo Fino", address: "Rua Ouro Preto, 120", volumes: 3 },
  { id: "2", customer: "Café Serra Azul", address: "Av. Afonso Pena, 1500", volumes: 1 },
];

function DriverScreen() {
  return (
    <KitProvider defaults={appDefaults}>
      <div className="flex w-full flex-col gap-3 p-4">
        <p className="m-0 text-meta text-muted-foreground">Rota Centro · 2 paradas restantes</p>
        <KitDefaults value={driverDefaults}>
          {stops.map((stop) => (
            <Card
              key={stop.id}
              headingLevel={3}
              title={stop.customer}
              subtitle={stop.address}
              actions={
                <Chip variant="tonal" color="progress" density="compact">
                  {stop.volumes === 1 ? "1 volume" : `${stop.volumes} volumes`}
                </Chip>
              }
            >
              <div className="flex flex-wrap gap-2">
                <Button color="primary" prependIcon={<CheckIcon aria-hidden />}>
                  Entregue
                </Button>
                <Button prependIcon={<CameraIcon aria-hidden />}>Foto</Button>
                <Button prependIcon={<PhoneIcon aria-hidden />}>Ligar</Button>
              </div>
            </Card>
          ))}
        </KitDefaults>
      </div>
    </KitProvider>
  );
}
```

```tsx
// O app inteiro: botões pequenos e tonais.
const appDefaults: KitDefaults = { Button: { size: "sm", variant: "tonal" } };

// A tela do entregador: no celular, botões grandes para o toque. `{ mobile: v }`
// compõe com o padrão em vigor: acima do celular continua valendo o `sm` do app.
const driverDefaults: KitDefaults = { Button: { size: { mobile: "lg" } } };
```

`mobile` segue sempre a tela do aparelho (abaixo do `display.mobileBreakpoint` do `KitProvider`, padrão `md`); `sm` a `xl` seguem o contêiner quando a peça está num painel do `SplitLayout`, numa `Drawer` ou num cartão com `breakpointsOf="container"`.

## Tempos

A chave `Timing` não é de uma peça: guarda os tempos que a pessoa percebe, para o app inteiro ou um trecho.

| Chave      | Padrão  | Onde vale                                                                                                                                                      |
| ---------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `debounce` | 300 ms  | a pausa na digitação: `useDebouncedValue` e `useDebouncedCallback` sem `delay`, a busca do `SearchField` e do `Autocomplete`, o filtro de texto da `DataTable` |
| `success`  | 2000 ms | quanto o "feito" fica à vista: o sucesso do `Button` e do envio do `FormBuilder`, o `copied` do `useCopy` e o "Copiado" do `CodeBlock`                         |

`defaults={{ Timing: { debounce: 500 } }}` deixa toda busca do app mais paciente; o `debounce` da instância (ou da chave `SearchField`) ainda vence. O atraso da dica fica na chave `Tooltip` (`delay`), que o `TruncatedText` também segue.

## Vibração

A chave `Haptics` guarda a vibração do `useHaptic` e do `feedback.haptic` do `Button`.

| Chave      | Padrão | Onde vale                                                                                                                       |
| ---------- | ------ | ------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`  | `true` | `false` desliga a vibração da subárvore (uma preferência do app); o movimento reduzido não a desliga                            |
| `patterns` | —      | nomes de vibração: trocam um nome do kit (`tap`, `double`, `triple`, `long`) ou acrescentam outros, no formato da Vibration API |

`defaults={{ Haptics: { patterns: { tap: 25, heart: [10, 30, 60] } } }}` deixa o toque mais forte e cria o nome `heart` para o app inteiro. Os nomes somam entre os níveis: um `KitDefaults` de dentro troca só os nomes que diz.

## Precedência

| Tipo                       | Como os níveis se juntam                                                                                   |
| -------------------------- | ---------------------------------------------------------------------------------------------------------- |
| props de valor e `slots`   | substituem: vence a prop do uso, depois o `KitDefaults` mais interno, os de fora, o `KitProvider` e a peça |
| `className` e `classNames` | somam: do `KitProvider` para dentro e, por último, o uso; no conflito, vence a mais interna                |

Em cada nível, a chave da peça vence a `global`. `undefined` conta como não passado; num slot, `null` é "sem conteúdo" e vence.

Provider aninhado ou `KitDefaults`

Um `KitProvider` dentro de outro não recomeça os padrões: os `defaults` dele entram como mais um nível, por dentro dos `KitDefaults` de fora. Para mudar padrões num trecho, use `KitDefaults`; o provider aninhado serve para trocar o locale, as mensagens ou os ícones de um trecho.
