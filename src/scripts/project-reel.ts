// Cylindrical, sliced-image motion adapted from the user's TiltedGridHero reference.
document.querySelectorAll<HTMLElement>('[data-project-reel]').forEach(root => {
  const stage = root.querySelector<HTMLElement>('[data-reel-stage]')!;
  const band = root.querySelector<HTMLElement>('[data-reel-band]')!;
  type ReelProject = { src:string; bandSrc:string; bandRatio:number; ratio:number; position?:string; title:string; alt:string; contact:string; text?:string; slug?:string };
  const projects: ReelProject[] = JSON.parse(root.querySelector('[data-reel-projects]')!.textContent || '[]');
  if (!projects.length) return;
  const dialog = root.querySelector<HTMLDialogElement>('[data-reel-dialog]')!;
  // 'photo': a foto ampliada segue o formato original (obras); 'story': vertical 9:16 (Box).
  const photoShape = dialog.dataset.shape === 'photo';
  const openEvent = root.dataset.reelEvent;
  const preview = root.querySelector<HTMLElement>('[data-reel-preview]')!;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let inView = false;
  let hovering = false;
  let keyboardFocus = false;
  let previewIndex = 0;
  let previewSource: HTMLElement | null = null;
  let previewTimer = 0;
  let dismissTimer = 0;
  let previousOverflow = '';
  let hoverCooldownUntil = 0;
  const syncPause = () => {
    root.dataset.paused = String(reduced.matches || !inView || document.hidden || hovering || keyboardFocus || !preview.hidden || dialog.open);
  };
  const hidePreview = () => {
    window.clearTimeout(previewTimer);
    window.clearTimeout(dismissTimer);
    preview.hidden = true;
    syncPause();
  };
  const scheduleDismiss = () => {
    window.clearTimeout(previewTimer);
    window.clearTimeout(dismissTimer);
    // A short grace period lets the pointer move from the curved image to its preview.
    dismissTimer = window.setTimeout(hidePreview, 130);
  };
  const showPreview = (index: number, source: HTMLElement) => {
    if (!finePointer.matches || dialog.open || performance.now() < hoverCooldownUntil) return;
    window.clearTimeout(previewTimer);
    window.clearTimeout(dismissTimer);
    previewTimer = window.setTimeout(() => {
      if (dialog.open || performance.now() < hoverCooldownUntil) return;
      const project = projects[index];
      const bounds = source.getBoundingClientRect();
      const ratio = photoShape ? project.ratio : 9 / 16;
      const width = Math.min(Math.min(680, window.innerHeight * .78) * ratio, 720, window.innerWidth * .6);
      const height = width / ratio;
      const left = Math.max(16, Math.min(window.innerWidth - width - 16, bounds.left + bounds.width / 2 - width / 2));
      const top = Math.max(16, Math.min(window.innerHeight - height - 16, bounds.top + bounds.height / 2 - height / 2));
      previewIndex = index;
      previewSource = source;
      preview.style.width = `${width}px`;
      preview.style.left = `${left}px`;
      preview.style.top = `${top}px`;
      preview.style.height = `${height}px`;
      const previewImage = preview.querySelector<HTMLImageElement>('[data-reel-preview-image]')!;
      previewImage.src = project.src;
      previewImage.style.objectPosition = project.position ?? '';
      preview.querySelector<HTMLElement>('[data-reel-preview-title]')!.textContent = project.title;
      preview.hidden = false;
      syncPause();
    }, 120);
  };
  const openPhoto = (index: number, source: HTMLElement) => {
    hidePreview();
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
  preview.addEventListener('pointerenter', () => window.clearTimeout(dismissTimer));
  preview.addEventListener('pointerleave', scheduleDismiss);
  preview.addEventListener('click', () => { if (previewSource) openPhoto(previewIndex, previewSource); });
  band.addEventListener('focusin', event => { keyboardFocus = (event.target as HTMLElement).matches(':focus-visible'); syncPause(); });
  band.addEventListener('focusout', event => { const next = event.relatedTarget as HTMLElement | null; keyboardFocus = !!next && band.contains(next) && next.matches(':focus-visible'); syncPause(); });
  window.addEventListener('scroll', hidePreview, { passive: true });
  window.addEventListener('resize', hidePreview, { passive: true });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') { hoverCooldownUntil = performance.now() + 400; hidePreview(); } });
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
    const bend = 65 * Math.PI / 180;
    const radius = width * (camera - 1 + Math.cos(bend)) / (2 * camera * Math.sin(bend));
    const tileHeight = Math.min(height * .75, width * .55 / aspect);
    const tileWidth = tileHeight * aspect;
    const unit = tileHeight / radius * 180 / Math.PI;
    const pitch = (aspect + .09) * unit;
    const limit = 65 + aspect * unit / 2;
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
      const applyPhoto = (index:number) => {
        const projectIndex = ((index % projects.length) + projects.length) % projects.length;
        const project = projects[projectIndex];
        tile.dataset.project = String(projectIndex);
        tile.setAttribute('aria-label', `Ampliar foto: ${project.title}`);
        const fit = fits[projectIndex];
        tile.querySelectorAll<HTMLElement>('.reel-strip').forEach((strip, k) => {
          strip.style.backgroundImage = `url("${project.bandSrc}")`;
          strip.style.backgroundSize = fit.size;
          strip.style.backgroundPosition = `${-fit.x - k * tileWidth / slices}px ${-fit.y}px`;
        });
      };
      for (let k = 0; k < slices; k++) {
        const strip = document.createElement('div');
        strip.className = 'reel-strip';
        strip.setAttribute('aria-hidden', 'true');
        strip.style.left = `${(tileWidth - tileWidth/slices)/2}px`;
        strip.style.width = `${tileWidth/slices + (k === slices-1 ? 0 : 1)}px`;
        strip.style.transform = turn((aspect/2 - (k+.5)*aspect/slices)*unit);
        if (k===0) strip.style.borderRadius = '18px 0 0 18px';
        if (k===slices-1) strip.style.borderRadius = '0 18px 18px 0';
        tile.append(strip);
      }
      applyPhoto(first);
      tile.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') showPreview(Number(tile.dataset.project),tile); });
      tile.addEventListener('pointerleave', scheduleDismiss);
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
    hidePreview();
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
  dialog.addEventListener('close', () => { hoverCooldownUntil = performance.now() + 400; document.documentElement.style.overflow = previousOverflow; hidePreview(); syncPause(); });
});
