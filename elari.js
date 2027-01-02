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

const slider = document.querySelector('.compare input');
if (slider) {
  const update = () => slider.parentElement.style.setProperty('--split', slider.value + '%');
  slider.addEventListener('input', update);
  update();
}
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.add('arrived');
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll('.discipline').forEach(section => observer.observe(section));
}

document.querySelectorAll('.fine button').forEach(button => {
  button.addEventListener('click', () => {
    document.getElementById(button.getAttribute('aria-controls')).showModal();
  });
});
