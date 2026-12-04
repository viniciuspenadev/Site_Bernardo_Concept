// Menu "Soluções" do cabeçalho: abre com o mouse (o cartão tem uma faixa invisível no topo
// para o cursor descer sem fechar), com clique/toque e pelo teclado; Esc fecha e devolve o foco.
document.querySelectorAll<HTMLElement>('[data-mega]').forEach(root => {
  const trigger = root.querySelector<HTMLButtonElement>('[data-mega-trigger]')!;
  const panel = root.querySelector<HTMLElement>('[data-mega-panel]')!;
  const items = Array.from(panel.querySelectorAll<HTMLAnchorElement>('[data-mega-item]'));
  const images = Array.from(panel.querySelectorAll<HTMLElement>('[data-mega-image]'));
  let open = false;
  let openedAt = 0;
  let closeTimer = 0;
  let hideTimer = 0;

  const setActive = (index: number) => {
    items.forEach((item, i) => { item.dataset.active = String(i === index); });
    images.forEach((image, i) => { image.dataset.active = String(i === index); });
  };
  const show = () => {
    window.clearTimeout(closeTimer);
    window.clearTimeout(hideTimer);
    if (open) return;
    open = true;
    openedAt = performance.now();
    panel.hidden = false;
    void panel.offsetHeight; // aplica o estado inicial antes da transição de entrada
    panel.dataset.open = 'true';
    trigger.setAttribute('aria-expanded', 'true');
  };
  const hide = (returnFocus = false) => {
    window.clearTimeout(closeTimer);
    if (!open) return;
    open = false;
    panel.dataset.open = 'false';
    trigger.setAttribute('aria-expanded', 'false');
    hideTimer = window.setTimeout(() => { if (!open) panel.hidden = true; }, 300);
    if (returnFocus) trigger.focus();
  };
  const scheduleHide = () => {
    window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(() => hide(), 200);
  };

  root.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') show(); });
  root.addEventListener('pointerleave', event => { if (event.pointerType === 'mouse') scheduleHide(); });
  // Quem acabou de abrir pelo mouse e clica no botão não deve ver o menu fechar na hora.
  trigger.addEventListener('click', () => {
    if (!open) show();
    else if (performance.now() - openedAt > 600) hide();
  });
  items.forEach((item, index) => {
    item.addEventListener('pointerenter', () => setActive(index));
    item.addEventListener('focus', () => setActive(index));
  });
  panel.querySelectorAll('a').forEach(link => link.addEventListener('click', () => hide()));
  root.addEventListener('focusout', event => { if (!root.contains(event.relatedTarget as Node | null)) hide(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && open) hide(true); });
  document.addEventListener('click', event => { if (open && !root.contains(event.target as Node)) hide(); });
  window.matchMedia('(min-width: 1024px)').addEventListener('change', event => { if (!event.matches) hide(); });
});
