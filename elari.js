const toggle = document.querySelector('button');
const menu = document.querySelector('nav');
function setOpen(open) {
  toggle.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('open', open);
}
toggle.addEventListener('click', () => setOpen(!menu.classList.contains('open')));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setOpen(false);
    toggle.focus();
  }
});

const header = document.querySelector('header');
function updateHeader() {
  header.classList.toggle('scrolled', window.scrollY > 8);
}
window.addEventListener('scroll', updateHeader, { passive: true });
window.addEventListener('pageshow', updateHeader);
updateHeader();

document.addEventListener('click', event => {
  if (!header.contains(event.target) || event.target.closest('a')) setOpen(false);
});
document.addEventListener('focusin', event => {
  if (!header.contains(event.target)) setOpen(false);
});
window.matchMedia('(max-width: 65rem)').addEventListener('change', () => setOpen(false));

function revealArea() {
  const area = document.getElementById(location.hash.slice(1));
  if (area?.matches('.cards details')) area.open = true;
}
window.addEventListener('hashchange', revealArea);
revealArea();

document.querySelectorAll('.fine button').forEach(button => {
  button.addEventListener('click', () => {
    document.getElementById(button.getAttribute('aria-controls')).showModal();
  });
});
