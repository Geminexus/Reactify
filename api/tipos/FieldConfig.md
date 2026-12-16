# FieldConfig

```tsx
import type { FieldConfig } from "@geminexus/reactify";
```

## Definição

```ts
type FieldConfig<V extends FieldValues = FieldValues> =
  | (FieldBase<V, never, InputSlotProps> &
      FieldBoxStyle &
      ClearableConfig &
      CounterConfig &
      AffixConfig &
      MaskConfig & {
        type: "text";
        /**
         * O `type` do input, que decide o teclado do celular e a validação do
         * navegador. Padrão `"text"`. Com `mask`, o teclado numérico ou de
         * telefone já vem do preset.
         */
        inputType?: "text" | "email" | "tel" | "url" | "search";
        /**
         * O `autocomplete` nativo do input (`"email"`, `"postal-code"`, `"off"`…).
         * O `slotProps.input.autoComplete` vence este.
         */
        autoComplete?: string;
      })
  | (FieldBase<V, never, InputSlotProps> &
      FieldBoxStyle &
      ClearableConfig &
      CounterConfig & {
        type: "textarea";
        /** Altura mínima, em linhas. Sem `rows`, a área começa com 96px. */
        rows?: number;
        /** Altura máxima, em linhas; o texto rola depois dela. Sem ela, a área cresce sem limite. */
        maxRows?: number;
      })
  | (FieldBase<V, never, InputSlotProps> &
      FieldBoxStyle &
      ClearableConfig &
      AffixConfig &
      RangeConfig & {
        type: "number";
        /**
         * Botões de passo: `split` (padrão) põe − e + nas pontas; `hidden`
         * esconde os dois (peso, preço, código), e as setas do teclado
         * seguem valendo.
         */
        controls?: "split" | "hidden";
        /** Casas decimais fixas na exibição, no `locale` do `KitProvider`. */
        precision?: number;
      })
  | (FieldBase<V, never, InputSlotProps> &
      FieldBoxStyle &
      ClearableConfig & {
        type: "currency";
        /**
         * Código ISO 4217 da moeda; padrão: a `currency` do `KitProvider`
         * (`"BRL"` sem ela). O valor aparece no formato
         * do `locale` do `KitProvider` ("R$ 1.234,50" em pt-BR) e vai ao
         * formulário como número puro (`1234.5`); vazio vai como `undefined`.
         */
        currency?: string;
      })
  | (FieldBase<V, OtpFieldPart> &
      Pick<FieldBoxStyle, "variant" | "density" | "rounded"> & {
        type: "otp";
        /**
         * Quantos dígitos o código tem, uma casa para cada. O valor é a string
         * inteira ("123456"); colar o código preenche todas as casas.
         */
        length: number;
        /**
         * O que as casas aceitam: `numeric` (padrão) só dígitos; `alphanumeric`
         * dígitos e letras, que viram maiúsculas.
         */
        pattern?: "numeric" | "alphanumeric";
        /** Esconde os caracteres (casas `type="password"`). Padrão `false`. */
        masked?: boolean;
        /** Verificando o código: traço na borda de cada casa e `aria-busy` no grupo. */
        loading?: boolean;
        /**
         * Chamado com o código inteiro quando ele fica completo. Uma vez por
         * código: apagar uma casa e digitar de novo chama outra vez.
         */
        onComplete?: (code: string) => void;
        /**
         * Envia o formulário que contém o campo (`requestSubmit`) quando o
         * código fica completo. Sem efeito fora de um `form`.
         */
        submitOnComplete?: boolean;
      })
  | (FieldBase<V, SelectFieldPart, SelectFieldSlotProps> &
      FieldBoxStyle &
      ClearableConfig &
      OptionsConfig &
      RenderItemConfig &
      DefaultOpenConfig & {
        type: "select";
        /**
         * Várias escolhas: o valor vira a lista dos `value`, na ordem em que
         * foram escolhidos, e a lista segue aberta a cada escolha. O gatilho
         * mostra os primeiros rótulos (`maxLabels`) e "+N" para o resto
         * ("Caneca, Luminária +2"). Padrão `false` (um `value` só).
         */
        multiple?: boolean;
        /**
         * Com `multiple`, quantos rótulos o gatilho mostra antes do "+N"
         * (inteiro, 1 ou mais). O padrão do app vem da chave `SelectField` do
         * `KitDefaults`. Padrão 2.
         */
        maxLabels?: number;
      })
  | (FieldBase<V, AutocompleteFieldPart, AutocompleteFieldSlotProps> &
      FieldBoxStyle &
      ClearableConfig &
      DefaultOpenConfig &
      PopupContentConfig &
      AutocompleteSource & {
        type: "autocomplete";
        /**
         * Várias escolhas: o valor vira a lista dos `value`, na ordem em que
         * foram escolhidos, e cada escolha aparece como um Chip com fechar.
         * Padrão `false` (um `value` só).
         */
        multiple?: boolean;
        /**
         * Com `multiple`, quantas escolhas aparecem como Chip; as demais viram
         * um botão "+N" que abre a lista. Sem ele, todas aparecem.
         */
        maxChips?: number;
        /**
         * Desenha a opção da lista (ícone, checkbox, componente próprio). O
         * padrão é um `ListItem` com o rótulo, a descrição e um ✓ na escolhida.
         * O papel de opção e a escolha pelo teclado continuam do campo.
         */
        renderItem?: FieldOptionRender;
        /**
         * Aceita valor novo (tags): com um texto que não é rótulo de nenhuma
         * opção (sem caixa nem acento), a lista mostra por último o item
         * "Criar “texto”", que se escolhe por seta, clique ou Enter (Enter sem
         * destaque também cria). A opção criada guarda o próprio texto como
         * `value` e fica na lista, marcada, nas aberturas seguintes e nas
         * buscas de `loadOptions`.
         */
        allowCreate?: boolean;
      })
  | (FieldBase<V, SearchFieldPart, SearchFieldSlotProps> &
      FieldBoxStyle &
      ClearableConfig &
      DefaultOpenConfig &
      PopupContentConfig & {
        /**
         * Busca de texto livre com sugestões: o texto digitado é o valor (vazio,
         * `undefined`), e Enter sem sugestão destacada envia o formulário. As
         * sugestões são atalhos: com `href`, levam à página; sem, `onSelect`;
         * sem `onSelect`, preenchem o campo com o texto delas.
         */
        type: "search";
        /** Sugestões, já filtradas pelo app (ver `filter`). Texto puro serve como sugestão. */
        items?: readonly (SearchItem | string)[];
        /**
         * O texto para buscar sugestões, depois da pausa na digitação. Texto
         * vazio (e o Limpar) sai na hora; Enter cancela o pendente.
         */
        onQueryChange?: (query: string) => void;
        /** Pausa, em ms, antes do `onQueryChange`. Padrão: `KitDefaults.SearchField.debounce` (250). */
        debounce?: number;
        /** Chamado ao escolher uma sugestão sem `href`. */
        onSelect?: (item: SearchItem | string) => void;
        /**
         * `false` (padrão): as sugestões como vieram. `true`: o kit filtra pelo
         * texto, sem caixa nem acento. Função: o critério próprio.
         */
        filter?: boolean | ((item: SearchItem | string, query: string) => boolean);
        /**
         * Desenha o conteúdo de cada sugestão. O padrão é o do kit: a mídia, o
         * rótulo com o termo destacado e a descrição. O papel de opção e o
         * teclado continuam do campo.
         */
        renderItem?: (item: SearchItem | string, state: SearchItemState) => ReactNode;
        /** Atributos e eventos de cada sugestão (`data-*`, `onPointerEnter`). */
        itemProps?: (item: SearchItem | string) => SearchItemNativeProps;
        /**
         * Tirar da lista uma sugestão com `removable`: o X no fim da linha ou a
         * tecla Delete na destacada, com o cursor no fim do texto. O painel
         * segue aberto e o foco, no campo; o app tira o item de `items`.
         */
        onItemRemove?: (item: SearchItem | string) => void;
        /**
         * O texto do painel sem sugestões (nada achado, a busca delas que
         * falhou), no lugar do convite ao Enter. Com ele, o painel abre também
         * sem `onSubmit`. O "Buscando…" do `loading` vence.
         */
        emptyText?: ReactNode;
        /**
         * O fundo com o painel aberto. `"content"` escurece e desfoca só o
         * conteúdo do `AppShell` em volta (o `main`); as barras e as gavetas
         * ficam nítidas, e o toque no fundo só fecha o painel. Vale com o campo
         * fora do conteúdo (na `AppBar`); sem casca, não desenha nada. Padrão:
         * `"none"`.
         */
        backdrop?: "content" | "none";
      })
  | (FieldBase<V, CheckboxFieldPart> &
      Partial<OptionsConfig> &
      RenderItemConfig & {
        type: "checkbox";
        /**
         * Em grupo (com `options`), as opções em linha a partir de `md`; no
         * celular seguem em coluna. Sem efeito sem `options`.
         */
        inline?: boolean;
        /**
         * Em grupo (com `options`), a caixa mestre antes das opções: marca ou
         * desmarca todas as que se escolhem, fica mista (`aria-checked="mixed"`)
         * com parte marcada e mostra a contagem das que se escolhem ("3/5"; as
         * desabilitadas não entram). `true` usa o texto do
         * kit (`messages.selectAllOptions`); um nó é o rótulo. Sem efeito sem
         * `options`.
         *
         * @example selectAll: "Todas as permissões"
         */
        selectAll?: ReactNode;
      })
  | (FieldBase<V, SwitchFieldPart> & { type: "switch" })
  | (FieldBase<V, RadioFieldPart> &
      OptionsConfig &
      RenderItemConfig & {
        type: "radio";
        /** As opções em linha a partir de `md`; no celular seguem em coluna. */
        inline?: boolean;
      } &
      // A forma (`list` ou `cards`) e, só nos cartões, o lado do botão. Sai em
      // `data-layout` na raiz.
      RadioFieldLayoutConfig)
  | (FieldBase<V, SliderFieldPart> &
      RangeConfig & {
        type: "slider";
        /**
         * Marcas sob a régua, com rótulo opcional. Em telas estreitas, com mais
         * de 3 rótulos, só o primeiro e o último aparecem.
         */
        marks?: readonly { value: number; label?: ReactNode }[];
        /** Prende o valor às `marks` (teclado e ponteiro). Sem marcas, não faz nada. */
        snap?: boolean;
        /**
         * Dois polegares: o valor é um par `[de, até]`, com "Mínimo" e "Máximo"
         * como nomes acessíveis. O schema do formulário valida o par (`de ≤ até`).
         */
        range?: boolean;
        /**
         * Balão com o valor sobre o polegar. `drag` (padrão) mostra ao arrastar,
         * passar o mouse e focar pelo teclado; `always` fica sempre à vista.
         */
        showValue?: "always" | "drag";
        /** Texto do balão do valor (`30%`, `R$ 30`). Padrão: `formatCount`, do `locale`. */
        formatValue?: (value: number) => string;
      })
  | (FieldBase<V, DateFieldPart> &
      FieldBoxStyle &
      ClearableConfig &
      DefaultOpenConfig & {
        /** Data sem hora: um `Date` (ou `DateRangeValue` com `range`); ver `DateRangeValue`. */
        type: "date";
        /**
         * Primeiro dia aceito. Antes dele, o dia fica desabilitado no
         * calendário, a navegação para e a data digitada mostra erro.
         */
        min?: Date;
        /** Último dia aceito, com as mesmas regras do `min`. */
        max?: Date;
        /**
         * Dias que não se escolhem (fim de semana, dia sem expediente):
         * desabilitados no calendário e com erro se digitados.
         */
        isDateDisabled?: (date: Date) => boolean;
        /**
         * Intervalo: o valor vira `{ from: Date; to: Date }`. O primeiro clique
         * no calendário marca uma ponta e o segundo fecha o intervalo (e o
         * calendário). O campo mostra "dd/mm/aaaa – dd/mm/aaaa" e não aceita
         * digitação: o intervalo se escolhe no calendário. Não atravessa dia de
         * `isDateDisabled`: o segundo clique depois de um bloqueio recomeça dali.
         */
        range?: boolean;
        /**
         * Feriados: o dia ganha uma marca e o nome aparece em tooltip e no nome
         * acessível do dia. Não bloqueia (para isso, `isDateDisabled`).
         */
        holidays?: readonly DateHoliday[];
        /**
         * Como o valor viaja: `"date"` (padrão) é um `Date` (ou `DateRangeValue`
         * com `range`); `"iso"` é o texto `"yyyy-MM-dd"` (ou `{ from, to }` em
         * texto com `range`), o que a API e o `z.iso.date()` esperam. O texto
         * lido e gravado vale para o dia local, sem passar por UTC. Texto
         * digitado que não vira data vai ao valor como o próprio texto, e o
         * `z.iso.date()` do schema o recusa.
         */
        valueFormat?: "date" | "iso";
      })
  | (FieldBase<V, never, InputSlotProps> &
      FieldBoxStyle & {
        type: "secret";
        /**
         * Botão de mostrar e ocultar dentro da moldura: troca o texto entre
         * oculto e à vista. Só muda a exibição; o valor é o mesmo.
         */
        revealable?: boolean;
        /**
         * O `autocomplete` do input. Padrão `"new-password"` (cadastro e troca
         * de senha); use `"current-password"` num login, para o gerenciador de
         * senhas preencher. O `slotProps.input.autoComplete` vence este.
         */
        autoComplete?: "new-password" | "current-password" | "off";
      })
  | (FieldBase<V, FileFieldPart> & {
      /**
       * Arquivos: área de soltar que também abre o seletor (clique, Enter ou
       * espaço). O valor é `FileFieldItem[]` (vazio, `[]`): os `File` escolhidos
       * e, na edição, os `ExistingFile` que já estão no servidor; o kit não sobe
       * nada sozinho. Arquivo fora de `accept`, acima de `maxSize` ou além de
       * `maxFiles` fica na lista com o próprio erro e fora do valor; os demais
       * entram.
       */
      type: "file";
      /**
       * A forma do campo: `"dropzone"` (padrão) é a área de soltar; `"input"` é
       * uma moldura de campo com os nomes dos arquivos e o botão "Escolher
       * arquivo", para formulário denso. A lista com remover, progresso e erro
       * segue sob a moldura nos dois.
       */
      layout?: "dropzone" | "input";
      /** Vários arquivos. Sem ele, cada escolha substitui a anterior. */
      multiple?: boolean;
      /** Tipos aceitos, como no `<input type="file">`: `"image/*,.pdf"`. */
      accept?: string;
      /** Tamanho máximo de cada arquivo, em bytes. */
      maxSize?: number;
      /** Quantos arquivos o valor aceita, no total. */
      maxFiles?: number;
      /**
       * Sobe cada arquivo aceito assim que ele entra, com o progresso de 0 a 1
       * em `onProgress`. O arquivo mostra a barra de progresso e, se a promessa
       * rejeitar, o erro e "Tentar de novo". O arquivo segue no valor; enquanto
       * algum envio estiver em andamento ou tiver falhado, o formulário não
       * envia (o campo mostra o motivo), para nunca seguir um arquivo que não
       * subiu. O estado do envio é do formulário: sobrevive ao campo desmontar
       * (etapa do `FormDialog`, `show`).
       */
      upload?: FileUpload;
      /**
       * Carregando: um traço percorre a borda da área de soltar e ela fica
       * `aria-busy`. Segue usável.
       */
      loading?: boolean;
    });
```

Tipos do kit citados: [AffixConfig](https://geminexus.github.io/Reactify/api/tipos/AffixConfig.md), [AutocompleteFieldPart](https://geminexus.github.io/Reactify/api/tipos/AutocompleteFieldPart.md), [AutocompleteFieldSlotProps](https://geminexus.github.io/Reactify/api/tipos/AutocompleteFieldSlotProps.md), [AutocompleteSource](https://geminexus.github.io/Reactify/api/tipos/AutocompleteSource.md), [CheckboxFieldPart](https://geminexus.github.io/Reactify/api/tipos/CheckboxFieldPart.md), [ClearableConfig](https://geminexus.github.io/Reactify/api/tipos/ClearableConfig.md), [CounterConfig](https://geminexus.github.io/Reactify/api/tipos/CounterConfig.md), [DateFieldPart](https://geminexus.github.io/Reactify/api/tipos/DateFieldPart.md), [DateHoliday](https://geminexus.github.io/Reactify/api/tipos/DateHoliday.md), [DefaultOpenConfig](https://geminexus.github.io/Reactify/api/tipos/DefaultOpenConfig.md), [FieldBase](https://geminexus.github.io/Reactify/api/tipos/FieldBase.md), [FieldBoxStyle](https://geminexus.github.io/Reactify/api/tipos/FieldBoxStyle.md), [FieldOptionRender](https://geminexus.github.io/Reactify/api/tipos/FieldOptionRender.md), [FileFieldPart](https://geminexus.github.io/Reactify/api/tipos/FileFieldPart.md), [FileUpload](https://geminexus.github.io/Reactify/api/tipos/FileUpload.md), [InputSlotProps](https://geminexus.github.io/Reactify/api/tipos/InputSlotProps.md), [MaskConfig](https://geminexus.github.io/Reactify/api/tipos/MaskConfig.md), [OptionsConfig](https://geminexus.github.io/Reactify/api/tipos/OptionsConfig.md), [OtpFieldPart](https://geminexus.github.io/Reactify/api/tipos/OtpFieldPart.md), [PopupContentConfig](https://geminexus.github.io/Reactify/api/tipos/PopupContentConfig.md), [RadioFieldLayoutConfig](https://geminexus.github.io/Reactify/api/tipos/RadioFieldLayoutConfig.md), [RadioFieldPart](https://geminexus.github.io/Reactify/api/tipos/RadioFieldPart.md), [RangeConfig](https://geminexus.github.io/Reactify/api/tipos/RangeConfig.md), [RenderItemConfig](https://geminexus.github.io/Reactify/api/tipos/RenderItemConfig.md), [SearchFieldPart](https://geminexus.github.io/Reactify/api/tipos/SearchFieldPart.md), [SearchFieldSlotProps](https://geminexus.github.io/Reactify/api/tipos/SearchFieldSlotProps.md), [SearchItem](https://geminexus.github.io/Reactify/api/tipos/SearchItem.md), [SearchItemNativeProps](https://geminexus.github.io/Reactify/api/tipos/SearchItemNativeProps.md), [SearchItemState](https://geminexus.github.io/Reactify/api/tipos/SearchItemState.md), [SelectFieldPart](https://geminexus.github.io/Reactify/api/tipos/SelectFieldPart.md), [SelectFieldSlotProps](https://geminexus.github.io/Reactify/api/tipos/SelectFieldSlotProps.md), [SliderFieldPart](https://geminexus.github.io/Reactify/api/tipos/SliderFieldPart.md), [SwitchFieldPart](https://geminexus.github.io/Reactify/api/tipos/SwitchFieldPart.md).

## Citado pelos tipos

[FilterFieldConfig](https://geminexus.github.io/Reactify/api/tipos/FilterFieldConfig.md), [FormEntry](https://geminexus.github.io/Reactify/api/tipos/FormEntry.md), [RepeatOf](https://geminexus.github.io/Reactify/api/tipos/RepeatOf.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/FieldConfig.json](https://geminexus.github.io/Reactify/api/types/FieldConfig.json).
