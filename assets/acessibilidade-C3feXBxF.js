import{a as e}from"./components-CU5ehERa.js";import{bn as t}from"./base-ui-D1DvZW_E.js";import{n}from"./lib-D70WCAxn.js";import{r}from"./define-144l1Jj-.js";import{t as i}from"./doc-example-BVxsF47F.js";var a=t(),o=`import { Button, ButtonToggle, Card, Chip } from "@geminexus/reactify";
import { PrinterIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";

const carriers = [
  { value: "rota-sul", label: "Rota Sul" },
  { value: "expresso-norte", label: "Expresso" },
  { value: "retirada", label: "Retirada" },
];

export default function OrderClosing() {
  const [carrier, setCarrier] = useState<string[]>([]);
  // #region reason
  // O motivo vira a dica no foco e no toque e a descrição acessível do botão.
  const reason = carrier.length === 0 ? "Escolha a transportadora antes de fechar." : undefined;
  // #endregion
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
          {/* #region buttons */}
          <Button color="primary" disabled={reason}>
            Fechar pedido
          </Button>
          <Button size="icon" aria-label="Imprimir etiqueta">
            <PrinterIcon aria-hidden />
          </Button>
          <Button size="icon" aria-label="Cancelar pedido" color="destructive">
            <Trash2Icon aria-hidden />
          </Button>
          {/* #endregion */}
        </div>
      </div>
    </Card>
  );
}
`,s={toc:[{id:`fechar-o-pedido`,title:`Fechar o pedido`,level:3},{id:`teclado`,title:`Teclado`,level:2},{id:`o-motivo-do-desabilitado`,title:`O motivo do desabilitado`,level:2},{id:`nome-e-ícone`,title:`Nome e ícone`,level:2},{id:`leitor-de-tela`,title:`Leitor de tela`,level:2},{id:`contraste-toque-e-movimento`,title:`Contraste, toque e movimento`,level:2}]};function c(e){let t={a:`a`,code:`code`,h2:`h2`,li:`li`,p:`p`,pre:`pre`,strong:`strong`,ul:`ul`,...n(),...e.components};return(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)(t.p,{children:`As peças do kit saem com papel, estado e foco certos. A tela continua sendo de quem a monta: o nome de cada ação, o texto ao lado de cada ícone e a ordem do conteúdo vêm do app.`}),`
`,(0,a.jsx)(i,{title:`Fechar o pedido`,example:r(`acessibilidade-fechamento`,{"fechamento.tsx":o}),id:`fechar-o-pedido`}),`
`,(0,a.jsx)(t.p,{children:`Pelo teclado: Tab chega ao grupo das transportadoras e as setas trocam a opção. "Fechar pedido" continua focável e diz por que está bloqueado.`}),`
`,(0,a.jsx)(t.h2,{id:`teclado`,children:`Teclado`}),`
`,(0,a.jsxs)(t.ul,{children:[`
`,(0,a.jsxs)(t.li,{children:[(0,a.jsx)(t.strong,{children:`Uma parada de Tab por grupo, setas dentro:`}),` grupos de botões, abas, menus, listas de opções e o calendário.`]}),`
`,(0,a.jsxs)(t.li,{children:[(0,a.jsx)(t.strong,{children:`Foco previsível:`}),` o diálogo prende o foco e o devolve a quem o abriu; o menu volta ao botão que o abriu; no envio com erro, o foco vai ao primeiro campo inválido.`]}),`
`,(0,a.jsxs)(t.li,{children:[(0,a.jsx)(t.strong,{children:`Anel de foco`}),` em toda peça interativa, com 3:1 sobre o fundo em qualquer marca.`]}),`
`,(0,a.jsxs)(t.li,{children:[(0,a.jsx)(t.strong,{children:`Painel que rola por dentro`}),` (o do `,(0,a.jsx)(t.code,{children:`SplitLayout`}),`) entra no Tab para rolar pelas setas.`]}),`
`]}),`
`,(0,a.jsx)(t.h2,{id:`o-motivo-do-desabilitado`,children:`O motivo do desabilitado`}),`
`,(0,a.jsxs)(t.p,{children:[`Um botão cinza sem explicação trava a pessoa. No `,(0,a.jsx)(t.code,{children:`Button`}),`, `,(0,a.jsx)(t.code,{children:`disabled`}),` aceita o motivo em texto: o botão fica bloqueado, mas continua focável, mostra a dica no foco e no toque e leva o motivo na descrição acessível.`]}),`
`,(0,a.jsx)(t.pre,{children:(0,a.jsx)(t.code,{className:`language-tsx`,children:`// O motivo vira a dica no foco e no toque e a descrição acessível do botão.
const reason = carrier.length === 0 ? "Escolha a transportadora antes de fechar." : undefined;
`})}),`
`,(0,a.jsxs)(t.p,{children:[`O botão recebe o motivo em `,(0,a.jsx)(t.code,{children:`disabled={reason}`}),` (trecho abaixo, em "Nome e ícone"); sem motivo, `,(0,a.jsx)(t.code,{children:`undefined`}),` o libera. Item de menu, opção do `,(0,a.jsx)(t.code,{children:`ButtonToggle`}),` e ação de barra (`,(0,a.jsx)(t.code,{children:`ActionConfig`}),`) aceitam o motivo do mesmo jeito. Use `,(0,a.jsx)(t.code,{children:`disabled`}),` sem texto só quando o motivo já está à vista na tela.`]}),`
`,(0,a.jsx)(t.h2,{id:`nome-e-ícone`,children:`Nome e ícone`}),`
`,(0,a.jsxs)(t.p,{children:[`Ícone nunca é a única pista: erro, sucesso e andamento vêm com texto. O botão só de ícone leva `,(0,a.jsx)(t.code,{children:`aria-label`}),`, que vira o nome dele (sem ele, o tipo não compila); o ícone vai com `,(0,a.jsx)(t.code,{children:`aria-hidden`}),`.`]}),`
`,(0,a.jsx)(t.pre,{children:(0,a.jsx)(t.code,{className:`language-tsx`,children:`<Button color="primary" disabled={reason}>
  Fechar pedido
</Button>
<Button size="icon" aria-label="Imprimir etiqueta">
  <PrinterIcon aria-hidden />
</Button>
<Button size="icon" aria-label="Cancelar pedido" color="destructive">
  <Trash2Icon aria-hidden />
</Button>
`})}),`
`,(0,a.jsxs)(t.p,{children:[`Quando o botão vira só ícone num breakpoint, o `,(0,a.jsx)(t.code,{children:`aria-label`}),` contém o rótulo visível ("Imprimir" e "Imprimir pedido"): quem fala o que vê acha o botão. Veja `,(0,a.jsx)(t.a,{href:`/recursos/breakpoints-e-responsividade`,children:`Breakpoints e responsividade`}),`.`]}),`
`,(0,a.jsx)(t.h2,{id:`leitor-de-tela`,children:`Leitor de tela`}),`
`,(0,a.jsxs)(t.ul,{children:[`
`,(0,a.jsxs)(t.li,{children:[(0,a.jsx)(t.strong,{children:`Estados anunciados:`}),` carregando (`,(0,a.jsx)(t.code,{children:`aria-busy`}),`), sucesso do `,(0,a.jsx)(t.code,{children:`Button`}),` e os toasts saem em região viva.`]}),`
`,(0,a.jsxs)(t.li,{children:[(0,a.jsx)(t.strong,{children:`Erro de campo`}),` ligado ao controle como descrição; o erro geral do formulário fica no topo.`]}),`
`,(0,a.jsxs)(t.li,{children:[(0,a.jsx)(t.strong,{children:`Texto cortado`}),` pelo `,(0,a.jsx)(t.code,{children:`TruncatedText`}),` abre inteiro no foco e no mouse, nunca por `,(0,a.jsx)(t.code,{children:`title`}),` nativo.`]}),`
`,(0,a.jsxs)(t.li,{children:[(0,a.jsx)(t.strong,{children:`Idioma:`}),` num trecho em outra língua, ponha `,(0,a.jsx)(t.code,{children:`lang`}),` no elemento em volta.`]}),`
`]}),`
`,(0,a.jsx)(t.h2,{id:`contraste-toque-e-movimento`,children:`Contraste, toque e movimento`}),`
`,(0,a.jsxs)(t.ul,{children:[`
`,(0,a.jsxs)(t.li,{children:[(0,a.jsx)(t.strong,{children:`Contraste:`}),` todo par de texto e fundo dos temas passa AA, no claro e no escuro; para um tema próprio, confira com `,(0,a.jsx)(t.code,{children:`checkThemeContrast`}),` (`,(0,a.jsx)(t.a,{href:`/recursos/tema`,children:`Tema`}),`).`]}),`
`,(0,a.jsxs)(t.li,{children:[(0,a.jsx)(t.strong,{children:`Toque:`}),` no celular, botões, campos, opções, abas e itens de navegação têm 44px de altura.`]}),`
`,(0,a.jsxs)(t.li,{children:[(0,a.jsx)(t.strong,{children:`Movimento:`}),` com o movimento reduzido do sistema, as transições do kit viram troca direta.`]}),`
`,(0,a.jsxs)(t.li,{children:[(0,a.jsx)(t.strong,{children:`Zoom:`}),` o texto usa `,(0,a.jsx)(t.code,{children:`rem`}),` e a tela não corta em 390px.`]}),`
`]})]})}var l=e(function(e={}){let{wrapper:t}={...n(),...e.components};return t?(0,a.jsx)(t,{...e,children:(0,a.jsx)(c,{...e})}):c(e)});export{l as default,s as handle};