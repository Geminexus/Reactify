import { QrCode, qrCodeParts, type QrCodeProps } from "@geminexus/reactify";
import { StoreIcon } from "lucide-react";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import baixar from "../../../examples/qr-code/baixar.example.tsx?raw";
import fatura from "../../../examples/qr-code/fatura.example.tsx?raw";
import marca from "../../../examples/qr-code/marca.example.tsx?raw";
import margem from "../../../examples/qr-code/margem.example.tsx?raw";
import niveis from "../../../examples/qr-code/niveis.example.tsx?raw";
import pedido from "../../../examples/qr-code/pedido.example.tsx?raw";
import semCodigo from "../../../examples/qr-code/sem-codigo.example.tsx?raw";

// O código do quadro de Uso: o valor é fixo, os controles mudam o resto.
function CodigoDoPedido(props: Omit<QrCodeProps, "value">) {
  return <QrCode {...props} value="https://loja.example.com/pedidos/1042" />;
}

export default defineComponentDoc({
  name: "QrCode",
  slug: "qr-code",
  category: "dados",
  summary:
    "O código QR de um texto ou endereço, em SVG nítido em qualquer tamanho: preto sobre branco nos dois temas, com a zona de silêncio que o leitor pede.",
  thumbnail: <QrCode value="https://loja.example.com/pedidos/1042" size={120} />,
  usage: {
    component: CodigoDoPedido,
    codeProps: { value: '"https://loja.example.com/pedidos/1042"' },
    controls: [
      { prop: "level", kind: "segment", options: ["L", "M", "Q", "H"], initial: "M" },
      {
        prop: "icon",
        kind: "switch",
        on: { value: <StoreIcon aria-hidden />, code: "{<StoreIcon aria-hidden />}" },
      },
    ],
  },
  api: ["QrCode"],
  anatomy: {
    parts: qrCodeParts,
    labels: {
      root: "Raiz (o quadro claro)",
      code: "Desenho do código",
      icon: "Marca no centro",
      message: "Aviso de quando não há código",
    },
    render: (classNames) => (
      <QrCode
        value="https://loja.example.com/pedidos/1042"
        size={176}
        classNames={classNames}
        icon={<StoreIcon aria-hidden />}
      />
    ),
  },
  guide: {
    props: [
      {
        title: "O valor e o tamanho",
        text: '`value` é o que o código guarda: um endereço, um id, um texto (em UTF-8, então acento lê certo). `size` é o lado em pixels, já com a margem (padrão <ApiDefault of="QrCode.size" />); `"full"` ocupa a largura do contêiner e fica quadrado. O código não se lê com os olhos: ponha ao lado o mesmo destino como link.',
        example: exampleRef("qr-code-pedido", { "pedido.tsx": pedido }),
      },
      {
        title: "Correção de erro",
        text: '`level` é <ApiValues of="QrCode.level" /> (padrão <ApiDefault of="QrCode.level" />): quanto do código pode sumir e ele ainda ler. Suba para o código impresso, que suja e amassa. Mais correção dá um código mais denso para o mesmo valor, então dê mais tamanho junto.',
        example: exampleRef("qr-code-niveis", { "niveis.tsx": niveis }),
      },
      {
        title: "Marca no centro e cores",
        text: "`icon` põe uma marca no meio. Ela cobre módulos, que a correção de erro recupera: com `icon`, o nível sobe sozinho para `Q` quando o pedido é menor. `color` e `background` trocam as cores; o leitor precisa de módulo escuro sobre fundo claro, e o kit avisa em dev quando as cores vêm invertidas ou com menos de 4:1 de contraste.",
        example: exampleRef("qr-code-marca", { "marca.tsx": marca }),
      },
      {
        title: "Zona de silêncio",
        text: '`margin` é a faixa clara em volta do código, em módulos (padrão <ApiDefault of="QrCode.margin" />, o que a norma pede). Com menos, garanta você a área clara em volta (um cartão branco, por exemplo), ou o leitor não acha os cantos.',
        example: exampleRef("qr-code-margem", { "margem.tsx": margem }),
      },
      {
        title: "Quando não há código",
        text: "O valor vazio e o valor que não cabe (mais de 2.331 bytes no nível `M`, 1.273 no `H`) não viram um quadro em branco: sai o aviso no lugar, e o console diz o motivo e o limite em dev.",
        example: exampleRef("qr-code-sem-codigo", { "sem-codigo.tsx": semCodigo }),
      },
    ],
    examples: [
      {
        title: "Pagamento de uma fatura",
        text: 'Um valor longo dá um código denso. `size="full"` deixa o código do tamanho do cartão, e o `CopyButton` entrega o mesmo valor a quem não tem câmera.',
        example: exampleRef("qr-code-fatura", { "fatura.tsx": fatura }),
      },
      {
        title: "Baixar para imprimir",
        text: "O helper `qrCodeSvg` gera o mesmo código como texto SVG, no tamanho pedido: serve para baixar, anexar ou imprimir. Para desenhar em canvas ou PDF, `qrCodeMatrix` entrega a grade de módulos.",
        example: exampleRef("qr-code-baixar", { "baixar.tsx": baixar }),
      },
    ],
  },
  a11y: {
    notes: [
      'A raiz é uma imagem (`role="img"`) com nome: o `label`, ou o “Código QR” do idioma. Diga no `label` para que serve o código (“Código QR do rastreio do pedido 1042”).',
      "Quem não enxerga ou não tem câmera não lê o código: ofereça o mesmo destino como link ou como texto para copiar.",
      "Sem código, o nome da imagem é o aviso (“Sem conteúdo para o código”), o mesmo que aparece na tela.",
      "O código é preto sobre branco também no tema escuro: código invertido falha em muitos leitores.",
    ],
  },
  related: ["CopyButton", "Link", "Image"],
  whenToUse:
    "Use para levar a pessoa da tela ou do papel a um destino no celular: rastreio de um pedido, pagamento de uma fatura, cardápio de uma mesa, entrada num evento.\n\n- Quanto mais curto o valor, menos denso o código e mais fácil a leitura: prefira um endereço curto ou um id.\n- Para o código que vai ao papel, suba o `level` e baixe a imagem com o `qrCodeSvg`.\n- O código não substitui o link: quem está no próprio celular não tem como apontar a câmera para a tela.",
});
