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
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && navigation.classList.contains('is-open')) {
    closeMenu();
    menuToggle.focus();
  }
});
window.matchMedia('(min-width: 901px)').addEventListener('change', closeMenu);

// Los botones de terrenos y referidos precargan el motivo de la consulta.
const interest = document.querySelector('#interest');
const message = document.querySelector('#message');
let automaticMessage = '';
document.querySelectorAll('[data-interest]').forEach(link => {
  link.addEventListener('click', () => {
    interest.value = link.dataset.interest;
    if (!message.value || message.value === automaticMessage) {
      automaticMessage = link.dataset.project ? 'Me interesa recibir información sobre ' + link.dataset.project + '.' : '';
      message.value = automaticMessage;
    }
  });
});

// Demostración local: no se envía ni almacena información.
const form = document.querySelector('#contact-form');
form.addEventListener('submit', event => {
  event.preventDefault();
  document.querySelector('#form-status').textContent =
    'Consulta validada. El formulario es de prueba y todavía no envía los datos.';
});

document.querySelector('#year').textContent = new Date().getFullYear();
