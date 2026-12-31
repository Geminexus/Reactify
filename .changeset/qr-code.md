---
"@geminexus/reactify": minor
---

Peça nova `QrCode`: o código QR de um texto ou endereço, em SVG. `<QrCode value="https://…" />` sai preto sobre branco nos dois temas, com a zona de silêncio. `size` (pixels ou `"full"`), `level` (`L`, `M`, `Q`, `H`), `margin`, `color`, `background`, `label` e `icon` (a marca no centro, que sobe o nível para `Q`). O valor vazio ou longo demais mostra um aviso no lugar do código. O codificador é do kit, sem dependência nova; os helpers `qrCodeMatrix` e `qrCodeSvg` geram o mesmo código para baixar ou desenhar em outro lugar.
