---
"@geminexus/reactify": minor
---

`SliderField` (campo `slider`): `orientation="vertical"` põe a régua em pé, com as marcas ao lado e o comprimento em `--slider-length`; `scale` troca a régua linear pela logarítmica (`"log"`) ou por uma curva dada em duas funções (`SliderScale`), com o valor do formulário no número real e o leitor de tela ouvindo o valor, não a posição. O primitivo `Slider` passou a camada sobre a cópia do shadcn (remontado), com as mesmas exportações, e ganhou `valueText`.
