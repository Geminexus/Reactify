import {
  CurrencyField,
  MentionsField,
  NumberField,
  OtpField,
  SecretField,
  TagsField,
  TextareaField,
  TextField,
  type FieldVariant,
  type KitDensity,
} from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import barraDeBusca from "../../../examples/campos-de-texto/barra-de-busca.example.tsx?raw";
import categoriasDoProduto from "../../../examples/campos-de-texto/categorias-do-produto.example.tsx?raw";
import codigoDeEntrega from "../../../examples/campos-de-texto/codigo-de-entrega.example.tsx?raw";
import comentario from "../../../examples/campos-de-texto/comentario.example.tsx?raw";
import comentarioFormulario from "../../../examples/campos-de-texto/comentario-formulario.example.tsx?raw";
import codigoDeEntregaFormulario from "../../../examples/campos-de-texto/codigo-de-entrega-formulario.example.tsx?raw";
import convidarPorEmail from "../../../examples/campos-de-texto/convidar-por-email.example.tsx?raw";
import desabilitado from "../../../examples/campos-de-texto/desabilitado.example.tsx?raw";
import endereco from "../../../examples/campos-de-texto/endereco.example.tsx?raw";
import enderecoFormulario from "../../../examples/campos-de-texto/endereco-formulario.example.tsx?raw";
import erro from "../../../examples/campos-de-texto/erro.example.tsx?raw";
import etiquetas from "../../../examples/campos-de-texto/etiquetas.example.tsx?raw";
import etiquetasFormulario from "../../../examples/campos-de-texto/etiquetas-formulario.example.tsx?raw";
import limiteDeCredito from "../../../examples/campos-de-texto/limite-de-credito.example.tsx?raw";
import limiteDeCreditoFormulario from "../../../examples/campos-de-texto/limite-de-credito-formulario.example.tsx?raw";
import mascaras from "../../../examples/campos-de-texto/mascaras.example.tsx?raw";
import mencoesDoServidor from "../../../examples/campos-de-texto/mencoes-do-servidor.example.tsx?raw";
import mencoesPessoaEPedido from "../../../examples/campos-de-texto/mencoes-pessoa-e-pedido.example.tsx?raw";
import observacoes from "../../../examples/campos-de-texto/observacoes.example.tsx?raw";
import observacoesFormulario from "../../../examples/campos-de-texto/observacoes-formulario.example.tsx?raw";
import quantidade from "../../../examples/campos-de-texto/quantidade.example.tsx?raw";
import quantidadeFormulario from "../../../examples/campos-de-texto/quantidade-formulario.example.tsx?raw";
import senha from "../../../examples/campos-de-texto/senha.example.tsx?raw";
import senhaFormulario from "../../../examples/campos-de-texto/senha-formulario.example.tsx?raw";
import somenteLeitura from "../../../examples/campos-de-texto/somente-leitura.example.tsx?raw";
import variantes from "../../../examples/campos-de-texto/variantes.example.tsx?raw";

const companyName = "Mercado Bom Preço Ltda.";

// O Uso desenha a razão social; o código traz as props fixas e as dos controles.
function CompanyName(props: {
  variant?: FieldVariant;
  density?: KitDensity;
  clearable?: boolean;
  required?: boolean;
  readonly?: boolean;
  disabled?: boolean;
  loading?: boolean;
}) {
  return (
    <TextField
      {...props}
      className="w-72 max-w-full"
      label="Razão social"
      defaultValue={companyName}
    />
  );
}

export default defineComponentDoc({
  name: "TextField",
  title: "Campos de texto e número",
  slug: "campos-de-texto",
  category: "formulario",
  summary:
    "Digitar texto, senha, código, número e dinheiro, com máscara, contador e formato do `locale`. Cada campo serve solto, com `value` e `onChange`, ou no `FormBuilder`, pelo `type`.",
  thumbnail: <TextField className="w-72" label="Razão social" defaultValue={companyName} />,
  thumbnailScale: 0.75,
  usage: {
    component: CompanyName,
    codeProps: {
      label: '"Razão social"',
      defaultValue: `"${companyName}"`,
    },
    controls: [
      {
        prop: "variant",
        kind: "segment",
        options: ["outlined", "filled", "tonal", "underlined"],
      },
      {
        prop: "density",
        kind: "segment",
        options: ["compact", "default", "comfortable"],
        initial: "default",
      },
      { prop: "clearable", kind: "switch" },
      { prop: "required", kind: "switch" },
      { prop: "readonly", kind: "switch" },
      { prop: "disabled", kind: "switch" },
      { prop: "loading", kind: "switch" },
    ],
  },
  api: [
    "TextField",
    "TextareaField",
    "SecretField",
    "OtpField",
    "TagsField",
    "MentionsField",
    "NumberField",
    "CurrencyField",
  ],
  members: [
    {
      name: "TextareaField",
      text: "Texto longo, que cresce com o conteúdo entre `rows` e `maxRows`; o contador mostra quanto falta.",
      example: exampleRef("campos-de-texto-observacoes", {
        "convencional.tsx": observacoes,
        "schema.tsx": observacoesFormulario,
      }),
      thumbnail: (
        <TextareaField
          className="w-72"
          label="Observações da entrega"
          rows={3}
          defaultValue="Entregar após as 14h, pela doca 2."
        />
      ),
      thumbnailScale: 0.75,
    },
    {
      name: "SecretField",
      text: "Senha e chave de acesso: o texto fica oculto e `revealable` põe o botão de mostrar. O `autoComplete` padrão é `new-password`; num login, use `current-password`.",
      example: exampleRef("campos-de-texto-senha", {
        "convencional.tsx": senha,
        "schema.tsx": senhaFormulario,
      }),
      thumbnail: (
        <SecretField
          className="w-72"
          label="Senha do portal do cliente"
          defaultValue="estoque2026"
          revealable
        />
      ),
      thumbnailScale: 0.75,
    },
    {
      name: "OtpField",
      text: "Um código curto, uma casa por dígito; colar preenche todas. `onComplete` recebe o código inteiro, e `submitOnComplete` envia o formulário.",
      example: exampleRef("campos-de-texto-codigo-de-entrega", {
        "convencional.tsx": codigoDeEntrega,
        "schema.tsx": codigoDeEntregaFormulario,
      }),
      thumbnail: <OtpField label="Código de confirmação" length={6} defaultValue="4821" />,
      thumbnailScale: 0.75,
    },
    {
      name: "TagsField",
      text: "Uma lista de textos livres: etiquetas, palavras-chave, e-mails. Enter ou vírgula criam a etiqueta, Backspace no campo vazio tira a última, e colar uma lista cria várias de uma vez. O valor é `string[]`; sem etiqueta, `undefined` no formulário.",
      example: exampleRef("campos-de-texto-etiquetas", {
        "convencional.tsx": etiquetas,
        "schema.tsx": etiquetasFormulario,
      }),
      thumbnail: (
        <TagsField
          className="w-72"
          label="Etiquetas do pedido"
          defaultValue={["Frágil", "Urgente"]}
        />
      ),
      thumbnailScale: 0.75,
    },
    {
      name: "MentionsField",
      text: "Texto longo com menções: digitar `@` no começo de uma palavra abre a lista de sugestões junto ao texto, que filtra sem caixa nem acento; Enter ou Tab escolhe, e a menção fica realçada. O valor é um texto só, com cada menção escrita como `@[Ana Lima](ana)`; `parseMentions` (de `helpers`) devolve o texto à vista e quem foi mencionado.",
      example: exampleRef("campos-de-texto-comentario", {
        "convencional.tsx": comentario,
        "schema.tsx": comentarioFormulario,
      }),
      thumbnail: (
        <MentionsField
          className="w-72"
          label="Comentário no pedido"
          rows={2}
          options={["Ana Lima", "Bruno Costa"]}
          defaultValue="Oi, @[Ana Lima](Ana Lima), pode conferir?"
        />
      ),
      thumbnailScale: 0.75,
    },
    {
      name: "NumberField",
      text: 'Um número exato, com − e + nas pontas e as setas do teclado, parando em `min` e `max`. Para peso e preço, `controls="hidden"` e `precision`.',
      example: exampleRef("campos-de-texto-quantidade", {
        "convencional.tsx": quantidade,
        "schema.tsx": quantidadeFormulario,
      }),
      thumbnail: (
        <NumberField className="w-56" label="Quantidade" min={1} defaultValue={6} suffix="cx." />
      ),
      thumbnailScale: 0.75,
    },
    {
      name: "CurrencyField",
      text: "Dinheiro no formato do `locale`, com a moeda do `KitProvider`; o valor vai como número puro, e vazio vai como `undefined`.",
      example: exampleRef("campos-de-texto-limite-de-credito", {
        "convencional.tsx": limiteDeCredito,
        "schema.tsx": limiteDeCreditoFormulario,
      }),
      thumbnail: <CurrencyField className="w-56" label="Limite de crédito" defaultValue={15000} />,
      thumbnailScale: 0.75,
    },
  ],
  guide: {
    props: [
      {
        title: "Solto ou no formulário",
        text: 'O mesmo endereço nos dois modos: solto, com `defaultValue` e `onChange` (que recebe o valor, nunca o evento); no `FormBuilder`, uma entrada `type: "text"` por campo. No formulário, o texto vazio vai ao `onSubmit` como `undefined`, o que o `.optional()` do schema aceita: limpe o Complemento e salve.',
        example: exampleRef("campos-de-texto-endereco", {
          "convencional.tsx": endereco,
          "schema.tsx": enderecoFormulario,
        }),
      },
      {
        title: "Estilo da moldura",
        text: '`variant` troca a moldura de todo campo: `outlined` (o padrão, a borda inteira), `filled` (fundo e fio de baixo), `tonal` (fundo, fio apagado em volta e o raio inteiro: com `rounded="full"`, a pílula preenchida) e `underlined` (só o fio de baixo, que engrossa no foco e fica tracejado no `readonly`), para a busca numa barra ou um formulário enxuto. No `underlined`, o `rounded` não vale.',
        example: exampleRef("campos-de-texto-variantes", { "variantes.tsx": variantes }),
      },
      {
        title: "Rótulo, largura e atributos do input",
        text: '`labelPlacement="hidden"` deixa o rótulo só para o leitor de tela (a busca em pílula); `"inline"` o põe ao lado do controle, numa barra. `width` dá a largura do campo numa fileira: `"auto"` (o tamanho do controle), um token ou um valor CSS, também por breakpoint. `slotProps.input` leva os atributos nativos do input (`maxLength`, `autoComplete`, `enterKeyHint`). O `labelPlacement` e o `slotProps.input` aceitam padrão pela chave `Field` do `KitDefaults`.',
        example: exampleRef("campos-de-texto-barra-de-busca", {
          "barra-de-busca.tsx": barraDeBusca,
        }),
      },
      {
        title: "Máscara, prefixo e contador",
        text: '`mask` formata a digitação (`cnpj`, `phone`, `cep` ou um padrão como `"AAA-####"`) e guarda só os dígitos. `prefix` e `suffix` ficam fora do valor; `counter` mostra os caracteres, e passa a vermelho acima do número.',
        example: exampleRef("campos-de-texto-mascaras", { "mascaras.tsx": mascaras }),
      },
      {
        title: "Etiquetas: validar, ajustar e colar",
        text: "`validate` decide se o texto vira etiqueta (`false` ou a mensagem do erro) e `transform` o ajusta antes; o recusado fica no campo, com o motivo, para a pessoa corrigir. `separators` diz o que fecha a etiqueta ao digitar e o que separa o texto colado (aqui, vírgula, ponto e vírgula e espaço). Repetida não entra, sem caixa nem acento (`unique`). Cole “ana@loja.com; bruno@loja.com carla”.",
        example: exampleRef("campos-de-texto-convidar-por-email", {
          "convidar-por-email.tsx": convidarPorEmail,
        }),
      },
      {
        title: "Etiquetas: só as sugestões e limite",
        text: "`suggestions` abre uma lista filtrada pelo texto, sem as que já entraram. Com `allowCustom={false}`, só elas entram: o texto igual a uma sugestão a escolhe, com a grafia dela. `max` é quantas cabem; no limite, o campo avisa e a lista não abre. Para escolher entre opções com valor e rótulo diferentes, use o **AutocompleteField** com `multiple`.",
        example: exampleRef("campos-de-texto-categorias-do-produto", {
          "categorias-do-produto.tsx": categoriasDoProduto,
        }),
      },
      {
        title: "Menções: mais de um gatilho e o texto depois",
        text: '`options` são as sugestões do `@`; `triggers` dá as de cada gatilho pelo caractere (`{ "#": pedidos }`). O valor guarda o gatilho, o rótulo e o `value` de cada menção, então `parseMentions(valor, { triggers })` devolve o texto à vista e a posição de cada uma: dá para saber quem avisar e para desenhar um link em cada menção. Apagar qualquer parte de uma menção apaga a menção inteira; digitar no meio dela a desfaz, e o texto fica.',
        example: exampleRef("campos-de-texto-mencoes-pessoa-e-pedido", {
          "pessoa-e-pedido.tsx": mencoesPessoaEPedido,
        }),
      },
      {
        title: "Menções: sugestões do servidor",
        text: "No lugar da lista, `options` (ou um gatilho de `triggers`) aceita a função que busca: ela recebe o texto digitado depois do gatilho, vazio logo depois dele, e devolve as opções. A busca espera a pausa da digitação, vale a resposta mais recente, e a lista diz “Buscando…” e o erro. Sem sugestão, o espaço seguinte fecha a lista: já não é um nome.",
        example: exampleRef("campos-de-texto-mencoes-do-servidor", {
          "do-servidor.tsx": mencoesDoServidor,
        }),
      },
      {
        title: "Somente leitura",
        text: "Com `readonly`, o valor fica visível, focável e selecionável, sem edição: a moldura fica tracejada e o botão de limpar some.",
        example: exampleRef("campos-de-texto-somente-leitura", {
          "somente-leitura.tsx": somenteLeitura,
        }),
      },
      {
        title: "Desabilitado, com o motivo",
        text: "Com `disabled`, o campo esmaece e sai do Tab. Diga o motivo na `hint`: ela segue legível e é a descrição acessível do controle.",
        example: exampleRef("campos-de-texto-desabilitado", { "desabilitado.tsx": desabilitado }),
      },
      {
        title: "Erro",
        text: "`error` mostra a mensagem com ícone sob o campo e marca o controle como inválido. Com uma lista, a primeira fica à vista e as outras vão ao selo “+N”.",
        example: exampleRef("campos-de-texto-erro", { "erro.tsx": erro }),
      },
    ],
    examples: [],
  },
  a11y: {
    keys: [
      { keys: ["↑", "↓"], action: "No número, soma ou tira um passo, parando em `min` e `max`." },
      { keys: ["←", "→"], action: "No código, anda entre as casas." },
      {
        keys: ["Backspace"],
        action:
          "No código, apaga a casa; numa casa vazia, apaga a anterior. Nas etiquetas, com o campo vazio, tira a última. Nas menções, apaga a menção inteira.",
      },
      {
        keys: ["Enter", "Tab"],
        action: "Nas menções, com a lista aberta, escolhem a sugestão em destaque.",
      },
      {
        keys: ["Esc"],
        action: "Nas menções, fecha a lista e deixa o texto como está.",
      },
    ],
    notes: [
      "Cada campo liga o rótulo, a ajuda, o contador e o erro ao controle; o erro entra na descrição acessível.",
      "O `prefix` e o `suffix` entram na descrição acessível: “R$” e “kg” são lidos junto do valor.",
      "O botão de mostrar a senha diz o estado (`aria-pressed`); o de limpar devolve o foco ao campo.",
      "Nas etiquetas, ← e → andam do campo para as etiquetas, e Backspace ou Delete tiram a que está em foco; cada entrada e saída é anunciada ao leitor de tela, e o motivo da recusada também.",
      "Nas menções, o foco fica no texto: a lista é um `listbox` que o campo comanda (`aria-controls` e `aria-activedescendant`), com ↑ e ↓ para andar, Enter ou Tab para escolher e Esc para fechar sem mexer no texto. O total de sugestões, o vazio e o erro da busca são anunciados; a palavra em composição (IME) não abre a lista.",
    ],
  },
  related: ["FormBuilder", "SelectField", "DateField", "FileField"],
  whenToUse:
    "- Uma linha de texto: **TextField**; várias linhas: **TextareaField**.\n- Senha ou chave: **SecretField**; código enviado por SMS ou e-mail: **OtpField**.\n- Lista de textos livres (etiquetas, e-mails de convite): **TagsField**.\n- Comentário ou nota em que se chama alguém com `@`: **MentionsField**.\n- Quantidade ou medida: **NumberField**; dinheiro: **CurrencyField**.\n- Data: o **DateField**; uma opção de uma lista: o **SelectField**.",
});
