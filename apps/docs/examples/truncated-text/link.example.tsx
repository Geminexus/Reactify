import { TruncatedText } from "@geminexus/reactify";

export default function CustomerLink() {
  return (
    <div className="w-60">
      <TruncatedText
        text="Empório Vida Plena Produtos Naturais e Orgânicos"
        render={
          <a
            href="/clientes/emporio-vida-plena"
            className="text-ui underline decoration-brand underline-offset-4"
          />
        }
      />
    </div>
  );
}
