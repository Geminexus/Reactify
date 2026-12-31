---
"@geminexus/reactify": minor
---

`Lightbox`: zoom da imagem à vista e faixa de miniaturas. O zoom (`zoomable`, ligado por padrão; `maxZoom`, padrão 4) vale por pinça com dois dedos, toque duplo e duplo clique no ponto tocado, roda com Ctrl, teclas `+`, `-` e `0` e três botões na faixa de cima; ampliada, a imagem se desloca pelo arrasto, pela roda e pelas setas, dentro da caixa. `thumbnails` põe a faixa de miniaturas sob a legenda (`thumb` no item; na `Image` com `zoomSrc`, o próprio `src`). A galeria passou a animar a entrada (antes abria direto). O `LightboxGroup` acompanha as imagens que entram e saem com a galeria aberta. Partes novas `toolbar`, `thumbnails` e `thumbnail`, estados `data-zoomed` e `data-panning`, e papéis de ícone `zoomIn`, `zoomOut` e `zoomReset`.
