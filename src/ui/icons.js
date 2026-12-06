import discord from 'simple-icons/icons/discord.svg?raw';
import facebook from 'simple-icons/icons/facebook.svg?raw';
import github from 'simple-icons/icons/github.svg?raw';
import instagram from 'simple-icons/icons/instagram.svg?raw';
import telegram from 'simple-icons/icons/telegram.svg?raw';
import tiktok from 'simple-icons/icons/tiktok.svg?raw';
import whatsapp from 'simple-icons/icons/whatsapp.svg?raw';
import x from 'simple-icons/icons/x.svg?raw';
import youtube from 'simple-icons/icons/youtube.svg?raw';

const paths = {
  arrow: '<path d="M4 12h15m-5-5 5 5-5 5"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  compress: '<path d="M3 3l6 6m6 6 6 6M4 9h5V4m6 16v-5h5m1-12-6 6m-6 6-6 6M20 9h-5V4M9 20v-5H4"/>',
  crop: '<path d="M6 2v14a2 2 0 0 0 2 2h14M18 22V8a2 2 0 0 0-2-2H2"/>',
  custom: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 10V8h2m2 0h2v2m0 4v2h-2m-2 0H9v-2"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5m-13 6v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 17l3-3 2 2 2-2 2 3"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="1.25"/><path d="m3 17 4-4 3 3 4-5 7 7"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
  share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4m-7.6 6.8 7.6 4.4"/>',
  resize: '<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/>',
  profile: '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="12" cy="9.3" r="2.65"/><path d="M7.5 17a4.5 4.5 0 0 1 9 0"/>',
  upload: '<path d="M12 15V4m-4 4 4-4 4 4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
};

const linkedin = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.45 2H3.55C2.69 2 2 2.67 2 3.5v17c0 .83.69 1.5 1.55 1.5h16.9c.86 0 1.55-.67 1.55-1.5v-17c0-.83-.69-1.5-1.55-1.5ZM8 19H5V9.5h3V19ZM6.5 8.2a1.73 1.73 0 1 1 0-3.46 1.73 1.73 0 0 1 0 3.46ZM19 19h-3v-4.62c0-1.1-.02-2.52-1.55-2.52-1.55 0-1.79 1.21-1.79 2.44V19h-3V9.5h2.88v1.3h.04c.4-.75 1.38-1.55 2.84-1.55 3.04 0 3.58 2 3.58 4.59V19Z"/></svg>';
const brands = { discord, facebook, github, instagram, linkedin, telegram, tiktok, whatsapp, x, youtube };

export function icon(name) {
  return brands[name] ?? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
}

export function mountIcons(root) {
  for (const element of root.querySelectorAll('[data-icon]')) {
    element.setAttribute('aria-hidden', 'true');
    element.innerHTML = icon(element.dataset.icon);
  }
}
