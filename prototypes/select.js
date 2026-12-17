const body = document.body;
const theme = document.querySelector('#theme');
const choices = [...document.querySelectorAll('nav a')];
const selector = document.querySelector('#select');
const bios = [...document.querySelectorAll('article')];
let selected = 0;

function setScene() {
  const params = new URLSearchParams(location.search);
  body.dataset.world = ['home', 'void', 'hills', 'menu'].find(key => params.has(key)) || 'home';
  const menu = body.dataset.world === 'menu';
  body.classList.toggle('menu', menu);
  body.classList.toggle('scene', !selector.hidden && !menu);
  document.querySelector('#prev').textContent = menu ? '↑' : '←';
  document.querySelector('#next').textContent = menu ? '↓' : '→';
}
setScene();
window.onpopstate = setScene;

function setLight(light) {
  body.classList.toggle('light', light);
  theme.setAttribute('aria-label', light ? 'Use dark mode' : 'Use light mode');
}
const preference = matchMedia('(prefers-color-scheme: light)');
setLight(preference.matches);
theme.onclick = () => setLight(!body.classList.contains('light'));
preference.onchange = () => setLight(preference.matches);

function choose(index) {
  selected = index;
  choices.forEach((link, i) => link.classList.toggle('active', i === index));
}
choices.forEach((link, i) => {
  link.onpointerenter = link.onfocus = () => choose(i);
});
document.addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (selector.hidden) {
    if (e.key === 'Escape') location.hash = '';
    return;
  }
  if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) {
    e.preventDefault();
    choices[1 - selected].focus();
  } else if (e.key === 'Enter' && (e.target === body || choices.includes(e.target))) {
    e.preventDefault();
    choices[selected].click();
  }
});

function render(focus) {
  const bio = bios.find(page => '#' + page.id === location.hash);
  selector.hidden = Boolean(bio);
  body.classList.toggle('scene', !bio && !body.classList.contains('menu'));
  bios.forEach(page => page.hidden = page !== bio);
  if (bio) choose(bios.indexOf(bio));
  const heading = bio ? bio.querySelector('h1') : choices[selected];
  document.title = (bio ? heading.textContent : 'Character Selection') + ' · bower.im';
  if (focus) heading.focus({preventScroll:true});
  window.scrollTo(0, 0);
}
render(false);

// Each successive mask reveals another group of pixels in a repeating tile.
const masks = document.createElement('style');
const cells = Array.from({length: 256}, (_, i) =>
  `M${i % 16} ${Math.floor(i / 16)}h1v1h-1z`);
for (let i = cells.length - 1; i > 0; i--) {
  const j = Math.floor(Math.random() * (i + 1));
  [cells[i], cells[j]] = [cells[j], cells[i]];
}
const frames = Array.from({length: 9}, (_, i) => {
  const path = cells.slice(0, i * 32).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path d="${path}"/></svg>`;
  return `${i * 12.5}%{mask-image:url("data:image/svg+xml,${encodeURIComponent(svg)}")}`;
});
masks.textContent = '@keyframes dissolve{' + frames.join('') + '}';
document.head.append(masks);
window.onhashchange = () => {
  if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.startViewTransition(() => render(true));
  } else render(true);
};
