# Obras de box entregues (página de Box para banheiro)

Seção `#obras` de `/box-para-banheiro/`, logo depois da galeria curva de inspirações:
"Veja box que já instalamos." com fotos e vídeos reais enviados pelo cliente (05 e 06/12/2026).

## Arquivos

| O quê | Onde |
| --- | --- |
| Lista de obras (título, texto, fotos, vídeos) | `src/data/box-obras.ts` |
| Cartões e janela da obra | `src/components/BoxObrasGallery.astro` |
| Comportamento (vídeos, setas, deslizar) | `src/scripts/box-obras.ts` |
| Fotos e capas dos vídeos | `src/assets/tecnoglass/box-obras/` |
| Vídeos (.mp4) | `public/media/box/` |

## Como funciona

- **Obra em destaque** (`destaque: true`, hoje o banheiro com vista para o verde): no topo, com o
  vídeo numa coluna e o título e o texto nas outras duas. No celular vira um cartão inteiro.
- **Demais obras**: cartões 4:5 com o título por cima da foto, 3 por linha no computador (a
  coluna do meio fica um pouco mais baixa), 2 no tablet e uma faixa que desliza para o lado no
  celular. O selo mostra "4 fotos", "Vídeo" ou "Vídeo + 2 fotos".
- **Vídeos nos cartões**: tocam sem som, em repetição, só enquanto aparecem na tela. Não tocam com
  "reduzir movimento" ligado, com economia de dados ligada ou com a janela da obra aberta.
  `start` pula o começo do vídeo (quadro preto ou chão), também a cada volta.
- **Só o clique abre a obra** (sem nada ao passar o mouse): foto ou vídeo grande, setas, miniaturas
  das fotos da obra, teclas ← →, deslizar o dedo no celular e o botão "Quero um box assim"
  (WhatsApp com o nome da obra na mensagem). As setas passam de uma obra para a próxima.
- Os vídeos tocam sempre **sem som** (os originais do WhatsApp podem ter conversa ao fundo).
  Na janela há um botão de pausar/tocar.
- Sem JavaScript, cada cartão é um link para a foto ou o vídeo.

## Conversões e GA4

- Botão do WhatsApp da janela: `data-servico="box-obra"`.
- Abrir uma obra dispara o evento `obra_box_abrir` com `{ obra: slug }`.

## Como acrescentar uma obra

1. Foto: salve em `src/assets/tecnoglass/box-obras/` (jpg) e importe no topo de `box-obras.ts`.
2. Vídeo: salve o .mp4 em `public/media/box/` e um quadro do vídeo como capa em `box-obras/`.
   Vídeos do WhatsApp já vêm em H.264 e prontos para começar a tocar rápido.
3. Acrescente um item na lista: `slug`, `title`, `text` e `media` (a primeira mídia é a capa).
4. Com o destaque à parte, o ideal é um múltiplo de 3 obras (hoje são 6), para não sobrar um
   cartão sozinho na última linha do computador.

## Tratamento das fotos de 06/12/2026

- Fotos 7 e 8 (espelho redondo e box com parede amadeirada) perderam 75 px embaixo: tinham o
  carimbo "REDMI 13C 21/11/2026 18:49" da câmera.
- A foto do espelho redondo entrou como segunda foto da obra "Parede amadeirada" (mesmo
  apartamento). Se a página tiver de mostrar só box, basta apagar essa linha em `box-obras.ts`.
- Capas dos vídeos: quadro de 0 s (bronze), 0,6 s (perfis pretos, o começo é preto) e 2,4 s
  (banheiro com vista, o começo mostra o chão).
