import{a as e}from"./components-CsAIZYM2.js";import{Nn as t}from"./base-ui-DhyQ_J3G.js";import{n}from"./lib-CfRc5yw9.js";import{r}from"./define-C6gg7Qwt.js";import{n as i,t as a}from"./details-DKWCI2QV.js";import{t as o}from"./doc-example-D3e4eLkC.js";var s=t(),c=`import {
  ButtonToggle,
  FormBuilder,
  FormSubmitError,
  rules,
  unmask,
  toast,
  type ValidateOn,
} from "@geminexus/reactify";
import { useState } from "react";
import { z } from "zod";

// #region schema
const customerSchema = z.object({
  name: z.string().min(3),
  cnpj: rules.cnpj(),
  phone: rules.phone({ required: false }),
  cep: rules.cep(),
  email: z.email(),
});
// #endregion

// O CNPJ que o servidor do exemplo já tem cadastrado.
const takenCnpj = "11222333000181";

// #region submit
async function saveCustomer(values: z.infer<typeof customerSchema>) {
  // No app, a resposta 409 da API vira este erro.
  if (unmask(values.cnpj, "cnpj") === takenCnpj) {
    throw new FormSubmitError({
      fieldErrors: { cnpj: "Já existe um cliente com este CNPJ." },
    });
  }
  toast.success(\`\${values.name} cadastrado\`);
}
// #endregion

const modes = [
  { value: "submit", label: "No envio" },
  { value: "blur", label: "Ao sair" },
  { value: "change", label: "Ao digitar" },
];

export default function CustomerSignup() {
  const [validateOn, setValidateOn] = useState<ValidateOn>("submit");
  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <ButtonToggle
        label="Quando validar"
        mandatory
        value={[validateOn]}
        onValueChange={([next]) => next && setValidateOn(next as ValidateOn)}
        items={modes}
      />
      <FormBuilder
        // Remonta ao trocar o modo, para começar sem erros.
        key={validateOn}
        schema={customerSchema}
        validateOn={validateOn}
        defaultValues={{ name: "", cnpj: "11.222.333/0001-81", phone: "", cep: "", email: "" }}
        submitLabel="Cadastrar cliente"
        onSubmit={saveCustomer}
        sections={[
          {
            title: "Novo cliente",
            fields: [
              { type: "text", name: "name", label: "Razão social", colSpan: 12 },
              { type: "text", name: "cnpj", label: "CNPJ", mask: "cnpj", colSpan: 6 },
              { type: "text", name: "phone", label: "Telefone", mask: "phone", colSpan: 6 },
              { type: "text", name: "cep", label: "CEP", mask: "cep", colSpan: 6 },
              { type: "text", name: "email", label: "E-mail", colSpan: 6 },
            ],
          },
        ]}
      />
    </div>
  );
}
`,l=`import { Button, TextField, createKitErrorMap, rules, useKit } from "@geminexus/reactify";
import { useMemo, useState } from "react";

// #region check
// O mesmo mapa de erros do FormBuilder, nas mensagens e no locale do provider.
function useCnpjCheck() {
  const { messages, locale } = useKit();
  const errorMap = useMemo(() => createKitErrorMap(messages, locale), [messages, locale]);
  return (value: string) => {
    const result = rules.cnpj().safeParse(value, { error: errorMap });
    return result.success ? undefined : result.error.issues[0]?.message;
  };
}
// #endregion

/** Conferir o CNPJ de um fornecedor antes de buscar os dados dele. */
export default function SupplierLookup() {
  const check = useCnpjCheck();
  // Começa com um dígito verificador errado, para o quadro já mostrar o erro.
  const [value, setValue] = useState<string | undefined>("11.222.333/0001-82");
  const [error, setError] = useState(() => check("11.222.333/0001-82"));
  const [found, setFound] = useState(false);
  return (
    <form
      className="flex w-full max-w-sm flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        const message = check(value ?? "");
        setError(message);
        setFound(message === undefined);
      }}
    >
      <TextField
        label="CNPJ do fornecedor"
        mask="cnpj"
        value={value}
        onChange={(next) => {
          setValue(next);
          setFound(false);
        }}
        error={error}
      />
      <Button type="submit" className="self-start">
        Buscar fornecedor
      </Button>
      <p role="status" className="m-0 text-body text-muted-foreground">
        {found ? "CNPJ válido: buscando os dados do fornecedor." : ""}
      </p>
    </form>
  );
}
`,u={toc:[{id:`o-schema`,title:`O schema`,level:2},{id:`quando-validar`,title:`Quando validar`,level:2},{id:`cadastro-de-cliente`,title:`Cadastro de cliente`,level:3},{id:`erro-do-servidor`,title:`Erro do servidor`,level:2},{id:`fora-do-formulário`,title:`Fora do formulário`,level:2},{id:`cnpj-do-fornecedor`,title:`CNPJ do fornecedor`,level:3}]};function d(e){let t={a:`a`,code:`code`,h2:`h2`,li:`li`,p:`p`,pre:`pre`,strong:`strong`,ul:`ul`,...n(),...e.components};return(0,s.jsxs)(s.Fragment,{children:[(0,s.jsxs)(t.p,{children:[`O formulário valida por um schema Zod. As mensagens saem do kit, no idioma do `,(0,s.jsx)(t.code,{children:`KitProvider`}),`: o schema diz a regra, não o texto.`]}),`
`,(0,s.jsx)(t.h2,{id:`o-schema`,children:`O schema`}),`
`,(0,s.jsx)(t.pre,{children:(0,s.jsx)(t.code,{className:`language-tsx`,children:`const customerSchema = z.object({
  name: z.string().min(3),
  cnpj: rules.cnpj(),
  phone: rules.phone({ required: false }),
  cep: rules.cep(),
  email: z.email(),
});
`})}),`
`,(0,s.jsxs)(t.p,{children:[(0,s.jsx)(t.code,{children:`rules.cpf()`}),`, `,(0,s.jsx)(t.code,{children:`rules.cnpj()`}),`, `,(0,s.jsx)(t.code,{children:`rules.phone()`}),` e `,(0,s.jsx)(t.code,{children:`rules.cep()`}),` (de `,(0,s.jsx)(t.code,{children:`helpers`}),`) conferem o formato e os dígitos verificadores. Elas aceitam a forma crua (`,(0,s.jsx)(t.code,{children:`"11222333000181"`}),`) e a mascarada completa (`,(0,s.jsx)(t.code,{children:`"11.222.333/0001-81"`}),`); o CNPJ aceita letras nas 12 primeiras posições.`]}),`
`,(0,s.jsxs)(t.ul,{children:[`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:`Obrigatório por padrão:`}),` o vazio mostra só "Preencha este campo.".`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsxs)(t.strong,{children:[(0,s.jsx)(t.code,{children:`required: false`}),`:`]}),` a regra aceita o vazio (`,(0,s.jsx)(t.code,{children:`""`}),` e `,(0,s.jsx)(t.code,{children:`undefined`}),`).`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsxs)(t.strong,{children:[(0,s.jsx)(t.code,{children:`message`}),`:`]}),` a mensagem própria vence a do kit.`]}),`
`]}),`
`,(0,s.jsxs)(t.p,{children:[`O obrigatório que depende de outro campo (o CNPJ só para empresa) não precisa de `,(0,s.jsx)(t.code,{children:`superRefine`}),`: deixe o campo `,(0,s.jsx)(t.code,{children:`.optional()`}),` no schema e ponha `,(0,s.jsx)(t.code,{children:`required: (values) => values.kind === "company"`}),` na config dele. Devolver um texto dá a mensagem do erro; veja em `,(0,s.jsx)(t.a,{href:`/componentes/form-builder`,children:`FormBuilder`}),`.`]}),`
`,(0,s.jsxs)(t.p,{children:[`Para e-mail, use `,(0,s.jsx)(t.code,{children:`z.email()`}),`; o mapa de erros do kit traduz a falha, como as de `,(0,s.jsx)(t.code,{children:`min`}),`, `,(0,s.jsx)(t.code,{children:`max`}),` e tipo. A máscara do campo (`,(0,s.jsx)(t.code,{children:`mask: "cnpj"`}),`) usa o mesmo preset da regra e entrega o valor sem a máscara (com `,(0,s.jsx)(t.code,{children:`preserveMask`}),`, mascarado).`]}),`
`,(0,s.jsx)(t.h2,{id:`quando-validar`,children:`Quando validar`}),`
`,(0,s.jsxs)(t.p,{children:[(0,s.jsx)(t.code,{children:`validateOn`}),` decide o momento (padrão `,(0,s.jsx)(t.code,{children:`"submit"`}),`): `,(0,s.jsx)(t.code,{children:`"submit"`}),` valida no envio e, depois dele, a cada mudança; `,(0,s.jsx)(t.code,{children:`"blur"`}),`, ao sair do campo; `,(0,s.jsx)(t.code,{children:`"change"`}),`, a cada mudança. Campo com erro sempre revalida quando o valor muda. O padrão do app vai no `,(0,s.jsx)(t.code,{children:`KitDefaults`}),` (`,(0,s.jsx)(t.code,{children:`FormBuilder: { validateOn: "blur" }`}),`).`]}),`
`,(0,s.jsx)(o,{title:`Cadastro de cliente`,example:r(`validacao-cadastro`,{"cadastro.tsx":c}),id:`cadastro-de-cliente`}),`
`,(0,s.jsx)(t.p,{children:`No envio com erro, o foco vai ao primeiro campo inválido, e cada campo anuncia o erro como descrição acessível. O CNPJ do exemplo já está cadastrado: preencha o resto e envie para ver o erro do servidor.`}),`
`,(0,s.jsx)(t.h2,{id:`erro-do-servidor`,children:`Erro do servidor`}),`
`,(0,s.jsxs)(t.p,{children:[`O `,(0,s.jsx)(t.code,{children:`onSubmit`}),` lança `,(0,s.jsx)(t.code,{children:`FormSubmitError`}),` para mostrar a falha do envio. `,(0,s.jsx)(t.code,{children:`fieldErrors`}),` vai para o campo de mesmo `,(0,s.jsx)(t.code,{children:`name`}),`; o `,(0,s.jsx)(t.code,{children:`formError`}),`, e o que não tem campo visível, vai para o erro geral, no topo. O kit não conhece o formato de erro da sua API: o app converte o dele neste.`]}),`
`,(0,s.jsx)(t.pre,{children:(0,s.jsx)(t.code,{className:`language-tsx`,children:`async function saveCustomer(values: z.infer<typeof customerSchema>) {
  // No app, a resposta 409 da API vira este erro.
  if (unmask(values.cnpj, "cnpj") === takenCnpj) {
    throw new FormSubmitError({
      fieldErrors: { cnpj: "Já existe um cliente com este CNPJ." },
    });
  }
  toast.success(\`\${values.name} cadastrado\`);
}
`})}),`
`,(0,s.jsxs)(t.p,{children:[`Outro erro lançado no `,(0,s.jsx)(t.code,{children:`onSubmit`}),` vai ao console em dev, e o topo mostra a mensagem do `,(0,s.jsx)(t.code,{children:`onSubmitError`}),` (ou a do kit). Nunca a `,(0,s.jsx)(t.code,{children:`message`}),` crua do erro.`]}),`
`,(0,s.jsx)(t.h2,{id:`fora-do-formulário`,children:`Fora do formulário`}),`
`,(0,s.jsxs)(t.p,{children:[`Para validar sem `,(0,s.jsx)(t.code,{children:`FormBuilder`}),`, crie o mesmo mapa de erros com `,(0,s.jsx)(t.code,{children:`createKitErrorMap(messages, locale)`}),` e passe-o ao `,(0,s.jsx)(t.code,{children:`safeParse`}),`. Em componente, `,(0,s.jsx)(t.code,{children:`messages`}),` e `,(0,s.jsx)(t.code,{children:`locale`}),` vêm do `,(0,s.jsx)(t.code,{children:`useKit()`}),`.`]}),`
`,(0,s.jsx)(t.pre,{children:(0,s.jsx)(t.code,{className:`language-tsx`,children:`// O mesmo mapa de erros do FormBuilder, nas mensagens e no locale do provider.
function useCnpjCheck() {
  const { messages, locale } = useKit();
  const errorMap = useMemo(() => createKitErrorMap(messages, locale), [messages, locale]);
  return (value: string) => {
    const result = rules.cnpj().safeParse(value, { error: errorMap });
    return result.success ? undefined : result.error.issues[0]?.message;
  };
}
`})}),`
`,(0,s.jsx)(o,{title:`CNPJ do fornecedor`,example:r(`validacao-fora-do-formulario`,{"fora-do-formulario.tsx":l}),id:`cnpj-do-fornecedor`}),`
`,(0,s.jsxs)(a,{children:[(0,s.jsx)(i,{children:`Campos sem o FormBuilder`}),(0,s.jsxs)(t.p,{children:[`Os campos convencionais (`,(0,s.jsx)(t.code,{children:`TextField`}),`, `,(0,s.jsx)(t.code,{children:`SelectField`}),`…) recebem `,(0,s.jsx)(t.code,{children:`error`}),` e `,(0,s.jsx)(t.code,{children:`required`}),` por prop: a validação fica com o app, com o mesmo `,(0,s.jsx)(t.code,{children:`createKitErrorMap`}),` ou com o `,(0,s.jsx)(t.code,{children:`react-hook-form`}),` e o `,(0,s.jsx)(t.code,{children:`zodResolver`}),`. O que muda entre os dois jeitos está em `,(0,s.jsx)(t.a,{href:`/comecar/schema-ou-convencional`,children:`Schema ou convencional`}),`.`]})]})]})}var f=e(function(e={}){let{wrapper:t}={...n(),...e.components};return t?(0,s.jsx)(t,{...e,children:(0,s.jsx)(d,{...e})}):d(e)});export{f as default,u as handle};