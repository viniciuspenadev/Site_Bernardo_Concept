import type { ImageMetadata } from 'astro';
import dourado1 from '../assets/tecnoglass/box-obras/box-dourado-1.jpg';
import dourado2 from '../assets/tecnoglass/box-obras/box-dourado-2.jpg';
import dourado3 from '../assets/tecnoglass/box-obras/box-dourado-3.jpg';
import dourado4 from '../assets/tecnoglass/box-obras/box-dourado-4.jpg';
import bronzeCapa from '../assets/tecnoglass/box-obras/box-bronze-video-capa.jpg';
import bronze1 from '../assets/tecnoglass/box-obras/box-bronze-1.jpg';
import bronze2 from '../assets/tecnoglass/box-obras/box-bronze-2.jpg';
import claro from '../assets/tecnoglass/box-obras/box-claro.jpg';
import pretoLadrilho from '../assets/tecnoglass/box-obras/box-preto-ladrilho.jpg';
import pretoCapa from '../assets/tecnoglass/box-obras/box-preto-video-capa.jpg';
import amadeirado from '../assets/tecnoglass/box-obras/box-amadeirado.jpg';
import espelho from '../assets/tecnoglass/box-obras/espelho-redondo.jpg';
import vistaCapa from '../assets/tecnoglass/box-obras/box-vista-video-capa.jpg';

// Obras de box entregues (fotos e vídeos enviados pelo cliente em 05 e 06/12/2026).
// COMO ACRESCENTAR UMA OBRA:
//  1. Foto: salve em src/assets/tecnoglass/box-obras/ e importe aqui em cima.
//  2. Vídeo: salve o .mp4 em public/media/box/ e uma foto de capa (um quadro do vídeo) em box-obras/.
//  3. Acrescente um item na lista abaixo. A primeira mídia é a capa do cartão.
// A obra com destaque: true aparece grande, no topo (vídeo de um lado, texto do outro).
// As outras seguem a ordem da lista (no computador, 3 por linha: o ideal é um múltiplo de 3).

export type BoxObraMedia =
  | { type: 'image'; image: ImageMetadata; alt: string }
  /** start: segundos a pular no começo do vídeo (ex.: quadros pretos). Os vídeos tocam sem som. */
  | { type: 'video'; src: string; poster: ImageMetadata; alt: string; start?: number };

export interface BoxObra {
  /** Identificador enviado ao GA4 quando a obra é aberta. */
  slug: string;
  /** Obra em destaque no topo da galeria (use em uma só). */
  destaque?: boolean;
  title: string;
  text: string;
  media: BoxObraMedia[];
}

export const boxObras: BoxObra[] = [
  {
    slug: 'banheiro-com-vista',
    destaque: true,
    title: 'Banheiro amplo, com vista para o verde',
    text: 'Vidro incolor, perfis pretos e muita luz natural. Veja no vídeo o ambiente completo, da bancada à banheira.',
    media: [
      { type: 'video', src: '/media/box/box-vista.mp4', poster: vistaCapa, alt: 'Vídeo de banheiro amplo com vidro incolor, perfis pretos, banheira e janelas com vista para o jardim', start: 2.4 },
    ],
  },
  {
    slug: 'box-perfis-dourados',
    title: 'Perfis dourados, do box à bancada',
    text: 'Box de correr com perfis dourados que acompanham a cuba e os metais do banheiro.',
    media: [
      { type: 'image', image: dourado1, alt: 'Box de vidro de correr com perfis dourados ao lado de bancada clara com cuba dourada' },
      { type: 'image', image: dourado2, alt: 'Box de vidro com perfis dourados visto da porta do banheiro, com prateleira de vidro ao fundo' },
      { type: 'image', image: dourado3, alt: 'Interior do box de vidro com perfis dourados, nicho com prateleira e chuveiro dourado' },
      { type: 'image', image: dourado4, alt: 'Banheiro com box de vidro de perfis dourados e revestimento claro, visto de outro ângulo' },
    ],
  },
  {
    slug: 'box-tom-bronze',
    title: 'Tom bronze, do piso ao teto',
    text: 'Box de correr com perfis em tom bronze. Veja no vídeo o box já instalado.',
    media: [
      { type: 'video', src: '/media/box/box-bronze.mp4', poster: bronzeCapa, alt: 'Vídeo do box de vidro com perfis em tom bronze já instalado' },
      { type: 'image', image: bronze1, alt: 'Box de vidro de correr com perfis em tom bronze, do piso ao teto, com janela ao fundo' },
      { type: 'image', image: bronze2, alt: 'Box de vidro com perfis em tom bronze com as portas fechadas' },
    ],
  },
  {
    slug: 'box-tons-claros',
    title: 'Tons claros e vidro incolor',
    text: 'Box de correr com perfis em alumínio e vidro incolor, num banheiro de revestimento claro.',
    media: [
      { type: 'image', image: claro, alt: 'Box de vidro de correr com perfis em alumínio em banheiro de porcelanato claro com nicho' },
    ],
  },
  {
    slug: 'box-preto-ladrilho',
    title: 'Perfil preto e piso ladrilhado',
    text: 'Perfis pretos que combinam com os metais do chuveiro e com o piso estampado da área do banho.',
    media: [
      { type: 'image', image: pretoLadrilho, alt: 'Box de vidro com perfil preto, metais pretos e piso de ladrilho estampado' },
    ],
  },
  {
    slug: 'box-perfis-pretos',
    title: 'Perfis pretos e porcelanato claro',
    text: 'Box de correr com perfis pretos de ponta a ponta, num banheiro de porcelanato claro. Veja no vídeo.',
    media: [
      { type: 'video', src: '/media/box/box-preto.mp4', poster: pretoCapa, alt: 'Vídeo do box de vidro de correr com perfis pretos já instalado', start: 0.6 },
    ],
  },
  {
    slug: 'box-amadeirado',
    title: 'Parede amadeirada, box discreto',
    text: 'Box de correr com perfis em alumínio em banheiro de revestimento amadeirado. No mesmo apartamento, o espelho redondo sobre a bancada.',
    media: [
      { type: 'image', image: amadeirado, alt: 'Box de vidro de correr com perfis em alumínio e parede com revestimento amadeirado' },
      { type: 'image', image: espelho, alt: 'Espelho redondo sobre bancada de mármore no mesmo apartamento' },
    ],
  },
];
