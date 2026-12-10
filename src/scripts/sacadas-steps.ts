// Etapas "Do primeiro contato à sacada pronta" na página de sacadas (pedido de 10/12/2026).
// Uma linha azul corre pelas etapas conforme a página rola; cada etapa alcançada ganha o check
// verde. A rolagem nunca é presa: quem rola mais rápido só vê a linha andar mais rápido.
//  • Computador (4 colunas, tela com altura suficiente): a seção fica parada na tela (sticky)
//    por ~2 telas de rolagem enquanto a linha corre da 1ª à 4ª etapa; depois a página segue.
//  • Tablet e celular (etapas em coluna): sem parar a página; a linha desce junto com a leitura.
//  • "Reduzir movimento" ligado: todas as etapas já aparecem concluídas.
const section = document.querySelector<HTMLElement>('[data-steps]');
if (section) {
  const pin = section.querySelector<HTMLElement>('[data-steps-pin]')!;
  const content = section.querySelector<HTMLElement>('[data-steps-content]')!;
  const track = section.querySelector<HTMLElement>('[data-steps-track]')!;
  const fill = section.querySelector<HTMLElement>('[data-steps-fill]')!;
  const steps = Array.from(section.querySelectorAll<HTMLElement>('[data-step]'));
  const markers = steps.map(step => step.querySelector<HTMLElement>('[data-step-marker]')!);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Mesmo limite do CSS: a partir de 1051 px as etapas ficam em 4 colunas, com a linha deitada.
  const wide = window.matchMedia('(min-width: 1051px)');
  const HEADER = 72;
  const clamp = (value: number) => Math.min(1, Math.max(0, value));
  let horizontal = wide.matches;
  let length = 0;
  let stops: number[] = [];
  let queued = false;

  // Posição de cada marcador ao longo da linha (a linha começa no centro do 1º marcador).
  const measure = () => {
    const box = track.getBoundingClientRect();
    length = horizontal ? box.width : box.height;
    stops = markers.map(marker => {
      const r = marker.getBoundingClientRect();
      return horizontal ? r.left + r.width / 2 - box.left : r.top + r.height / 2 - box.top;
    });
  };

  // Quanto da linha (em px) já foi percorrido.
  const travelled = () => {
    if (reduced.matches) return length;
    if (section.dataset.stepsMode === 'pin') {
      const distance = section.offsetHeight - pin.offsetHeight;
      const progress = clamp(-section.getBoundingClientRect().top / Math.max(1, distance));
      // Um respiro no começo e no fim: a linha só começa depois que a seção encosta no topo, e
      // as 4 etapas concluídas ficam um instante na tela antes de a página seguir.
      return clamp((progress - .05) / .8) * length;
    }
    const box = track.getBoundingClientRect();
    // Em coluna, a ponta da linha acompanha um ponto a 60% da altura da tela.
    if (!horizontal) return clamp((window.innerHeight * .6 - box.top) / Math.max(1, length)) * length;
    // Linha deitada sem parar a página (tela baixa): corre enquanto as etapas sobem da base ao meio da tela.
    return clamp((window.innerHeight * .9 - box.top) / (window.innerHeight * .45)) * length;
  };

  const update = () => {
    queued = false;
    if (!length) return;
    const done = travelled();
    fill.style.transform = horizontal ? `scaleX(${done / length})` : `scaleY(${done / length})`;
    steps.forEach((step, index) => {
      const end = index < steps.length - 1 ? stops[index + 1] : length;
      const complete = done >= end - .5;
      step.classList.toggle('is-done', complete);
      step.classList.toggle('is-active', !complete && done >= stops[index] - .5);
    });
  };
  const schedule = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };

  const layout = () => {
    horizontal = wide.matches;
    section.dataset.stepsMode = '';
    // Só para a seção na tela se o conteúdo couber inteiro abaixo do cabeçalho.
    const fits = content.offsetHeight + HEADER + 24 <= window.innerHeight;
    section.dataset.stepsMode = horizontal && fits && !reduced.matches ? 'pin' : 'flow';
    measure();
    update();
  };

  section.dataset.stepsOn = '';
  let near = false;
  new IntersectionObserver(entries => { near = entries[0].isIntersecting; if (near) schedule(); }, { rootMargin: '50% 0px' }).observe(section);
  window.addEventListener('scroll', () => { if (near) schedule(); }, { passive: true });
  let resizeTimer = 0;
  window.addEventListener('resize', () => { window.clearTimeout(resizeTimer); resizeTimer = window.setTimeout(layout, 120); });
  wide.addEventListener('change', layout);
  reduced.addEventListener('change', layout);
  document.fonts?.ready.then(layout);
  layout();
}
