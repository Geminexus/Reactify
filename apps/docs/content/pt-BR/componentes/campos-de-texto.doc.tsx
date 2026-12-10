import {
  CurrencyField,
  NumberField,
  OtpField,
  SecretField,
  TextareaField,
  TextField,
  type FieldVariant,
  type KitDensity,
} from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import barraDeBusca from "../../../examples/campos-de-texto/barra-de-busca.example.tsx?raw";
import codigoDeEntrega from "../../../examples/campos-de-texto/codigo-de-entrega.example.tsx?raw";
import codigoDeEntregaFormulario from "../../../examples/campos-de-texto/codigo-de-entrega-formulario.example.tsx?raw";
import desabilitado from "../../../examples/campos-de-texto/desabilitado.example.tsx?raw";
import endereco from "../../../examples/campos-de-texto/endereco.example.tsx?raw";
import enderecoFormulario from "../../../examples/campos-de-texto/endereco-formulario.example.tsx?raw";
import erro from "../../../examples/campos-de-texto/erro.example.tsx?raw";
import limiteDeCredito from "../../../examples/campos-de-texto/limite-de-credito.example.tsx?raw";
import limiteDeCreditoFormulario from "../../../examples/campos-de-texto/limite-de-credito-formulario.example.tsx?raw";
import mascaras from "../../../examples/campos-de-texto/mascaras.example.tsx?raw";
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
  api: ["TextField", "TextareaField", "SecretField", "OtpField", "NumberField", "CurrencyField"],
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
        action: "No código, apaga a casa; numa casa vazia, apaga a anterior.",
      },
    ],
    notes: [
      "Cada campo liga o rótulo, a ajuda, o contador e o erro ao controle; o erro entra na descrição acessível.",
      "O `prefix` e o `suffix` entram na descrição acessível: “R$” e “kg” são lidos junto do valor.",
      "O botão de mostrar a senha diz o estado (`aria-pressed`); o de limpar devolve o foco ao campo.",
    ],
  },
  related: ["FormBuilder", "SelectField", "DateField", "FileField"],
  whenToUse:
    "- Uma linha de texto: **TextField**; várias linhas: **TextareaField**.\n- Senha ou chave: **SecretField**; código enviado por SMS ou e-mail: **OtpField**.\n- Quantidade ou medida: **NumberField**; dinheiro: **CurrencyField**.\n- Data: o **DateField**; uma opção de uma lista: o **SelectField**.",
});
