import {
  AutocompleteField,
  CascadeField,
  CheckboxField,
  ColorField,
  RadioField,
  SelectField,
  SliderField,
  SwitchField,
  TreeSelectField,
  type FieldVariant,
  type KitDensity,
} from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import { customers } from "../../../examples/campos-de-escolha/clientes";
import { catalog } from "../../../examples/campos-de-escolha/categorias";
import { deliveryOptions, orderStatuses } from "../../../examples/campos-de-escolha/pedidos";
import { departments as departmentTree } from "../../../examples/campos-de-escolha/departamentos";
import aparencia from "../../../examples/campos-de-escolha/aparencia.example.tsx?raw";
import avisoAoCliente from "../../../examples/campos-de-escolha/aviso-ao-cliente.example.tsx?raw";
import corComTransparencia from "../../../examples/campos-de-escolha/cor-com-transparencia.example.tsx?raw";
import corDaMarca from "../../../examples/campos-de-escolha/cor-da-marca.example.tsx?raw";
import corDaMarcaFormulario from "../../../examples/campos-de-escolha/cor-da-marca-formulario.example.tsx?raw";
import tomDoSelo from "../../../examples/campos-de-escolha/tom-do-selo.example.tsx?raw";
import avisoAoClienteFormulario from "../../../examples/campos-de-escolha/aviso-ao-cliente-formulario.example.tsx?raw";
import permissoes from "../../../examples/campos-de-escolha/permissoes.example.tsx?raw";
import precoEVolume from "../../../examples/campos-de-escolha/preco-e-volume.example.tsx?raw";
import canaisDeVenda from "../../../examples/campos-de-escolha/canais-de-venda.example.tsx?raw";
import categoria from "../../../examples/campos-de-escolha/categoria.example.tsx?raw";
import categoriaFormulario from "../../../examples/campos-de-escolha/categoria-formulario.example.tsx?raw";
import categorias from "../../../examples/campos-de-escolha/categorias.ts?raw";
import regiaoDeEntrega from "../../../examples/campos-de-escolha/regiao-de-entrega.example.tsx?raw";
import cliente from "../../../examples/campos-de-escolha/cliente.example.tsx?raw";
import clienteFormulario from "../../../examples/campos-de-escolha/cliente-formulario.example.tsx?raw";
import clientes from "../../../examples/campos-de-escolha/clientes.ts?raw";
import acessosPorModulo from "../../../examples/campos-de-escolha/acessos-por-modulo.example.tsx?raw";
import departamento from "../../../examples/campos-de-escolha/departamento.example.tsx?raw";
import departamentoComBusca from "../../../examples/campos-de-escolha/departamento-com-busca.example.tsx?raw";
import departamentoFormulario from "../../../examples/campos-de-escolha/departamento-formulario.example.tsx?raw";
import departamentos from "../../../examples/campos-de-escolha/departamentos.ts?raw";
import desabilitado from "../../../examples/campos-de-escolha/desabilitado.example.tsx?raw";
import descontoMaximo from "../../../examples/campos-de-escolha/desconto-maximo.example.tsx?raw";
import descontoMaximoFormulario from "../../../examples/campos-de-escolha/desconto-maximo-formulario.example.tsx?raw";
import erro from "../../../examples/campos-de-escolha/erro.example.tsx?raw";
import fornecedor from "../../../examples/campos-de-escolha/fornecedor.example.tsx?raw";
import formaDeEntrega from "../../../examples/campos-de-escolha/forma-de-entrega.example.tsx?raw";
import formaDeEntregaFormulario from "../../../examples/campos-de-escolha/forma-de-entrega-formulario.example.tsx?raw";
import notaPorEmail from "../../../examples/campos-de-escolha/nota-por-email.example.tsx?raw";
import notaPorEmailFormulario from "../../../examples/campos-de-escolha/nota-por-email-formulario.example.tsx?raw";
import pedidos from "../../../examples/campos-de-escolha/pedidos.ts?raw";
import produtosDoKit from "../../../examples/campos-de-escolha/produtos-do-kit.example.tsx?raw";
import somenteLeitura from "../../../examples/campos-de-escolha/somente-leitura.example.tsx?raw";
import statusDoPedido from "../../../examples/campos-de-escolha/status-do-pedido.example.tsx?raw";
import statusDoPedidoFormulario from "../../../examples/campos-de-escolha/status-do-pedido-formulario.example.tsx?raw";
import transportadora from "../../../examples/campos-de-escolha/transportadora.example.tsx?raw";
import type { CSSProperties } from "react";

const hint = "O cliente recebe um aviso a cada troca.";

// A faixa e o valor da miniatura do SliderField: a posição do polegar sai daqui.
const sliderThumb = { min: 0, max: 30, value: 12 };

// O Uso desenha o status do pedido; o código traz as props fixas e as dos controles.
function OrderStatus(props: {
  variant?: FieldVariant;
  density?: KitDensity;
  required?: boolean;
  readonly?: boolean;
  disabled?: boolean;
  loading?: boolean;
}) {
  return (
    <SelectField
      {...props}
      className="w-72 max-w-full"
      label="Status do pedido"
      options={orderStatuses}
      defaultValue="picking"
      hint={hint}
    />
  );
}

export default defineComponentDoc({
  name: "SelectField",
  title: "Campos de escolha",
  slug: "campos-de-escolha",
  category: "formulario",
  summary:
    "Escolher entre opções: lista, busca, botões de opção, caixa de marcar, chave e faixa. Cada campo serve solto, com `value` e `onChange`, ou no `FormBuilder`, pelo `type`.",
  thumbnail: (
    <SelectField
      className="w-72"
      label="Status do pedido"
      options={orderStatuses}
      defaultValue="picking"
      hint={hint}
    />
  ),
  thumbnailScale: 0.75,
  usage: {
    component: OrderStatus,
    codeProps: {
      label: '"Status do pedido"',
      options: "orderStatuses",
      defaultValue: '"picking"',
      hint: `"${hint}"`,
    },
    controls: [
      { prop: "variant", kind: "segment", options: ["outlined", "filled", "underlined"] },
      {
        prop: "density",
        kind: "segment",
        options: ["compact", "default", "comfortable"],
        initial: "default",
      },
      { prop: "required", kind: "switch" },
      { prop: "readonly", kind: "switch" },
      { prop: "disabled", kind: "switch" },
      { prop: "loading", kind: "switch" },
    ],
  },
  api: [
    "SelectField",
    "AutocompleteField",
    "TreeSelectField",
    "CascadeField",
    "RadioField",
    "CheckboxField",
    "SwitchField",
    "SliderField",
    "ColorField",
  ],
  members: [
    {
      name: "AutocompleteField",
      text: "Busca entre muitas opções enquanto digita, sem caixa nem acento. Digite “bom”.",
      example: exampleRef("campos-de-escolha-cliente", {
        "convencional.tsx": cliente,
        "schema.tsx": clienteFormulario,
        "clientes.ts": clientes,
      }),
      thumbnail: (
        <AutocompleteField
          className="w-72"
          label="Cliente"
          options={customers}
          defaultValue="c-104"
        />
      ),
      thumbnailScale: 0.75,
    },
    {
      name: "TreeSelectField",
      text: "Escolha numa hierarquia: o gatilho abre a `TreeView` num painel, com os ancestrais do escolhido já abertos. O valor é o `id` do nó; sem escolha, `undefined`.",
      example: exampleRef("campos-de-escolha-departamento", {
        "convencional.tsx": departamento,
        "schema.tsx": departamentoFormulario,
        "departamentos.ts": departamentos,
      }),
      thumbnail: (
        <TreeSelectField
          className="w-72"
          label="Departamento"
          items={departmentTree}
          defaultValue="separacao"
        />
      ),
      thumbnailScale: 0.75,
    },
    {
      name: "CascadeField",
      text: "Um caminho numa hierarquia, com uma coluna por nível: seção, categoria e tipo de produto. O gatilho mostra o caminho inteiro e o valor é a lista dos `value`, da raiz à opção escolhida.",
      example: exampleRef("campos-de-escolha-categoria", {
        "convencional.tsx": categoria,
        "schema.tsx": categoriaFormulario,
        "categorias.ts": categorias,
      }),
      thumbnail: (
        <CascadeField
          className="w-72"
          label="Categoria do produto"
          options={catalog}
          defaultValue={["mercearia", "massas"]}
        />
      ),
      thumbnailScale: 0.75,
    },
    {
      name: "RadioField",
      text: "Poucas opções, todas à vista, cada uma com uma linha de apoio. Uma parada de Tab; as setas trocam a marcada.",
      example: exampleRef("campos-de-escolha-forma-de-entrega", {
        "convencional.tsx": formaDeEntrega,
        "schema.tsx": formaDeEntregaFormulario,
        "pedidos.ts": pedidos,
      }),
      thumbnail: (
        <RadioField
          className="w-72"
          label="Forma de entrega"
          options={deliveryOptions}
          defaultValue="standard"
        />
      ),
      thumbnailScale: 0.6,
    },
    {
      name: "CheckboxField",
      text: "Um sim ou não que vale no envio, com a explicação ao lado. Com `options`, vira um grupo de caixas e o valor, a lista das marcadas.",
      example: exampleRef("campos-de-escolha-nota-por-email", {
        "convencional.tsx": notaPorEmail,
        "schema.tsx": notaPorEmailFormulario,
      }),
      thumbnail: (
        <CheckboxField
          className="w-72"
          label="Enviar a nota fiscal por e-mail"
          hint="Vai para compras@bompreco.com.br."
          defaultValue
        />
      ),
      thumbnailScale: 0.75,
    },
    {
      name: "SwitchField",
      text: "Liga e desliga uma preferência que vale na hora: aqui, cada troca já salva.",
      example: exampleRef("campos-de-escolha-aviso-ao-cliente", {
        "convencional.tsx": avisoAoCliente,
        "schema.tsx": avisoAoClienteFormulario,
      }),
      thumbnail: (
        <SwitchField
          className="w-72"
          label="Avisar o cliente a cada mudança de status"
          hint="Por e-mail e WhatsApp."
          defaultValue
        />
      ),
      thumbnailScale: 0.75,
    },
    {
      name: "SliderField",
      text: "Um número numa faixa, arrastando ou pelas setas, com marcas e o valor no balão. Com `range`, dois polegares e o valor `[de, até]`.",
      example: exampleRef("campos-de-escolha-desconto-maximo", {
        "convencional.tsx": descontoMaximo,
        "schema.tsx": descontoMaximoFormulario,
      }),
      // O Base UI posiciona a faixa e o polegar por um script antes de
      // hidratar; a miniatura é HTML estático, sem script. Aqui a posição sai
      // do valor (`--thumb-at`) e as classes mostram os dois nela. Frágil de
      // propósito: `--position` e o `visibility` inline são internos do Base
      // UI; se ele mudar, só a miniatura sai do lugar. O trilho ganha a cor da
      // borda, que o fundo do quadro (o mesmo `bg-muted` dele) esconderia.
      thumbnail: (
        <div
          style={
            {
              "--thumb-at": `${(100 * (sliderThumb.value - sliderThumb.min)) / (sliderThumb.max - sliderThumb.min)}%`,
            } as CSSProperties
          }
          className="[&_[data-slot=slider-range]]:visible! [&_[data-slot=slider-range]]:w-(--thumb-at)! [&_[data-slot=slider-thumb]]:visible! [&_[data-slot=slider-thumb]]:[--position:var(--thumb-at)]! [&_[data-slot=slider-track]]:bg-border!"
        >
          <SliderField
            className="w-72"
            label="Desconto máximo no pedido"
            min={sliderThumb.min}
            max={sliderThumb.max}
            defaultValue={sliderThumb.value}
            marks={[
              { value: sliderThumb.min, label: "0%" },
              { value: sliderThumb.max, label: "30%" },
            ]}
          />
        </div>
      ),
      thumbnailScale: 0.75,
    },
    {
      name: "ColorField",
      text: 'Uma cor: digitada em hex, `rgb()` ou `hsl()`, ou escolhida no painel que a amostra abre, com a área de saturação e brilho, o trilho de matiz e a paleta. O valor é o texto da cor (`"#1D4ED8"`); sem cor, `undefined`.',
      example: exampleRef("campos-de-escolha-cor-da-marca", {
        "convencional.tsx": corDaMarca,
        "schema.tsx": corDaMarcaFormulario,
      }),
      thumbnail: (
        <ColorField
          className="w-72"
          label="Cor da marca"
          defaultValue="#1D4ED8"
          swatches={["#1D4ED8", "#F59E0B"]}
        />
      ),
      thumbnailScale: 0.75,
    },
  ],
  guide: {
    props: [
      {
        title: "Solto ou no formulário",
        text: 'O mesmo campo nos dois modos: solto, com `defaultValue` e `onChange` (que recebe o valor, nunca o evento); no `FormBuilder`, uma entrada `type: "select"`, com a validação do schema zod. Troque o status.',
        example: exampleRef("campos-de-escolha-status-do-pedido", {
          "convencional.tsx": statusDoPedido,
          "schema.tsx": statusDoPedidoFormulario,
          "pedidos.ts": pedidos,
        }),
      },
      {
        title: "Várias escolhas e grupos",
        text: "Com `multiple`, o valor é a lista dos `value` e a lista segue aberta a cada escolha; o gatilho mostra dois rótulos e “+N”. A opção com `group` vai para o grupo dela: texto, ou `{ label, textValue }` para um cabeçalho com ícone (o `textValue` junta as opções e nomeia o grupo). Com `disabled`, a opção aparece sem poder ser escolhida.",
        example: exampleRef("campos-de-escolha-produtos-do-kit", {
          "produtos-do-kit.tsx": produtosDoKit,
          "pedidos.ts": pedidos,
        }),
      },
      {
        title: "Árvore: várias escolhas",
        text: "No `TreeSelectField`, `multiple` põe uma caixa em cada nó: marcar o pai marca os filhos, e o pai com só parte marcada fica em traço. O gatilho mostra o pai no lugar dos filhos quando todos estão marcados. O valor é a lista dos ids, na ordem da árvore: as folhas marcadas e os pais com todas as folhas marcadas; com `leafOnly`, só as folhas (os módulos não são permissão). `defaultExpanded` diz o que abre junto com o painel.",
        example: exampleRef("campos-de-escolha-acessos-por-modulo", {
          "acessos-por-modulo.tsx": acessosPorModulo,
          "departamentos.ts": departamentos,
        }),
      },
      {
        title: "Árvore: busca e só folhas",
        text: "`searchable` põe a busca no topo do painel: filtra sem caixa nem acento, abre os ancestrais do que casou e destaca o termo. Sem `multiple`, `leafOnly` faz a linha do pai só abrir e fechar: só os nós de ponta são escolha. Digite “fatura”.",
        example: exampleRef("campos-de-escolha-departamento-com-busca", {
          "departamento-com-busca.tsx": departamentoComBusca,
          "departamentos.ts": departamentos,
        }),
      },
      {
        title: "Cascata: nível intermediário e carga sob demanda",
        text: "No `CascadeField`, só a folha grava e fecha. Com `changeOnSelect`, escolher a opção que tem filhos já grava o caminho até ela, e o painel segue aberto para descer mais. `loadChildren` busca o nível seguinte quando a pessoa entra na opção com `hasChildren`: a opção mostra o indicador e, se a busca falhar, o erro; entrar de novo tenta outra vez. `separator` troca o que separa os rótulos no gatilho. No celular, o painel mostra uma coluna por vez, com “Voltar”.",
        example: exampleRef("campos-de-escolha-regiao-de-entrega", {
          "regiao-de-entrega.tsx": regiaoDeEntrega,
          "categorias.ts": categorias,
        }),
      },
      {
        title: "Slider: escala e régua em pé",
        text: '`scale="log"` troca a régua linear pela logarítmica: distâncias iguais multiplicam o valor pela mesma razão, o que dá precisão no começo de uma faixa larga (preço, raio, tamanho de arquivo); pede `min` maior que zero. O valor do formulário segue o número real, arredondado ao `step`, e as `marks` são dadas em valor. Para outra curva, passe as duas funções (`toValue` e `toPosition`, com a posição de 0 a 1). `orientation="vertical"` põe a régua em pé, com as marcas ao lado; o comprimento vem de `--slider-length` (padrão 12rem), trocado pelo `className`.',
        example: exampleRef("campos-de-escolha-preco-e-volume", {
          "preco-e-volume.tsx": precoEVolume,
        }),
      },
      {
        title: "Marcar todas",
        text: "No `CheckboxField` em grupo, `selectAll` põe a caixa mestre antes das opções: marca ou desmarca as que se escolhem, fica mista com parte marcada e mostra a contagem. `true` usa o texto do kit; um texto ou nó é o rótulo. O `onChange` recebe a lista com o tipo das `options`.",
        example: exampleRef("campos-de-escolha-permissoes", { "permissoes.tsx": permissoes }),
      },
      {
        title: "Opção desenhada",
        text: "`renderItem(option, { selected, active, disabled })` desenha cada opção da lista: aqui, um `ListItem` com o ícone do canal e a descrição; `selected` marca a escolhida. O papel de opção, o teclado e a escolha continuam do campo. Vale no `AutocompleteField`, no `SelectField`, no `RadioField` e no `CheckboxField` (nos dois últimos, o texto ao lado do controle).",
        example: exampleRef("campos-de-escolha-canais-de-venda", {
          "canais-de-venda.tsx": canaisDeVenda,
        }),
      },
      {
        title: "Objeto da API e motivo da opção",
        text: "Com `optionLabel` e `optionValue`, o objeto da API vai em `option.item`, e o `renderItem` chega aos dados dele. A opção com `disabled` em texto mostra o motivo, legível, sob o rótulo. O `label` da opção aceita nó (ícone, selo): dê o `textValue`, que vira o nome acessível e o texto do gatilho e da busca.",
        example: exampleRef("campos-de-escolha-fornecedor", {
          "fornecedor.tsx": fornecedor,
        }),
      },
      {
        title: "Carregando as opções",
        text: "Com `loading`, um traço anda pela borda enquanto as opções chegam da API; o campo segue focável. Use “Restaurar o exemplo” para carregar de novo.",
        example: exampleRef("campos-de-escolha-transportadora", {
          "transportadora.tsx": transportadora,
        }),
      },
      {
        title: "Somente leitura",
        text: "Com `readonly`, o valor fica visível e focável, sem edição: a moldura fica tracejada, a lista não abre e a chave não vira.",
        example: exampleRef("campos-de-escolha-somente-leitura", {
          "somente-leitura.tsx": somenteLeitura,
          "clientes.ts": clientes,
          "pedidos.ts": pedidos,
        }),
      },
      {
        title: "Desabilitado, com o motivo",
        text: "Com `disabled`, o campo esmaece e sai do Tab. Diga o motivo na `hint`: ela segue legível e é a descrição acessível do controle.",
        example: exampleRef("campos-de-escolha-desabilitado", {
          "desabilitado.tsx": desabilitado,
          "clientes.ts": clientes,
          "pedidos.ts": pedidos,
        }),
      },
      {
        title: "Cor: só a paleta",
        text: '`swatches` é a paleta sugerida do painel: cada cor é o texto dela ou `{ value, label }`, com o nome que o leitor de tela diz. Com `swatchesOnly`, o painel traz só a paleta, o valor é sempre uma das cores dela, como foi escrita, e o texto de fora é recusado. A cor pode ser um tom do kit pelo nome (`"primary"`, `"success"`): o valor continua sendo o nome do tom e acompanha o tema.',
        example: exampleRef("campos-de-escolha-tom-do-selo", { "tom-do-selo.tsx": tomDoSelo }),
      },
      {
        title: "Cor: transparência e notação",
        text: "`alpha` acrescenta o trilho de opacidade, e o valor leva a transparência quando ela é menor que 100%. `format` escolhe a notação do valor: `hex` (o padrão), `rgb` ou `hsl`; a digitação aceita as três e converte ao sair. Onde o navegador oferece, o conta-gotas pega uma cor de qualquer ponto da tela (`eyeDropper={false}` o tira).",
        example: exampleRef("campos-de-escolha-cor-com-transparencia", {
          "cor-com-transparencia.tsx": corComTransparencia,
        }),
      },
      {
        title: "Erro",
        text: "`error` mostra a mensagem com ícone sob o campo e marca o controle como inválido. No `FormBuilder`, o erro sai do schema sozinho.",
        example: exampleRef("campos-de-escolha-erro", {
          "erro.tsx": erro,
          "clientes.ts": clientes,
          "pedidos.ts": pedidos,
        }),
      },
    ],
    examples: [
      {
        title: "Tela de aparência",
        text: "A cor escolhida vai direto às peças, que aceitam uma cor livre em `color`: a prévia muda enquanto a pessoa arrasta. O `colorContrast` (de `helpers`, com o `parseColor` e o `formatColor`) mede o contraste com o branco e avisa quando a cor é clara demais. Escolha o amarelo claro.",
        example: exampleRef("campos-de-escolha-aparencia", { "aparencia.tsx": aparencia }),
      },
    ],
  },
  a11y: {
    keys: [
      {
        keys: ["↑", "↓"],
        action: "Na lista aberta, anda entre as opções; no grupo de opção, troca a marcada.",
      },
      { keys: ["Enter"], action: "Escolhe a opção em destaque e fecha a lista." },
      { keys: ["Espaço"], action: "Marca a caixa ou vira a chave." },
      { keys: ["Esc"], action: "Fecha a lista sem trocar o valor." },
      {
        keys: ["Tab"],
        action:
          "No `AutocompleteField` com `popupHeader` ou `popupFooter`, vai do campo às ações do painel aberto; Shift+Tab na primeira volta ao campo.",
      },
      { keys: ["←", "→"], action: "Na faixa, move o polegar um passo." },
      {
        keys: ["←", "→", "↑", "↓"],
        action:
          "No painel de cor, movem a saturação e o brilho na área, e o matiz ou a opacidade nos trilhos; com Shift, dez vezes mais. Na paleta, andam entre as cores.",
      },
      { keys: ["Alt", "↓"], action: "No campo de cor, abre o painel." },
      {
        keys: ["↓"],
        action: "No campo de árvore, abre o painel, com o foco no nó escolhido.",
      },
      {
        keys: ["→", "←"],
        action: "Na árvore do painel, abrem e fecham o nó (ou descem ao filho e sobem ao pai).",
      },
      {
        keys: ["→", "←"],
        action:
          "No painel da cascata, a seta da direita entra no nível da opção e a da esquerda volta (trocadas em RTL); digitar salta para a opção que começa com o texto.",
      },
    ],
    notes: [
      "Cada campo liga o rótulo, a ajuda e o erro ao controle; o erro entra na descrição acessível.",
      "O grupo de opção é uma parada de Tab só; as setas andam dentro dele.",
      "Com `required`, o controle leva `aria-required` e o rótulo, a marca; quem valida é o schema.",
      "No campo de cor, a área e os trilhos são `slider` com o valor lido em texto (“Saturação 75%, brilho 85%”); os marcadores têm fio e anel que aparecem sobre qualquer cor, e a cor escolhida na paleta leva o ✓.",
      "O campo de árvore é um `combobox` que abre um diálogo com o nome do campo; dentro dele, a árvore é um `tree` de verdade: uma parada de Tab, `aria-selected` no nó escolhido ou, com `multiple`, `aria-checked` (com `mixed` no pai parcial).",
      "O campo de cascata também é um `combobox` que abre um diálogo com o nome do campo; as colunas são uma árvore só (`tree`): cada coluna é o `group` da opção de onde saiu, o caminho escolhido leva `aria-selected` e a opção com nível aberto, `aria-expanded`.",
    ],
  },
  related: ["FormBuilder", "TextField", "DateField", "FileField"],
  whenToUse:
    "- Até 5 opções que cabem à vista: **RadioField**.\n- Mais que isso: **SelectField**; acima de 15, ou com busca no servidor, **AutocompleteField**.\n- Opções em níveis (departamento, categoria, permissão por módulo): **TreeSelectField**; quando o valor é o caminho inteiro, um nível por vez (seção, categoria e tipo; estado, cidade e bairro): **CascadeField**.\n- Preferência que vale na hora: **SwitchField**; aceite que vale no envio: **CheckboxField**.\n- Um número numa faixa conhecida: **SliderField**; um número exato, o **NumberField**.\n- Uma cor, livre ou de uma paleta: **ColorField**.",
});
