import { FormBuilder, toast, type FormBuilderProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import { taskFields, taskSchema } from "../../../examples/form-dialog/tarefa";
import acoes from "../../../examples/form-builder/acoes.example.tsx?raw";
import campoCondicional from "../../../examples/form-builder/campo-condicional.example.tsx?raw";
import campoProprio from "../../../examples/form-builder/campo-proprio.example.tsx?raw";
import cadastroDeCliente from "../../../examples/form-builder/cadastro-de-cliente.example.tsx?raw";
import cliente from "../../../examples/form-builder/cliente.ts?raw";
import comprovanteDeEntrega from "../../../examples/form-builder/comprovante-de-entrega.example.tsx?raw";
import edicaoDeProduto from "../../../examples/form-builder/edicao-de-produto.example.tsx?raw";
import erroDoServidor from "../../../examples/form-builder/erro-do-servidor.example.tsx?raw";
import itensDoPedido from "../../../examples/form-builder/itens-do-pedido.example.tsx?raw";
import obrigatorioPorCondicao from "../../../examples/form-builder/obrigatorio-por-condicao.example.tsx?raw";
import produtos from "../../../examples/form-builder/produtos.ts?raw";
import secoesEmCartao from "../../../examples/form-builder/secoes-em-cartao.example.tsx?raw";
import validacao from "../../../examples/form-builder/validacao.example.tsx?raw";

// A tarefa do Uso e da miniatura, a mesma do FormDialog.
const task = {
  title: "Conferir o estoque de café",
  assignee: "Renata Souza",
  dueDate: new Date(2026, 11, 15),
};

// O Uso desenha a tarefa já preenchida; o código traz as props fixas e as dos controles.
function NewTask(
  props: Pick<
    FormBuilderProps<typeof taskSchema>,
    "validateOn" | "readonly" | "disabled" | "saveBar"
  >,
) {
  return (
    <FormBuilder
      {...props}
      className="w-full max-w-sm"
      schema={taskSchema}
      fields={taskFields}
      defaultValues={task}
      submitLabel="Criar tarefa"
      onSubmit={() => {
        toast.success("Tarefa criada");
      }}
    />
  );
}

export default defineComponentDoc({
  name: "FormBuilder",
  slug: "form-builder",
  category: "formulario",
  summary:
    "O formulário inteiro por configuração: seções, colunas, validação pelo schema zod, envio e erro do servidor.",
  thumbnail: (
    <FormBuilder
      className="w-80"
      schema={taskSchema}
      fields={taskFields.slice(0, 3)}
      defaultValues={task}
      submitLabel="Criar tarefa"
      onSubmit={() => {}}
    />
  ),
  thumbnailScale: 0.5,
  usage: {
    component: NewTask,
    codeProps: {
      schema: "taskSchema",
      fields: "taskFields",
      defaultValues: "task",
      submitLabel: '"Criar tarefa"',
      onSubmit: "createTask",
    },
    controls: [
      { prop: "validateOn", kind: "segment", options: ["submit", "blur", "change"] },
      { prop: "readonly", kind: "switch" },
      { prop: "disabled", kind: "switch" },
      { prop: "saveBar", kind: "switch" },
    ],
  },
  api: ["FormBuilder"],
  guide: {
    props: [
      {
        title: "Seções e colunas",
        text: "Cada seção tem título, descrição e uma grade de 12 colunas. `colSpan` aceita um valor por breakpoint: `{ base: 12, md: 6 }` ocupa a linha toda abaixo de 768px (`md`) e meia linha a partir dele. O exemplo abre na largura Tablet (820px); no Celular, cada campo desce para a própria linha.",
        example: exampleRef(
          "form-builder-cadastro-de-cliente",
          { "cadastro-de-cliente.tsx": cadastroDeCliente, "cliente.ts": cliente },
          { layout: "app", width: "tablet", height: "content" },
        ),
      },
      {
        title: "Seções em cartão",
        text: "`classNames.section` vale para cada seção: aqui, cada uma num cartão. A parte `error` customiza o aviso do topo, e `actions` a linha do enviar. `slotProps.card` troca as props do `Card` de cada seção (`variant`, `density`) e `slotProps.saveErrorAlert` e `loadErrorAlert`, as dos avisos de erro; as props nativas do `<form>` (`data-*`, `ref`) chegam à raiz.",
        example: exampleRef("form-builder-secoes-em-cartao", {
          "secoes-em-cartao.tsx": secoesEmCartao,
        }),
      },
      {
        title: "Validação",
        text: 'O schema zod valida e dá as mensagens; o que ele não diz sai das mensagens do kit. Com `validateOn="blur"`, o campo mostra o erro ao perder o foco; o envio com erro leva o foco ao primeiro campo marcado. Passe pelos campos com Tab.',
        example: exampleRef("form-builder-validacao", { "validacao.tsx": validacao }),
      },
      {
        title: "Campo condicional",
        text: "`show` é uma função pura dos valores: com `false`, o campo some e sai da validação e do envio. Por isso ele é `.optional()` no schema, e um `refine` o exige quando aparece: salve com a chave desligada e depois ligada, sem o e-mail.",
        example: exampleRef("form-builder-campo-condicional", {
          "campo-condicional.tsx": campoCondicional,
        }),
      },
      {
        title: "Obrigatório por condição",
        text: "`required` na config do campo é uma função pura dos valores, como o `show`: quando devolve `true` (ou a mensagem do erro, em texto), o campo ganha o `aria-required` (e a marca no rótulo, com `Field.requiredMark` nos padrões do app), e o envio reprova o vazio, sem `refine` no schema. O campo fica `.optional()` no schema; o obrigatório fixo continua vindo dele. Não vale em campo de seção repetível. Troque para Empresa e envie sem o CNPJ.",
        example: exampleRef("form-builder-obrigatorio-por-condicao", {
          "obrigatorio-por-condicao.tsx": obrigatorioPorCondicao,
        }),
      },
      {
        title: "Campo próprio",
        text: "`component` troca o controle do `type` por um seu, e o valor segue pelo formulário (validação, alterado, `show`). Ele recebe `CustomFieldProps`: ponha o `id` no controle focável e o `describedBy` na descrição; o rótulo, a ajuda e o erro ficam com o `FormBuilder`. Envie sem escolher o horário.",
        example: exampleRef("form-builder-campo-proprio", { "campo-proprio.tsx": campoProprio }),
      },
      {
        title: "Ações ao lado do enviar",
        text: "`actions` põe botões antes do enviar. Em função, recebe `{ submitting }`: aqui, o Salvar rascunho fica desabilitado, com o motivo, enquanto a fatura é emitida.",
        example: exampleRef("form-builder-acoes", { "acoes.tsx": acoes }),
      },
      {
        title: "Seção repetível",
        text: 'Uma entrada `type: "repeat"` repete um grupo de campos em itens, com adicionar e remover entre `min` e `max`. Uma entrada `type: "content"` desenha o total a partir dos valores atuais.',
        example: exampleRef("form-builder-itens-do-pedido", {
          "itens-do-pedido.tsx": itensDoPedido,
          "produtos.ts": produtos,
        }),
      },
      {
        title: "Arquivos com envio",
        text: "O campo `file` com `upload` sobe cada arquivo assim que ele entra, com a barra de progresso. Enquanto um envio corre ou falhou, o formulário não envia e diz o motivo.",
        example: exampleRef("form-builder-comprovante-de-entrega", {
          "comprovante-de-entrega.tsx": comprovanteDeEntrega,
        }),
      },
    ],
    events: [
      {
        title: "onSubmit com erro do servidor",
        text: "Lance `FormSubmitError` com o erro de cada campo: ele aparece no campo, e o `formError` vai ao aviso do topo. Clique em Cadastrar cliente: o servidor recusa o CNPJ. Troque-o por outro válido (`45.723.174/0001-10`) e envie de novo.",
        example: exampleRef(
          "form-builder-erro-do-servidor",
          { "erro-do-servidor.tsx": erroDoServidor, "cliente.ts": cliente },
          "wide",
        ),
      },
    ],
    examples: [
      {
        title: "Edição de produto com SaveBar",
        text: "Com `saveBar`, a barra aparece quando algo muda, presa ao pé da área que rola: Salvar envia pelo fluxo normal e Descartar volta ao que estava salvo. Mude o preço.",
        example: exampleRef(
          "form-builder-edicao-de-produto",
          { "edicao-de-produto.tsx": edicaoDeProduto },
          { layout: "app", height: "content" },
        ),
      },
    ],
  },
  a11y: {
    keys: [
      { keys: ["Tab"], action: "Percorre os campos na ordem da grade, linha a linha." },
      { keys: ["Enter"], action: "Num campo de texto, envia o formulário." },
    ],
    notes: [
      "O envio com erro leva o foco ao primeiro campo com erro; a mensagem é a descrição acessível dele.",
      'O campo obrigatório pelo schema leva `aria-required`; o aviso de erro do topo é anunciado (`role="alert"`).',
      "A `saveBar` é uma região com nome (“Alterações não salvas”).",
    ],
  },
  agent: {
    extras: [
      {
        name: "FormSubmitError",
        text: "O erro do envio: lançado no `onSubmit`, mostra a falha do servidor no campo de mesmo `name` ou no topo do formulário.",
        usage:
          'throw new FormSubmitError({ fieldErrors: { sku: "SKU já cadastrado" }, formError: "Revise o produto." });',
      },
    ],
  },
  related: ["FormSections", "FormDialog", "SaveBar"],
  whenToUse:
    "Use quando o formulário cabe numa config e o schema zod é a fonte da validação.\n\n- Para pôr campos do kit num `useForm` que o app já tem, use o **FormSections**.\n- Para o formulário num diálogo, com etapas, use o **FormDialog**.",
});
