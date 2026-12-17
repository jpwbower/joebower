const root = document.documentElement;
const preference = matchMedia('(prefers-color-scheme: light)');
const motion = new URLSearchParams(location.search).get('motion');
const preview = ['iris', 'shutter', 'fade'].includes(motion);
root.dataset.motion = preview ? motion : 'fade';

function syncTheme() {
  let theme;
  try { theme = localStorage.getItem('bower-theme'); } catch {}
  root.classList.toggle('light', theme ? theme === 'light' : preference.matches);
  document.querySelector('#theme')?.setAttribute('aria-label',
    root.classList.contains('light') ? 'Use dark mode' : 'Use light mode');
}
syncTheme();
preference.addEventListener('change', syncTheme);
window.addEventListener('pageshow', syncTheme);

document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('#theme');
  toggle.onclick = () => {
    const light = root.classList.toggle('light');
    toggle.setAttribute('aria-label', light ? 'Use dark mode' : 'Use light mode');
    try { localStorage.setItem('bower-theme', light ? 'light' : 'dark'); } catch {}
  };
  if (preview) {
    for (const link of document.querySelectorAll('a')) {
      if (link.origin === location.origin) link.search = '?motion=' + motion;
    }
  }
  const choices = [...document.querySelectorAll('nav a')];
  let selected = 0;
  function choose(i) {
    selected = i;
    choices.forEach((link, index) => link.classList.toggle('active', index === i));
  }
  choices.forEach((link, i) => {
    link.onpointerenter = link.onfocus = () => choose(i);
    link.onclick = () => {
      try { sessionStorage.setItem('bower-choice', i); } catch {}
    };
  });
  if (choices.length) {
    try { choose(Number(sessionStorage.getItem('bower-choice')) || 0); } catch {}
  }
  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (!choices.length) {
      if (event.key === 'Escape') document.querySelector('.back').click();
    } else if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) {
      event.preventDefault();
      choices[1 - selected].focus();
    } else if (event.key === 'Enter' && event.target === document.body) {
      choices[selected].click();
    }
  });
});
