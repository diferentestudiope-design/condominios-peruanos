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

// Intentar reproducción con sonido al entrar en pantalla.
const homeVideo = document.querySelector('.home-video');
const soundButton = document.querySelector('.video-sound-button');
if (homeVideo && soundButton && 'IntersectionObserver' in window) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let videoInView = false;
  let pausedByViewer = false;
  let automaticPause = false;
  let playRequest = 0;
  homeVideo.muted = false;

  function playWithSound() {
    const request = ++playRequest;
    homeVideo.muted = false;
    homeVideo.play().then(() => {
      if (request === playRequest) soundButton.hidden = true;
    }).catch(error => {
      if (request === playRequest && videoInView && error.name === 'NotAllowedError') {
        soundButton.hidden = false;
      }
    });
  }

  function syncVideoPlayback() {
    if (videoInView && !document.hidden && !reducedMotion.matches && !pausedByViewer) {
      if (homeVideo.paused && !homeVideo.ended) playWithSound();
    } else {
      ++playRequest;
      soundButton.hidden = true;
      if (!homeVideo.paused) {
        automaticPause = true;
        homeVideo.pause();
      }
    }
  }

  soundButton.addEventListener('click', () => {
    pausedByViewer = false;
    playWithSound();
  });
  homeVideo.addEventListener('pause', () => {
    if (automaticPause) {
      automaticPause = false;
    } else if (videoInView && !document.hidden && !homeVideo.ended) {
      pausedByViewer = true;
    }
  });
  homeVideo.addEventListener('play', () => {
    pausedByViewer = false;
    soundButton.hidden = true;
  });

  const videoObserver = new IntersectionObserver(([entry]) => {
    videoInView = entry.isIntersecting && entry.intersectionRatio >= 0.5;
    syncVideoPlayback();
  }, { threshold: [0, 0.5] });
  videoObserver.observe(homeVideo);
  document.addEventListener('visibilitychange', syncVideoPlayback);
  reducedMotion.addEventListener('change', syncVideoPlayback);
}
