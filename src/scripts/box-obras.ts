// Galeria de obras de box: vídeos dos cartões tocam sem som enquanto aparecem na tela, e o
// clique abre a obra numa janela com setas, miniaturas e deslize para o lado no celular.
type ObraMedia = { type: 'image' | 'video'; src: string; poster?: string; width: number; height: number; alt: string; thumb: string; start?: number };
type Obra = { slug: string; title: string; text: string; contact: string; media: ObraMedia[] };

// Vídeos com "start" pulam os quadros pretos do começo, também a cada volta.
const loopFrom = (video: HTMLVideoElement) => {
  video.addEventListener('loadedmetadata', () => {
    const start = Number(video.dataset.start || 0);
    if (start && video.currentTime < start) video.currentTime = start;
  });
  video.addEventListener('ended', () => {
    video.currentTime = Number(video.dataset.start || 0);
    video.play().catch(() => {});
  });
};

document.querySelectorAll<HTMLElement>('[data-box-obras]').forEach(root => {
  const obras: Obra[] = JSON.parse(root.querySelector('[data-obras-data]')!.textContent || '[]');
  if (!obras.length) return;
  const dialog = root.querySelector<HTMLDialogElement>('[data-obras-dialog]')!;
  const $ = <T extends HTMLElement>(selector: string) => dialog.querySelector<T>(selector)!;
  const stage = $<HTMLElement>('[data-obras-stage]');
  const image = $<HTMLImageElement>('[data-obras-image]');
  const video = $<HTMLVideoElement>('[data-obras-video]');
  const playButton = $<HTMLButtonElement>('[data-obras-play]');
  const kicker = $<HTMLElement>('[data-obras-kicker]');
  const title = $<HTMLElement>('[data-obras-title]');
  const text = $<HTMLElement>('[data-obras-text]');
  const thumbs = $<HTMLElement>('[data-obras-thumbs]');
  const contact = $<HTMLAnchorElement>('[data-obras-contact]');
  const prev = $<HTMLButtonElement>('[data-obras-prev]');
  const next = $<HTMLButtonElement>('[data-obras-next]');
  const playIconSource = playButton.querySelector('[data-obras-play-icon="play"] svg');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
  const openEvent = root.dataset.obrasEvent;
  // Todas as fotos e vídeos em sequência: as setas passam de uma obra para a próxima.
  const items = obras.flatMap((obra, o) => obra.media.map((_, m) => ({ o, m })));
  const indexOf = (o: number, m: number) => items.findIndex(item => item.o === o && item.m === m);
  let current = 0;
  let loadToken = 0;
  let previousOverflow = '';

  // Vídeos dos cartões: tocam só visíveis, com a janela fechada, sem "reduzir movimento" nem economia de dados.
  const cardVideos = [...root.querySelectorAll<HTMLVideoElement>('video.box-obra-cover')];
  const visible = new Set<Element>();
  const syncCards = () => cardVideos.forEach(cardVideo => {
    const shouldPlay = visible.has(cardVideo) && !dialog.open && !document.hidden && !reduced.matches && !saveData;
    if (shouldPlay) { cardVideo.muted = true; cardVideo.play().catch(() => {}); }
    else cardVideo.pause();
  });
  cardVideos.forEach(loopFrom);
  if (cardVideos.length) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) visible.add(entry.target); else visible.delete(entry.target); });
      syncCards();
    }, { threshold: .35 });
    cardVideos.forEach(cardVideo => observer.observe(cardVideo));
    document.addEventListener('visibilitychange', syncCards);
    reduced.addEventListener('change', syncCards);
  }

  loopFrom(video);
  const syncPlayButton = () => {
    const paused = video.paused;
    playButton.setAttribute('aria-label', paused ? 'Tocar o vídeo' : 'Pausar o vídeo');
    playButton.querySelector<HTMLElement>('[data-obras-play-icon="pause"]')!.hidden = paused;
    playButton.querySelector<HTMLElement>('[data-obras-play-icon="play"]')!.hidden = !paused;
  };
  const togglePlay = () => { if (video.paused) video.play().catch(() => {}); else video.pause(); };
  video.addEventListener('play', syncPlayButton);
  video.addEventListener('pause', syncPlayButton);
  playButton.addEventListener('click', togglePlay);
  video.addEventListener('click', togglePlay);
  const stopVideo = () => { video.pause(); video.removeAttribute('src'); video.load(); };

  const buildThumbs = (o: number) => {
    const obra = obras[o];
    thumbs.dataset.obra = String(o);
    thumbs.replaceChildren(...(obra.media.length < 2 ? [] : obra.media.map((media, m) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', `${media.type === 'video' ? 'Vídeo' : 'Foto'} ${m + 1} de ${obra.media.length}`);
      const thumb = document.createElement('img');
      thumb.src = media.thumb; thumb.alt = ''; thumb.width = 64; thumb.height = 64; thumb.decoding = 'async';
      button.append(thumb);
      if (media.type === 'video' && playIconSource) {
        const badge = document.createElement('span');
        badge.className = 'box-obras-thumb-play';
        badge.append(playIconSource.cloneNode(true));
        button.append(badge);
      }
      button.addEventListener('click', () => show(indexOf(o, m)));
      return button;
    })));
  };

  const show = (index: number) => {
    current = (index + items.length) % items.length;
    const { o, m } = items[current];
    const obra = obras[o];
    const media = obra.media[m];
    kicker.textContent = `Obra entregue · ${o + 1} de ${obras.length}`;
    title.textContent = obra.title;
    text.textContent = obra.text;
    contact.href = obra.contact;
    if (thumbs.dataset.obra !== String(o)) buildThumbs(o);
    thumbs.querySelectorAll('button').forEach((button, k) => button.setAttribute('aria-current', String(k === m)));
    const lastOfObra = m === obra.media.length - 1;
    next.setAttribute('aria-label', lastOfObra ? 'Próxima obra' : 'Próxima foto ou vídeo');
    prev.setAttribute('aria-label', m === 0 ? 'Obra anterior' : 'Foto ou vídeo anterior');
    const token = ++loadToken;
    if (media.type === 'image') {
      stopVideo();
      video.hidden = true;
      playButton.hidden = true;
      // Troca só depois de carregar, para a foto anterior não aparecer esticada.
      const loader = new Image();
      loader.src = media.src;
      loader.decode().catch(() => {}).finally(() => {
        if (token !== loadToken) return;
        image.src = media.src; image.alt = media.alt; image.width = media.width; image.height = media.height;
        image.hidden = false;
      });
    } else {
      image.hidden = true;
      image.removeAttribute('src');
      video.poster = media.poster ?? '';
      video.dataset.start = String(media.start ?? 0);
      video.style.setProperty('--obras-ratio', String(media.width / media.height));
      video.setAttribute('aria-label', media.alt);
      video.muted = true;
      video.src = media.src;
      video.hidden = false;
      playButton.hidden = false;
      if (!reduced.matches) video.play().catch(() => {});
      syncPlayButton();
    }
  };

  root.querySelectorAll<HTMLAnchorElement>('[data-obra-open]').forEach(card => card.addEventListener('click', event => {
    // Ctrl/Cmd + clique continua abrindo a foto numa nova aba.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (dialog.open) return;
    const o = Number(card.dataset.obraOpen);
    // O diálogo devolve o foco para este cartão quando fechar.
    card.focus({ preventScroll: true });
    previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    dialog.showModal();
    show(indexOf(o, 0));
    syncCards();
    const gtag = (window as Window & { gtag?: (...args: unknown[]) => void }).gtag;
    if (openEvent && typeof gtag === 'function') gtag('event', openEvent, { obra: obras[o].slug });
  }));
  prev.addEventListener('click', () => show(current - 1));
  next.addEventListener('click', () => show(current + 1));
  $<HTMLButtonElement>('[data-obras-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); show(current - 1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); show(current + 1); }
  });
  // Clique no fundo escuro em volta da foto fecha a janela.
  stage.addEventListener('click', event => { if (event.target === stage) dialog.close(); });
  // Deslizar o dedo para o lado troca a foto (o rolar para cima e para baixo continua normal).
  let startX = 0, startY = 0, tracking = false;
  stage.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse') return;
    tracking = true; startX = event.clientX; startY = event.clientY;
  });
  stage.addEventListener('pointerup', event => {
    if (!tracking) return;
    tracking = false;
    const dx = event.clientX - startX, dy = event.clientY - startY;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) show(current + (dx < 0 ? 1 : -1));
  });
  stage.addEventListener('pointercancel', () => { tracking = false; });
  dialog.addEventListener('close', () => {
    loadToken++;
    stopVideo();
    document.documentElement.style.overflow = previousOverflow;
    syncCards();
  });
});
