# KitConfig

A configuração do kit do app, escrita uma vez. Estende a config visual
(`brand`, `brandAccent`, `radius`, `font`, `scale`, `density`) com as chaves
do provider.

```tsx
import type { KitConfig } from "@geminexus/reactify";
```

## Definição

```ts
interface KitConfig extends KitVisualConfig {
  locale?: string;
  dateLocale?: DayPickerLocale;
  currency?: string;
  messages?: Partial<KitMessages> | KitMessagesByLocale;
  icons?: Partial<KitIcons>;
  defaults?: KitDefaults;
  display?: KitProviderProps["display"];
  toaster?: ToasterProps | false;
  preferences?: KitPreferencesConfig;
}
```

Tipos do kit citados: [KitDefaults](https://geminexus.github.io/Reactify/api/tipos/KitDefaults.md), [KitIcons](https://geminexus.github.io/Reactify/api/tipos/KitIcons.md), [KitMessages](https://geminexus.github.io/Reactify/api/tipos/KitMessages.md), [KitMessagesByLocale](https://geminexus.github.io/Reactify/api/tipos/KitMessagesByLocale.md), [KitPreferencesConfig](https://geminexus.github.io/Reactify/api/tipos/KitPreferencesConfig.md), [KitProviderProps](https://geminexus.github.io/Reactify/api/tipos/KitProviderProps.md), [KitVisualConfig](https://geminexus.github.io/Reactify/api/tipos/KitVisualConfig.md), [ToasterProps](https://geminexus.github.io/Reactify/api/tipos/ToasterProps.md).

## Usado em

- [KitProvider](https://geminexus.github.io/Reactify/api/KitProvider.md): `kit`, `onConfigChange`

## Citado pelos tipos

[KitProviderProps](https://geminexus.github.io/Reactify/api/tipos/KitProviderProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/KitConfig.json](https://geminexus.github.io/Reactify/api/types/KitConfig.json).
