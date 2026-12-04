import './clean-url.js';
import './style.css';
import './showcase-motion.css';
import './premium-2026.css';
import './hero-motion.js';
import { initCollection } from './collection.js';
import { initMatchday } from './matchday.js';
import { initClubOrganisation } from './club-organisation.js';
import { initEsgciCup } from './esgci-cup.js';
import { initShop } from './shop.js';
import { initCampaign } from './campaign.js';
initCollection();
initMatchday();
initClubOrganisation();
initEsgciCup();
initShop();
initCampaign();

const menu = document.querySelector('#mobile-menu');
const contact = document.querySelector('#contact-dialog');
document.querySelector('#menu-open').addEventListener('click', () => menu.showModal());
document.querySelector('#contact-open').addEventListener('click', () => contact.showModal());
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
}
menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => menu.close()));

document.querySelector('#contact-form').addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const text = `VALORIA FC — Brouillon de message\n\nNom : ${data.get('name')}\nE-mail : ${data.get('email')}\nSujet : ${data.get('subject')}\n\n${data.get('message')}\n\nCe fichier est un brouillon. Aucun message n’a été envoyé.\n`;
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: 'message-valoria-fc.txt' });
  link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  document.querySelector('#form-status').textContent = 'Votre brouillon a été préparé pour téléchargement. Aucun message n’a été envoyé.';
});

const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const chapters = [...document.querySelectorAll('.chapter')];
const header = document.querySelector('.site-header');
const nav = [...document.querySelectorAll('.desktop-nav a')];
let highlightedNavigation = null;
const navigationStops = [...document.querySelectorAll('#club, #competitions, #matchs, #esgci-cup, #collection, #campagne, #boutique, #supporters, #organisation')];
const paused = () => reduced.matches || root.classList.contains('static-motion');
root.classList.add('js-chapters');
const visibility = new IntersectionObserver(entries => { entries.forEach(entry => { if (entry.isIntersecting) entry.target.classList.add('is-visible'); }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
chapters.forEach(chapter => visibility.observe(chapter));
let frame = 0;
function render() {
  frame = 0;
  const scrolled = String(scrollY > 100);
  if (header.dataset.scrolled !== scrolled) header.dataset.scrolled = scrolled;
  const rectangles = chapters.map(chapter => chapter.getBoundingClientRect());
  let active = '#club';
  chapters.forEach((chapter, i) => {
    const r = rectangles[i];
    if (r.bottom < 0 || r.top > innerHeight) return;
    const p = Math.max(-1, Math.min(1, (innerHeight / 2 - r.top - r.height / 2) / innerHeight));
    chapter.style.setProperty('--chapter-shift', `${paused() ? 0 : p * (innerWidth < 761 ? 16 : 26)}px`);
  });
  for (const stop of navigationStops) {
    if (stop.getBoundingClientRect().top <= innerHeight * .45) active = (stop.id === 'matchs' || stop.id === 'esgci-cup') ? '#competitions' : `#${stop.id}`;
  }
  if (active !== highlightedNavigation) {
    highlightedNavigation = active;
    nav.forEach(link => { if (link.getAttribute('href') === active) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current'); });
  }
}
function schedule() { if (!frame && !document.hidden) frame = requestAnimationFrame(render); }
addEventListener('scroll', schedule, { passive: true }); addEventListener('resize', schedule, { passive: true });
document.addEventListener('visibilitychange', schedule); reduced.addEventListener('change', schedule);
new MutationObserver(schedule).observe(root, { attributes: true, attributeFilter: ['class'] });
render();
