import { Button, Section } from "@geminexus/reactify";

export default function FinalCall() {
  return (
    // #region chamada
    <Section
      id="comecar"
      tone="inverse"
      align="center"
      title="Comece a vender hoje"
      description="Crie a conta em dois minutos e cadastre os primeiros produtos sem pagar nada."
      actions={
        <>
          <Button href="/criar-conta" variant="flat" color="primary" size="lg">
            Criar conta grátis
          </Button>
          <Button href="/contato" variant="outlined" size="lg">
            Falar com vendas
          </Button>
        </>
      }
    />
    // #endregion
  );
}
