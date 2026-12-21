// Menú adaptable para teléfono y tablet.
const menuToggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');

function closeMenu() {
  navigation.classList.remove('is-open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.textContent = 'Menú';
}

menuToggle.addEventListener('click', () => {
  const opened = navigation.classList.toggle('is-open');
  menuToggle.setAttribute('aria-expanded', String(opened));
  menuToggle.textContent = opened ? 'Cerrar menú' : 'Menú';
});

navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('is-open')) {
    closeMenu();
    menuToggle.focus();
  }
});
window.matchMedia('(min-width: 901px)').addEventListener('change', closeMenu);

// Recuperar el proyecto o programa elegido al navegar a Contáctanos.
const form = document.querySelector('#contact-form');
if (form) {
  const params = new URLSearchParams(window.location.search);
  const interest = document.querySelector('#interest');
  const message = document.querySelector('#message');
  const requestedInterest = params.get('interes');
  if (Array.from(interest.options).some(option => option.value === requestedInterest)) {
    interest.value = requestedInterest;
  }
  const project = params.get('proyecto');
  if (project && ['La Joya de Malabrigo', 'Oasis'].includes(project)) {
    message.value = 'Me interesa recibir información sobre ' + project + '.';
  }
  // Demostración local: no se envía ni almacena información.
  form.addEventListener('submit', event => {
    event.preventDefault();
    document.querySelector('#form-status').textContent =
      'Consulta validada. El formulario es de prueba y todavía no envía los datos.';
  });
}

document.querySelector('#year').textContent = new Date().getFullYear();

// Filtrar terrenos desde el buscador de Inicio.
const projectCards = document.querySelectorAll('.project[data-type]');
if (projectCards.length) {
  const type = new URLSearchParams(window.location.search).get('tipo');
  document.querySelectorAll('.page-project-filter a').forEach(link => {
    const selected = new URL(link.href).searchParams.get('tipo');
    if (selected === type || (!selected && !type)) link.setAttribute('aria-current', 'page');
  });
  if (type === 'playa' || type === 'campo') {
    projectCards.forEach(card => { card.hidden = card.dataset.type !== type; });
    document.querySelectorAll('.coming-soon').forEach(card => { card.hidden = true; });
    const status = document.querySelector('#filter-status');
    if (status) {
      status.hidden = false;
      status.textContent = 'Mostrando lotes de ' + type + '. ';
      const reset = document.createElement('a');
      reset.href = 'terrenos.html';
      reset.textContent = 'Ver todos los terrenos';
      status.appendChild(reset);
    }
  }
}

// Acceso para volver al inicio después de desplazarse.
const backToTop = document.querySelector('.back-to-top');
if (backToTop) {
  const updateBackToTop = () => { backToTop.hidden = window.scrollY < 400; };
  window.addEventListener('scroll', updateBackToTop, { passive: true });
  window.addEventListener('pageshow', updateBackToTop);
  updateBackToTop();
}

// Video aéreo de Nosotros.
const storyVideo = document.querySelector('.story-video');
if (storyVideo) {
  const toggle = storyVideo.parentElement.querySelector('.story-video-toggle');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let userPaused = false;
  function updateStoryVideo() {
    if (userPaused || motion.matches || document.hidden) {
      storyVideo.pause();
    } else {
      storyVideo.muted = true;
      storyVideo.play().catch(() => {});
    }
  }
  function updateStoryToggle() {
    toggle.textContent = storyVideo.paused ? '▶' : 'Ⅱ';
    toggle.setAttribute('aria-label', storyVideo.paused ? 'Reproducir video' : 'Pausar video');
  }
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    if (storyVideo.paused) {
      userPaused = false;
      storyVideo.muted = true;
      storyVideo.play().catch(() => {});
    } else {
      userPaused = true;
      storyVideo.pause();
    }
  });
  storyVideo.addEventListener('play', updateStoryToggle);
  storyVideo.addEventListener('pause', updateStoryToggle);
  document.addEventListener('visibilitychange', updateStoryVideo);
  motion.addEventListener('change', updateStoryVideo);
  updateStoryToggle();
  updateStoryVideo();
}

// Reproducir al entrar en pantalla y pausar al salir.
const homeVideo = document.querySelector('.home-video');
if (homeVideo && 'IntersectionObserver' in window) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let videoInView = false;
  let pausedByViewer = false;
  let automaticPause = false;
  let playRequest = 0;

  async function playAutomatically() {
    const request = ++playRequest;
    homeVideo.muted = false;
    try {
      await homeVideo.play();
    } catch (error) {
      // Algunos navegadores solo permiten reproducción automática sin sonido.
      if (error.name === 'NotAllowedError' && request === playRequest && videoInView && !document.hidden) {
        homeVideo.muted = true;
        homeVideo.play().catch(() => {});
      }
    }
  }

  function syncVideoPlayback() {
    if (videoInView && !document.hidden && !reducedMotion.matches && !pausedByViewer) {
      if (homeVideo.paused && !homeVideo.ended) playAutomatically();
    } else {
      ++playRequest;
      if (!homeVideo.paused) {
        automaticPause = true;
        homeVideo.pause();
      }
    }
  }

  homeVideo.addEventListener('pause', () => {
    if (automaticPause) {
      automaticPause = false;
    } else if (videoInView && !document.hidden && !homeVideo.ended) {
      pausedByViewer = true;
    }
  });
  homeVideo.addEventListener('play', () => { pausedByViewer = false; });

  const videoObserver = new IntersectionObserver(([entry]) => {
    videoInView = entry.isIntersecting && entry.intersectionRatio >= 0.5;
    syncVideoPlayback();
  }, { threshold: [0, 0.5] });
  videoObserver.observe(homeVideo);
  document.addEventListener('visibilitychange', syncVideoPlayback);
  reducedMotion.addEventListener('change', syncVideoPlayback);
}

// Cifras de trayectoria al entrar en pantalla.
const statGroups = document.querySelectorAll('.stats, .story-numbers');
if (statGroups.length && 'IntersectionObserver' in window &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const statObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const group = entry.target;
      group.classList.add('stats-revealed');
      group.querySelectorAll('strong[data-count]').forEach((number, index) => {
        const target = Number(number.dataset.count);
        const visual = number.querySelector('.count-value');
        const start = performance.now() + index * 100;
        function tick(now) {
          const progress = Math.min(1, Math.max(0, (now - start) / 1250));
          const eased = 1 - Math.pow(1 - progress, 3);
          visual.textContent = '+' + Math.round(target * eased);
          if (progress < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
      statObserver.unobserve(group);
    });
  }, { threshold: 0.2 });
  statGroups.forEach(group => {
    const numbers = group.querySelectorAll('strong');
    numbers.forEach(number => {
      const original = number.textContent.trim();
      if (!/^\+\d+$/.test(original)) return;
      number.dataset.count = original.slice(1);
      const visual = document.createElement('span');
      visual.className = 'count-value';
      visual.setAttribute('aria-hidden', 'true');
      visual.textContent = original;
      const accessible = document.createElement('span');
      accessible.className = 'count-accessible';
      accessible.textContent = original;
      number.replaceChildren(visual, accessible);
    });
    group.classList.add('stats-ready');
    statObserver.observe(group);
  });
}

// Carrusel de historias de comunidad.
const communityCarousel = document.querySelector('[data-community-carousel]');
if (communityCarousel) {
  const track = communityCarousel.querySelector('.community-track');
  const cards = Array.from(track.querySelectorAll('.community-card'));
  const controls = communityCarousel.querySelector('.community-controls');
  const dotGroup = communityCarousel.querySelector('.community-dots');
  const mobile = window.matchMedia('(max-width: 700px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const playbackButton = communityCarousel.querySelector('[data-community-playback]');
  const advanceDelay = 3000;
  let playbackTimer = 0;
  let playing = !reducedMotion.matches;
  let inView = !('IntersectionObserver' in window);
  let hovered = false;
  let focused = false;
  let focusOverride = false;
  let starts = [];
  let currentPage = 0;
  let dots = [];
  let animationFrame = 0;
  let targetPage = null;
  const transitionDuration = 260;

  function schedulePlayback() {
    clearTimeout(playbackTimer);
    if (!playing || !inView || document.hidden || hovered || (focused && !focusOverride) || starts.length < 2) return;
    playbackTimer = window.setTimeout(() => moveStory(1), advanceDelay);
  }
  function updatePlaybackButton() {
    playbackButton.textContent = playing ? 'Pausar' : 'Reproducir';
    playbackButton.setAttribute('aria-label', playing ? 'Pausar avance automático' : 'Reproducir avance automático');
  }
  function pageOffset(index) {
    return cards[starts[index]].offsetLeft - cards[0].offsetLeft;
  }
  function updateStoryDots() {
    if (!starts.length) return;
    currentPage = starts.reduce((best, _, index) =>
      Math.abs(pageOffset(index) - track.scrollLeft) < Math.abs(pageOffset(best) - track.scrollLeft) ? index : best, 0);
    dots.forEach((dot, index) => {
      if (index === currentPage) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  }
  function stopStoryAnimation() {
    if (animationFrame) cancelAnimationFrame(animationFrame);
    animationFrame = 0;
    targetPage = null;
    track.style.scrollSnapType = '';
  }
  function showStoryPage(index, instant = false) {
    if (!starts.length) return;
    clearTimeout(playbackTimer);
    stopStoryAnimation();
    const page = (index + starts.length) % starts.length;
    const destination = pageOffset(page);
    if (instant || reducedMotion.matches) {
      track.scrollLeft = destination;
      updateStoryDots();
      schedulePlayback();
      return;
    }
    const origin = track.scrollLeft;
    const started = performance.now();
    targetPage = page;
    track.style.scrollSnapType = 'none';
    function advanceStory(now) {
      const progress = Math.min((now - started) / transitionDuration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      track.scrollLeft = origin + (destination - origin) * eased;
      if (progress < 1) {
        animationFrame = requestAnimationFrame(advanceStory);
      } else {
        track.scrollLeft = destination;
        stopStoryAnimation();
        updateStoryDots();
        schedulePlayback();
      }
    }
    animationFrame = requestAnimationFrame(advanceStory);
  }
  function moveStory(direction) {
    showStoryPage((targetPage ?? currentPage) + direction);
  }
  function configureStories() {
    const previousCard = starts[currentPage] || 0;
    const perPage = mobile.matches ? 1 : 2;
    starts = [];
    for (let index = 0; index < cards.length; index += perPage) {
      starts.push(Math.min(index, Math.max(0, cards.length - perPage)));
    }
    dotGroup.replaceChildren();
    dots = starts.map((_, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', 'Ir a la página ' + (index + 1));
      button.setAttribute('aria-controls', track.id);
      button.addEventListener('click', () => showStoryPage(index));
      dotGroup.appendChild(button);
      return button;
    });
    const page = starts.reduce((best, start, index) => start <= previousCard ? index : best, 0);
    showStoryPage(page, true);
    updateStoryDots();
    controls.hidden = starts.length < 2;
  }
  if (cards.length) {
    communityCarousel.querySelector('[data-community-prev]').addEventListener('click', () => moveStory(-1));
    communityCarousel.querySelector('[data-community-next]').addEventListener('click', () => moveStory(1));
    track.addEventListener('scroll', updateStoryDots, { passive: true });
    track.addEventListener('pointerdown', stopStoryAnimation, { passive: true });
    track.addEventListener('wheel', stopStoryAnimation, { passive: true });
    track.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        moveStory(event.key === 'ArrowRight' ? 1 : -1);
      }
    });
    playbackButton.addEventListener('click', () => {
      playing = !playing;
      focusOverride = playing;
      updatePlaybackButton();
      schedulePlayback();
    });
    communityCarousel.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') {
        hovered = true;
        schedulePlayback();
      }
    });
    communityCarousel.addEventListener('pointerleave', event => {
      if (event.pointerType === 'mouse') {
        hovered = false;
        schedulePlayback();
      }
    });
    communityCarousel.addEventListener('focusin', () => {
      focused = true;
      schedulePlayback();
    });
    communityCarousel.addEventListener('focusout', event => {
      if (!communityCarousel.contains(event.relatedTarget)) {
        focused = false;
        focusOverride = false;
        schedulePlayback();
      }
    });
    track.addEventListener('pointerdown', () => clearTimeout(playbackTimer), { passive: true });
    track.addEventListener('pointerup', schedulePlayback, { passive: true });
    track.addEventListener('pointercancel', schedulePlayback, { passive: true });
    track.addEventListener('scroll', schedulePlayback, { passive: true });
    document.addEventListener('visibilitychange', schedulePlayback);
    reducedMotion.addEventListener('change', () => {
      if (reducedMotion.matches) playing = false;
      updatePlaybackButton();
      schedulePlayback();
    });
    if ('IntersectionObserver' in window) {
      const playbackObserver = new IntersectionObserver(entries => {
        inView = entries[0].isIntersecting;
        schedulePlayback();
      }, { threshold: 0.35 });
      playbackObserver.observe(communityCarousel);
    }
    mobile.addEventListener('change', configureStories);
    updatePlaybackButton();
    configureStories();
  }
}

// La portada de Inicio permanece cerrada hasta abrir la cortina.
const curtainTrigger = document.querySelector('.hero-curtain-trigger');
if (curtainTrigger) {
  const curtainButton = curtainTrigger.querySelector('.hero-curtain-label');
  const target = document.querySelector(curtainButton.getAttribute('href'));
  const root = document.documentElement;
  const hero = curtainTrigger.closest('.home-hero');
  const lockedElements = [
    ...Array.from(document.querySelector('main').children),
    document.querySelector('.brand-footer'),
    document.querySelector('.header'),
    document.querySelector('.skip-link'),
    document.querySelector('.back-to-top')
  ].filter(Boolean);
  let locked = false;

  function lockCurtain() {
    locked = true;
    hero.hidden = false;
    root.classList.add('curtain-locked');
    lockedElements.forEach(element => { element.inert = true; });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  function unlockCurtain() {
    locked = false;
    hero.hidden = true;
    root.classList.remove('curtain-locked');
    lockedElements.forEach(element => { element.inert = false; });
  }

  function removeSectionHash() {
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  }
  removeSectionHash();
  lockCurtain();
  window.addEventListener('popstate', () => {
    if (!location.hash || location.hash === '#inicio' || locked) {
      removeSectionHash();
      lockCurtain();
    }
  });

  curtainButton.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !target) return;
    event.preventDefault();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let overlay;
    if (!reduced && typeof Element.prototype.animate === 'function') {
      const rect = curtainTrigger.getBoundingClientRect();
      const headerBottom = document.querySelector('.header')?.getBoundingClientRect().bottom || 0;
      overlay = document.createElement('div');
      overlay.className = 'hero-curtain-overlay';
      overlay.setAttribute('aria-hidden', 'true');
      overlay.inert = true;
      Object.assign(overlay.style, { top: Math.max(0, headerBottom) + 'px', left: '0', right: '0', bottom: '0' });
      const copy = curtainTrigger.cloneNode(true);
      copy.removeAttribute('href');
      Object.assign(copy.style, { top: (rect.top - Math.max(0, headerBottom)) + 'px', left: rect.left + 'px', width: rect.width + 'px', height: rect.height + 'px' });
      overlay.appendChild(copy);
      document.body.appendChild(overlay);
    }
    unlockCurtain();
    if (location.hash !== curtainButton.hash) history.pushState({ curtainOpened: true }, '', curtainButton.hash);
    target.focus({ preventScroll: true });
    target.scrollIntoView({ behavior: 'instant', block: 'start' });
    if (overlay) {
      const animation = overlay.animate(
        [{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }],
        { duration: 800, easing: 'cubic-bezier(.65, 0, .2, 1)', fill: 'forwards' }
      );
      animation.finished.catch(() => {}).finally(() => overlay.remove());
    }
  });
}

// Entradas suaves para los bloques de cada página.
if ('IntersectionObserver' in window && CSS.supports('translate', '0 1px')) {
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const revealSelectors = [
    'main .section-top', 'main .community-heading', 'main .purpose-heading',
    'main .catalog-heading', 'main .team-details-heading', 'main .story-title',
    'main .team-copy', 'main .studio-copy', 'main .referral-experience-layout > div:first-child',
    'main .contact-panel', 'main .contact-sheet', 'main .benefit', 'main .feature-card',
    'main .community-card', 'main .catalog-card', 'main .catalog-next',
    'main .purpose-pair article', 'main .values-strip article', 'main .team-detail',
    'main .journey-steps li', 'main .agenda-feature', 'main .home-video',
    'main .story-image', 'main .team-map', 'main .studio-signal', 'main .referral-emblem', 'main .project-cover',
    'main .project-detail-info', 'main .home-about .split > div', 'main .cta-panel',
    '.brand-footer-content > *', '.brand-footer-logo', '.brand-footer-meta',
    'main h1', 'main h2', 'main h3'
  ].join(',');
  const blocks = [];
  document.querySelectorAll(revealSelectors).forEach(element => {
    if (element.closest('.home-hero') || element.parentElement.closest('[data-reveal]')) return;
    if (element.matches('h2, h3') && element.closest('.stats, .story-numbers')) return;
    let direction = element.matches('.story-image, .team-map, .contact-sheet') ? 'right'
      : element.matches('.home-video, .contact-panel, .project-cover') ? 'left' : 'up';
    // Cada página tiene una entrada propia para sus elementos principales.
    if (element.matches('.story-title, .team-copy, .studio-copy')) direction = 'left';
    if (element.matches('.feature-card, .catalog-card')) direction = 'card';
    if (element.matches('.team-map, .studio-signal')) direction = 'focus';
    if (element.matches('.referral-emblem')) direction = 'ticket';
    if (element.matches('.community-card, .purpose-pair article')) {
      direction = element.parentElement.children[0] === element ? 'left' : 'right';
    }
    element.dataset.reveal = direction;
    blocks.push(element);
  });
  const siblingCounts = new WeakMap();
  blocks.forEach(element => {
    const parent = element.parentElement;
    const index = siblingCounts.get(parent) || 0;
    siblingCounts.set(parent, index + 1);
    element.style.setProperty('--reveal-delay', Math.min(index, 3) * 65 + 'ms');
  });
  if (!motionPreference.matches) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove('reveal-pending');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -4% 0px' });
    blocks.forEach(element => {
      element.classList.add('reveal-pending');
      revealObserver.observe(element);
    });
    motionPreference.addEventListener('change', event => {
      if (!event.matches) return;
      revealObserver.disconnect();
      blocks.forEach(element => element.classList.remove('reveal-pending'));
    });
  }
}

// Perspectiva y reflejos según la posición del cursor.
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
const depthMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
if (finePointer.matches && !depthMotion.matches && CSS.supports('transform', 'perspective(1000px) rotateX(1deg)')) {
  const depthTargets = document.querySelectorAll([
    'main .feature-card', 'main .catalog-card',
    'main .community-card', 'main .purpose-pair article',
    'main .team-map', 'main .studio-screen', 'main .referral-emblem',
    'main .contact-panel', 'main .story-image', 'main .journey-steps li',
    'main .agenda-feature', 'main .cta-panel', 'main .benefit',
    '.brand-footer-lead', '.brand-footer-column', '.brand-footer-logo'
  ].join(','));
  let activeSurface = null;
  let frame = 0;
  let latestPointer = null;
  function resetDepth(immediate = false) {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    if (!activeSurface) return;
    const surface = activeSurface;
    activeSurface = null;
    if (immediate) surface.classList.add('depth-reset');
    surface.classList.remove('depth-active');
    surface.style.removeProperty('--tilt-x');
    surface.style.removeProperty('--tilt-y');
    surface.style.removeProperty('--shine-x');
    surface.style.removeProperty('--shine-y');
    if (immediate) {
      void surface.offsetWidth;
      surface.classList.remove('depth-reset');
    }
  }
  depthTargets.forEach(surface => {
    surface.classList.add('depth-surface');
    const shine = document.createElement('span');
    shine.className = 'depth-shine';
    shine.setAttribute('aria-hidden', 'true');
    surface.prepend(shine);
    surface.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || depthMotion.matches) return;
      if (activeSurface !== surface) {
        resetDepth();
        activeSurface = surface;
        surface.classList.add('depth-active');
      }
      latestPointer = { x: event.clientX, y: event.clientY };
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (activeSurface !== surface) return;
        const rect = surface.getBoundingClientRect();
        const x = Math.max(0, Math.min(1, (latestPointer.x - rect.left) / rect.width));
        const y = Math.max(0, Math.min(1, (latestPointer.y - rect.top) / rect.height));
        const strength = surface.matches('.hero-curtain-trigger, .studio-screen, .brand-footer-lead, .brand-footer-column, .brand-footer-logo') ? 2.5 : 5;
        surface.style.setProperty('--tilt-x', ((.5 - y) * strength).toFixed(2) + 'deg');
        surface.style.setProperty('--tilt-y', ((x - .5) * strength * 1.5).toFixed(2) + 'deg');
        surface.style.setProperty('--shine-x', (x * 100).toFixed(1) + '%');
        surface.style.setProperty('--shine-y', (y * 100).toFixed(1) + '%');
      });
    });
    surface.addEventListener('pointerleave', () => { if (activeSurface === surface) resetDepth(); });
    surface.addEventListener('pointerdown', () => { if (activeSurface === surface) resetDepth(true); }, true);
  });
  window.addEventListener('scroll', () => resetDepth(), { passive: true });
  window.addEventListener('blur', () => resetDepth(true));
  depthMotion.addEventListener('change', () => resetDepth(true));
  finePointer.addEventListener('change', () => resetDepth(true));
}
