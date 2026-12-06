import { zodResolver } from "@hookform/resolvers/zod";
import {
  FormSections,
  createKitErrorMap,
  useKit,
  type FormSection,
  type FormSectionsProps,
} from "@geminexus/reactify";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import cliente from "../../../examples/form-sections/cliente.ts?raw";
import editarCliente from "../../../examples/form-sections/editar-cliente.example.tsx?raw";
import formDoApp from "../../../examples/form-sections/form-do-app.example.tsx?raw";

// A entrega do Uso e da miniatura: o `useForm` é do app.
const deliverySchema = z.object({
  receiver: z.string().min(2, "Informe quem recebe."),
  zipCode: z.string().min(8, "Informe o CEP."),
  window: z.string().min(1, "Escolha a janela."),
});

type Delivery = z.infer<typeof deliverySchema>;

const deliverySections: FormSection<Delivery>[] = [
  {
    title: "Entrega",
    fields: [
      { name: "receiver", type: "text", label: "Quem recebe" },
      { name: "zipCode", type: "text", label: "CEP", mask: "cep", colSpan: 6 },
      {
        name: "window",
        type: "select",
        label: "Janela",
        options: ["Manhã", "Tarde"],
        colSpan: 6,
      },
    ],
  },
];

const delivery: Delivery = { receiver: "Marina Lopes", zipCode: "50030230", window: "Manhã" };

function DeliverySections(props: Pick<FormSectionsProps<Delivery>, "readonly" | "disabled">) {
  const { messages, locale } = useKit();
  const errorMap = useMemo(() => createKitErrorMap(messages, locale), [messages, locale]);
  const form = useForm<Delivery>({
    resolver: zodResolver(deliverySchema, { error: errorMap }),
    defaultValues: delivery,
  });
  return (
    <FormSections {...props} className="w-full max-w-sm" form={form} sections={deliverySections} />
  );
}

export default defineComponentDoc({
  name: "FormSections",
  slug: "form-sections",
  category: "formulario",
  summary:
    "As seções e a grade do FormBuilder dentro do formulário do app: o `useForm`, o envio e o botão continuam dele.",
  thumbnail: <DeliverySections />,
  thumbnailScale: 0.55,
  usage: {
    component: DeliverySections,
    codeProps: { form: "form", sections: "deliverySections" },
    controls: [
      { prop: "readonly", kind: "switch" },
      { prop: "disabled", kind: "switch" },
    ],
  },
  api: ["FormSections"],
  guide: {
    props: [
      {
        title: "No formulário do app",
        text: "O app cria o `useForm` com o resolver dele e passa em `form`; o kit desenha os campos, que escrevem nesse formulário. O `<form>`, o `handleSubmit` e o botão de enviar ficam no app. Envie vazio para ver os erros do schema.",
        example: exampleRef(
          "form-sections-form-do-app",
          { "form-do-app.tsx": formDoApp, "cliente.ts": cliente },
          "wide",
        ),
      },
      {
        title: "Somente leitura até editar",
        text: "`readonly` mostra os valores sem edição, ainda focáveis e selecionáveis. Aqui o app liga a edição pelo botão e volta a ler ao salvar ou cancelar.",
        example: exampleRef(
          "form-sections-editar-cliente",
          { "editar-cliente.tsx": editarCliente, "cliente.ts": cliente },
          "wide",
        ),
      },
    ],
    examples: [],
  },
  a11y: {
    keys: [{ keys: ["Tab"], action: "Percorre os campos na ordem da grade, linha a linha." }],
    notes: [
      "O envio com erro do app (`handleSubmit`) leva o foco ao primeiro campo com erro; a mensagem é a descrição acessível dele.",
      "Sem schema próprio, o kit não marca o obrigatório: diga-o no rótulo ou na ajuda do campo.",
    ],
  },
  related: ["FormBuilder", "FormDialog"],
  whenToUse:
    "Use quando o app já tem o `useForm` (ou precisa controlá-lo por inteiro) e quer os campos e a grade do kit.\n\n- Para o formulário inteiro por config, com envio, erro do servidor e `saveBar`, use o **FormBuilder**.\n- O `FormSections` não normaliza o vazio de texto, não tem `validateOn` nem erro geral no topo: isso é do formulário do app.",
});
