# Acessibilidade

O que o kit já resolve no teclado, no leitor de tela, no contraste e no toque, e o que fica com quem monta a tela.

As peças do kit saem com papel, estado e foco certos. A tela continua sendo de quem a monta: o nome de cada ação, o texto ao lado de cada ícone e a ordem do conteúdo vêm do app.

### Fechar o pedido

```tsx title="fechamento.tsx"
import { Button, ButtonToggle, Card, Chip } from "@geminexus/reactify";
import { PrinterIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";

const carriers = [
  { value: "rota-sul", label: "Rota Sul" },
  { value: "expresso-norte", label: "Expresso" },
  { value: "retirada", label: "Retirada" },
];

function OrderClosing() {
  const [carrier, setCarrier] = useState<string[]>([]);
  // O motivo vira a dica no foco e no toque e a descrição acessível do botão.
  const reason = carrier.length === 0 ? "Escolha a transportadora antes de fechar." : undefined;
  return (
    <Card
      headingLevel={2}
      title="Fechar o pedido #4820"
      subtitle="Padaria Trigo Fino · 3 volumes"
      actions={
        <Chip variant="tonal" color="progress" density="compact">
          Em separação
        </Chip>
      }
      className="w-full max-w-lg"
    >
      <div className="flex flex-col gap-4">
        {/* Uma parada de Tab no grupo; as setas trocam a opção. */}
        <ButtonToggle
          label="Transportadora"
          items={carriers}
          value={carrier}
          onValueChange={setCarrier}
        />
        <div className="flex flex-wrap items-center gap-2">
          <Button color="primary" disabled={reason}>
            Fechar pedido
          </Button>
          <Button size="icon" aria-label="Imprimir etiqueta">
            <PrinterIcon aria-hidden />
          </Button>
          <Button size="icon" aria-label="Cancelar pedido" color="destructive">
            <Trash2Icon aria-hidden />
          </Button>
        </div>
      </div>
    </Card>
  );
}
```

Pelo teclado: Tab chega ao grupo das transportadoras e as setas trocam a opção. "Fechar pedido" continua focável e diz por que está bloqueado.

## Teclado

- **Uma parada de Tab por grupo, setas dentro:** grupos de botões, abas, menus, listas de opções e o calendário.
- **Foco previsível:** o diálogo prende o foco e o devolve a quem o abriu; o menu volta ao botão que o abriu; no envio com erro, o foco vai ao primeiro campo inválido.
- **Anel de foco** em toda peça interativa, com 3:1 sobre o fundo em qualquer marca.
- **Painel que rola por dentro** (o do `SplitLayout`) entra no Tab para rolar pelas setas.

## O motivo do desabilitado

Um botão cinza sem explicação trava a pessoa. No `Button`, `disabled` aceita o motivo em texto: o botão fica bloqueado, mas continua focável, mostra a dica no foco e no toque e leva o motivo na descrição acessível.

```tsx
// O motivo vira a dica no foco e no toque e a descrição acessível do botão.
const reason = carrier.length === 0 ? "Escolha a transportadora antes de fechar." : undefined;
```

O botão recebe o motivo em `disabled={reason}` (trecho abaixo, em "Nome e ícone"); sem motivo, `undefined` o libera. Item de menu, opção do `ButtonToggle` e ação de barra (`ActionConfig`) aceitam o motivo do mesmo jeito. Use `disabled` sem texto só quando o motivo já está à vista na tela.

## Nome e ícone

Ícone nunca é a única pista: erro, sucesso e andamento vêm com texto. O botão só de ícone leva `aria-label`, que vira o nome dele (sem ele, o tipo não compila); o ícone vai com `aria-hidden`.

```tsx
<Button color="primary" disabled={reason}>
  Fechar pedido
</Button>
<Button size="icon" aria-label="Imprimir etiqueta">
  <PrinterIcon aria-hidden />
</Button>
<Button size="icon" aria-label="Cancelar pedido" color="destructive">
  <Trash2Icon aria-hidden />
</Button>
```

Quando o botão vira só ícone num breakpoint, o `aria-label` contém o rótulo visível ("Imprimir" e "Imprimir pedido"): quem fala o que vê acha o botão. Veja [Breakpoints e responsividade](https://geminexus.github.io/Reactify/recursos/breakpoints-e-responsividade.md).

## Leitor de tela

- **Estados anunciados:** carregando (`aria-busy`), sucesso do `Button` e os toasts saem em região viva.
- **Erro de campo** ligado ao controle como descrição; o erro geral do formulário fica no topo.
- **Texto cortado** pelo `TruncatedText` abre inteiro no foco e no mouse, nunca por `title` nativo.
- **Idioma:** num trecho em outra língua, ponha `lang` no elemento em volta.

## Contraste, toque e movimento

- **Contraste:** todo par de texto e fundo dos temas passa AA, no claro e no escuro; para um tema próprio, confira com `checkThemeContrast` ([Tema](https://geminexus.github.io/Reactify/recursos/tema.md)).
- **Toque:** no celular, botões, campos, opções, abas e itens de navegação têm 44px de altura.
- **Movimento:** com o movimento reduzido do sistema, as transições do kit viram troca direta.
- **Zoom:** o texto usa `rem` e a tela não corta em 390px.
