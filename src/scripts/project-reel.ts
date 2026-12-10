// Cylindrical, sliced-image motion adapted from the user's TiltedGridHero reference.
// A foto abre só no clique (a prévia ao passar o mouse saiu em 07/12/2026: abria sem querer).
document.querySelectorAll<HTMLElement>('[data-project-reel]').forEach(root => {
  const stage = root.querySelector<HTMLElement>('[data-reel-stage]')!;
  const band = root.querySelector<HTMLElement>('[data-reel-band]')!;
  type ReelProject = { src:string; bandSrc:string; bandRatio:number; ratio:number; position?:string; title:string; alt:string; contact:string; text?:string; slug?:string };
  const projects: ReelProject[] = JSON.parse(root.querySelector('[data-reel-projects]')!.textContent || '[]');
  if (!projects.length) return;
  const dialog = root.querySelector<HTMLDialogElement>('[data-reel-dialog]')!;
  const openEvent = root.dataset.reelEvent;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let inView = false;
  let hovering = false;
  let keyboardFocus = false;
  let previousOverflow = '';
  const syncPause = () => {
    root.dataset.paused = String(reduced.matches || !inView || document.hidden || hovering || keyboardFocus || dialog.open);
  };
  const openPhoto = (index: number, source: HTMLElement) => {
    if (dialog.open) return;
    const project = projects[index];
    const photo = dialog.querySelector<HTMLImageElement>('[data-reel-detail-image]')!;
    photo.src = project.src;
    photo.alt = project.alt;
    photo.style.objectPosition = project.position ?? '';
    dialog.style.setProperty('--reel-ratio', String(project.ratio));
    dialog.querySelector<HTMLElement>('[data-reel-title]')!.textContent = project.title;
    const text = dialog.querySelector<HTMLElement>('[data-reel-text]');
    if (text) { text.textContent = project.text ?? ''; text.hidden = !project.text; }
    dialog.querySelector<HTMLAnchorElement>('[data-reel-contact]')!.href = project.contact;
    const gtag = (window as Window & { gtag?: (...args: unknown[]) => void }).gtag;
    if (openEvent && project.slug && typeof gtag === 'function') gtag('event', openEvent, { obra: project.slug });
    // Native dialog restores focus to this exact photo when the user closes it.
    source.focus({ preventScroll: true });
    previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    dialog.showModal();
    syncPause();
  };
  band.addEventListener('focusin', event => { keyboardFocus = (event.target as HTMLElement).matches(':focus-visible'); syncPause(); });
  band.addEventListener('focusout', event => { const next = event.relatedTarget as HTMLElement | null; keyboardFocus = !!next && band.contains(next) && next.matches(':focus-visible'); syncPause(); });
  stage.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') { hovering = true; syncPause(); } });
  stage.addEventListener('pointerleave', () => { hovering = false; syncPause(); });
  document.addEventListener('visibilitychange', syncPause);
  reduced.addEventListener('change', syncPause);
  new IntersectionObserver(entries => { inView = entries[0].isIntersecting; syncPause(); }).observe(stage);
  const keyframes = document.createElement('style');
  root.append(keyframes);
  let lastSize = '';
  const LAPS = 1000;
  let stepMs = 0;
  let syncPhotos = () => {};
  const paint = (width: number, height: number) => {
    // Hiding the scrollbar for a modal must not rebuild the moving row or its focused photo.
    if (dialog.open || !width || !height || `${width}/${height}` === lastSize) return;
    lastSize = `${width}/${height}`;
    const slices = 16, camera = 1.6, aspect = .82, speed = 5.5;
    // Celular: curva mais suave e fotos menores, para aparecerem mais fotos de uma vez (pedido de 07/12/2026).
    const mobile = width < 640;
    const bendDeg = mobile ? 50 : 65;
    const bend = bendDeg * Math.PI / 180;
    const radius = width * (camera - 1 + Math.cos(bend)) / (2 * camera * Math.sin(bend));
    const share = mobile ? .3 : .55;
    const tileHeight = Math.min(height * .75, width * share / aspect);
    const tileWidth = tileHeight * aspect;
    const unit = tileHeight / radius * 180 / Math.PI;
    const pitch = (aspect + .09) * unit;
    const limit = bendDeg + aspect * unit / 2;
    const columns = Math.min(60, Math.max(2, Math.ceil(2 * limit / pitch)));
    const sweep = columns * pitch / 2;
    const hide = (sweep - Math.min(sweep,limit)) / (2 * sweep) * 100;
    const turn = (angle:number) => `translateZ(${radius}px) rotateY(${angle}deg) translateZ(${-radius}px)`;
    // Cada foto cobre o cartão como um object-fit: cover, no enquadramento pedido em `position`.
    const fits = projects.map(project => {
      const [px = 50, py = 50] = (project.position ?? '').split(/\s+/).map(parseFloat).filter(n => !Number.isNaN(n));
      const wide = project.bandRatio > aspect;
      const w = wide ? tileHeight * project.bandRatio : tileWidth;
      const h = wide ? tileHeight : tileWidth / project.bandRatio;
      return { size: `${w}px ${h}px`, x: (w - tileWidth) * px / 100, y: (h - tileHeight) * py / 100 };
    });
    keyframes.textContent = `@keyframes reel-orbit { from {transform:${turn(-sweep)}} to {transform:${turn(sweep)}} 0%,${hide}%,${100-hide}%,100%{visibility:hidden} ${hide+.001}%,${100-hide-.001}%{visibility:visible} }`;
    stage.style.setProperty('--reel-perspective', `${radius * camera}px`);
    stage.style.setProperty('--tile-height', `${tileHeight}px`);
    stage.style.setProperty('--tile-width', `${tileWidth}px`);
    const fragment = document.createDocumentFragment();
    const syncs: (() => void)[] = [];
    let laps = 0;
    stepMs = speed * 1000;
    for (let t = 0; t < columns; t++) {
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'reel-tile';
      tile.setAttribute('aria-haspopup', 'dialog');
      tile.style.setProperty('--duration', `${columns * speed}s`);
      tile.style.setProperty('--delay', `${-t * speed}s`);
      const first = columns - 1 - t;
      // Título sobre a foto. Fica um pouco à frente das fatias (translateZ no CSS), que se curvam
      // em direção a quem olha; sem isso, as fatias das pontas o cobririam.
      const caption = document.createElement('span');
      caption.className = 'reel-caption';
      caption.setAttribute('aria-hidden', 'true');
      const applyPhoto = (index:number) => {
        const projectIndex = ((index % projects.length) + projects.length) % projects.length;
        const project = projects[projectIndex];
        tile.dataset.project = String(projectIndex);
        tile.setAttribute('aria-label', `Ampliar foto: ${project.title}`);
        caption.textContent = project.title;
        const fit = fits[projectIndex];
        // Degradê escuro no pé de cada fatia, para o título ficar legível sobre qualquer foto.
        tile.querySelectorAll<HTMLElement>('.reel-strip').forEach((strip, k) => {
          strip.style.backgroundImage = `linear-gradient(180deg, transparent 52%, rgb(2 16 27 / .78)), url("${project.bandSrc}")`;
          strip.style.backgroundSize = `100% 100%, ${fit.size}`;
          strip.style.backgroundPosition = `0 0, ${1 - fit.x - k * tileWidth / slices}px ${-fit.y}px`;
        });
      };
      for (let k = 0; k < slices; k++) {
        const strip = document.createElement('div');
        strip.className = 'reel-strip';
        strip.setAttribute('aria-hidden', 'true');
        // 1 px de sobra de cada lado cobre a emenda entre fatias, inclusive com zoom de tela.
        strip.style.left = `${(tileWidth - tileWidth/slices)/2 - 1}px`;
        strip.style.width = `${tileWidth/slices + 2}px`;
        strip.style.transform = turn((aspect/2 - (k+.5)*aspect/slices)*unit);
        if (k===0) strip.style.borderRadius = '18px 0 0 18px';
        if (k===slices-1) strip.style.borderRadius = '0 18px 18px 0';
        tile.append(strip);
      }
      tile.append(caption);
      applyPhoto(first);
      tile.addEventListener('click', () => openPhoto(Number(tile.dataset.project),tile));
      // Cada volta completa troca a foto do cartão (a faixa mostra mais fotos do que cartões).
      // A volta é lida da própria animação, que também muda quando as setas a adiantam ou atrasam.
      const sync = () => {
        const iteration = tile.getAnimations?.()[0]?.effect?.getComputedTiming().currentIteration;
        if (typeof iteration !== 'number') return false;
        applyPhoto((iteration - laps) * columns + first);
        return true;
      };
      tile.addEventListener('animationiteration', event => { if (!sync()) applyPhoto((Math.round(event.elapsedTime/(columns * speed)) - laps)*columns+first); });
      syncs.push(sync);
      fragment.append(tile);
    }
    band.replaceChildren(fragment);
    // A faixa começa com LAPS voltas já dadas, para a seta "voltar" poder recuar desde o início:
    // com tempo negativo o navegador deixa a animação parada, com as fotos empilhadas no meio.
    Array.from(band.children).forEach(tile => {
      const animation = tile.getAnimations?.()[0];
      if (!animation) return;
      animation.currentTime = LAPS * columns * speed * 1000;
      laps = LAPS;
    });
    syncPhotos = () => syncs.forEach(sync => sync());
  };
  // Setas (as mesmas do carrossel da home): cada clique desliza uma foto, e cliques seguidos
  // se somam. A faixa continua girando depois.
  const step = (direction: 1 | -1) => {
    const animations = Array.from(band.children).map(tile => tile.getAnimations?.()[0]).filter((animation): animation is Animation => !!animation);
    if (!animations.length || !stepMs) return;
    const distance = direction * stepMs;
    const duration = reduced.matches ? 0 : 650;
    const start = performance.now();
    let done = 0;
    const frame = (now: number) => {
      const progress = duration ? Math.min(1, (now - start) / duration) : 1;
      const eased = 1 - (1 - progress) ** 3;
      const delta = (eased - done) * distance;
      done = eased;
      animations.forEach(animation => { animation.currentTime = (Number(animation.currentTime) || 0) + delta; });
      syncPhotos();
      if (progress < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };
  const prevButton = root.querySelector<HTMLButtonElement>('[data-reel-prev]');
  const nextButton = root.querySelector<HTMLButtonElement>('[data-reel-next]');
  // A seta precisa controlar a animação pelo navegador (Web Animations); sem isso, ficam ocultas.
  if (typeof Element.prototype.getAnimations === 'function') {
    prevButton?.addEventListener('click', () => step(-1));
    nextButton?.addEventListener('click', () => step(1));
    if (prevButton) prevButton.hidden = false;
    if (nextButton) nextButton.hidden = false;
  }
  stage.hidden = false;
  new ResizeObserver(entries => { const {width,height} = entries[0].contentRect; paint(width,height); }).observe(stage);
  syncPause();
  dialog.querySelector('[data-reel-close]')!.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) { const bounds = dialog.getBoundingClientRect(); if(event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close(); } });
  dialog.addEventListener('close', () => { document.documentElement.style.overflow = previousOverflow; syncPause(); });
});
