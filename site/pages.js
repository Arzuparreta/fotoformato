import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { presets } from '../src/presets.js';

const origin = 'https://fotoformato.com';
const github = presets.find(({ id }) => id === 'github');
const template = new URL('./page.html', import.meta.url);

const pages = [
  {
    path: '/',
    heading: 'Prepara tu foto para subirla',
    description: 'Convierte, comprime o ajusta una foto para tu perfil. Elige el formato y el peso máximo en tu navegador.',
    intro: 'Cambia el formato, reduce el peso o ajusta una foto de perfil.',
    action: 'Preparar foto',
    help: '<h2>Formatos compatibles</h2><p>Puedes abrir fotos HEIC, HEIF, JPG, PNG, WebP, AVIF, GIF, BMP y TIFF de hasta 50 MB. Elige el formato que admite la web donde vas a subirla.</p>',
  },
  {
    path: '/heic-a-jpg/',
    name: 'HEIC a JPG',
    heading: 'Convertir HEIC a JPG',
    description: 'Convierte una foto HEIC o HEIF del iPhone a JPG. Si te piden un peso máximo, puedes ajustarlo en la misma conversión.',
    intro: 'Convierte una foto del iPhone a JPG. Puedes fijar el peso máximo en la misma conversión.',
    action: 'Convertir a JPG',
    format: 'jpeg',
    openSize: true,
    help: '<h2>Si el JPG pesa demasiado</h2><p>Vuelve a elegir la foto HEIC original y fija el límite que pide el formulario. Si solo te piden JPG, deja el peso vacío. En el iPhone puedes escoger una foto de tu fototeca o un archivo guardado en Archivos.</p>',
  },
  {
    path: '/comprimir-imagen/',
    name: 'Comprimir imagen',
    heading: 'Comprimir una imagen a un peso máximo',
    description: 'Reduce una foto a menos de 1 MB o fija el límite que te pide un formulario. Elige el formato y comprueba el peso antes de descargar.',
    intro: 'Elige el límite que te pide el formulario. Funciona con JPG, PNG y fotos HEIC del iPhone.',
    action: 'Comprimir imagen',
    openSize: true,
    help: '<h2>Cómo dejar una foto en menos de 1 MB</h2><p>Elige tu foto y pulsa «Menos de 1 MB». Si el formulario también exige JPG, selecciónalo en «Cambiar formato». La herramienta ajusta la calidad y, si hace falta, reduce las dimensiones. Verás el formato y el peso del resultado antes de descargarlo.</p>',
  },
  {
    path: '/foto-perfil/github/',
    name: 'Foto para GitHub',
    heading: 'Ajustar una foto para el perfil de GitHub',
    description: 'Recorta tu foto para GitHub y descarga una copia cuadrada de hasta 500 × 500 px y menos de 1 MB. Puedes empezar con un HEIC del iPhone.',
    intro: 'Ajusta el encuadre con la guía circular. La foto quedará cuadrada, con un máximo de 500 × 500 px y menos de 1 MB.',
    action: 'Preparar para GitHub',
    preset: 'github',
    help: `<h2>Tamaño y formato de la foto de GitHub</h2>
      <p>GitHub admite JPG, PNG o GIF de menos de 1 MB y con ambos lados por debajo de 3000 px. Recomienda alrededor de 500 × 500 px. Si partes de un HEIC, la herramienta lo convierte a un formato compatible.</p>
      <p><a href="${github.help}">Consultar los requisitos de GitHub</a></p>`,
  },
];

const entries = new Map(
  pages.map((page) => [fileURLToPath(new URL(`..${page.path}index.html`, import.meta.url)), page]),
);

export const pageEntries = [...entries.keys()];

export function sitePages() {
  return {
    name: 'site-pages',
    transformIndexHtml: {
      order: 'pre',
      handler(html, { filename }) {
        const page = entries.get(filename);
        if (!page) return html;
        const root = '../'.repeat(page.path.split('/').filter(Boolean).length) || './';
        const links = pages.filter(({ name }) => name).map(({ path, name }) => {
          const current = path === page.path ? ' aria-current="page"' : '';
          return `<a href="${root}${path.slice(1)}"${current}>${name}</a>`;
        });
        const values = {
          ...page,
          root,
          title: `${page.heading} | FotoFormato`,
          canonical: origin + page.path,
          links: links.join('\n        '),
          format: page.format ?? '',
          preset: page.preset ?? '',
          sizeOpen: page.openSize ? 'open' : '',
          formatHidden: page.format ? 'hidden' : '',
          profileHidden: page.format || page.preset ? 'hidden' : '',
          uploadLink: page.preset === github.id
            ? `<a id="upload-settings" href="${github.upload}" hidden>Ir a los ajustes de GitHub</a>` : '',
          siteName: page.path === '/' ? `<script type="application/ld+json">${JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: 'FotoFormato',
            url: origin + '/',
          })}</script>` : '',
        };
        return readFileSync(template, 'utf8').replace(/{{(\w+)}}/g, (_, key) => values[key]);
      },
    },
    generateBundle() {
      const urls = pages.map(({ path }) => `  <url><loc>${origin}${path}</loc></url>`);
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
          ...urls,
          '</urlset>',
          '',
        ].join('\n'),
      });
    },
  };
}
