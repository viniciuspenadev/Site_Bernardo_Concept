import type { ImageMetadata } from 'astro';
import { boxPath } from './box';
import { sacadasPath } from './sacadas';
import box from '../assets/tecnoglass/portfolio/box-madeira-v1.png';
import sacada from '../assets/tecnoglass/sacadas/obras/sacada-gourmet-perfil-preto.jpg';
import fachada from '../assets/tecnoglass/fachada-vidro-esquadrias.jpeg';
import portao from '../assets/tecnoglass/portao-residencial.jpeg';
import peleVidro from '../assets/tecnoglass/hero/pele-vidro-desktop-v1.png';

// Menu "Soluções" do cabeçalho. No computador, passar o mouse em um item troca a foto vertical
// do cartão (estilo do menu do projeto Kato); no celular, a foto aparece em miniatura.
//
// NOVA PÁGINA: importe a foto acima e acrescente um item nesta lista, na posição desejada.
// Páginas próprias ficam no topo; as áreas sem página levam à seção Soluções da home.
export interface MenuItem {
  title: string;
  description: string;
  href: string;
  /** Link no menu do celular, quando a âncora da home é diferente no mobile. */
  mobileHref?: string;
  image: ImageMetadata;
  alt: string;
  /** object-position da miniatura no menu do celular (no computador a foto é recortada pelo centro). */
  position?: string;
}

export const solucoesMenu: MenuItem[] = [
  {
    title: 'Box para banheiro', href: boxPath, image: box, position: '50% 42%',
    description: 'Transparência e acabamento que combinam com o seu banheiro.',
    alt: 'Box de vidro com perfis pretos em banheiro com revestimento amadeirado',
  },
  {
    title: 'Envidraçamento de sacadas', href: sacadasPath, image: sacada, position: '50% 50%',
    description: 'Envidraçamento, manutenção e janelas acústicas.',
    alt: 'Sacada envidraçada com perfis pretos e vista para prédios e árvores',
  },
  {
    title: 'Esquadrias, portas e janelas', href: '/#solucao-esquadrias', mobileHref: '/#solucao-esquadrias-mobile', image: fachada, position: '50% 58%',
    description: 'Janelas integradas, portas de correr e portas de alumínio e ACM.',
    alt: 'Fachada residencial com guarda-corpo de vidro, janelas integradas e portas de correr',
  },
  {
    title: 'Portões de alumínio, ACM e aço', href: '/#solucao-portoes', mobileHref: '/#solucao-portoes-mobile', image: portao, position: '50% 62%',
    description: 'Alumínio e ACM, além de ferro em aço galvanizado.',
    alt: 'Portão residencial preto com estrutura metálica em frente a uma casa',
  },
  {
    title: 'Pele de vidro e coberturas', href: '/#solucao-vidros', mobileHref: '/#solucao-vidros-mobile', image: peleVidro, position: '60% 50%',
    description: 'Guarda-corpos, coberturas, divisão de ambientes e fachadas.',
    alt: 'Edifício comercial com fachada revestida por pele de vidro',
  },
];
