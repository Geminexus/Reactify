import{t as e}from"./markdown-BsPU2Qzj.js";import{bn as t}from"./base-ui-D1DvZW_E.js";var n=t(),r=`## Loja online · versão 4.2

Esta versão muda o **checkout** e o cálculo de frete. Leia antes de atualizar o tema da loja.

### Novidades

- Pagamento por Pix com QR Code na própria página do pedido.
- Cupom de desconto aplicado também ao frete, quando a regra permitir.
- Etiqueta de envio gerada em lote, até 200 pedidos por vez.

### Prazos de entrega

| Região | Prazo | Frete grátis acima de |
| --- | ---: | ---: |
| Sudeste | 2 dias úteis | R$ 199,00 |
| Sul | 3 dias úteis | R$ 249,00 |
| Nordeste | 5 dias úteis | R$ 299,00 |

### Checklist da atualização

- [x] Fazer backup do tema atual
- [x] Conferir as regras de cupom ativas
- [ ] Testar o checkout com um pedido de teste
- [ ] Avisar o time de atendimento

### Configuração

O frete grátis passa a ser configurado no arquivo \`loja.config.json\`:

\`\`\`json
{
  "freteGratis": {
    "acimaDe": 199,
    "regioes": ["Sudeste", "Sul"]
  }
}
\`\`\`

> O prazo antigo de ~~5 dias~~ no Sul passou a **3 dias úteis** a partir de dezembro.

---

Dúvidas? Abra um chamado na [central de ajuda](https://ajuda.example.com).`;function i(){return(0,n.jsx)(e,{className:`w-full max-w-2xl`,children:r})}export{i as default};