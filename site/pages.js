import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { presets } from '../src/presets.js';
import { WEBSITE_ID } from '../src/telemetry.js';
import { translate } from '../src/i18n.js';
import { guides } from './content.js';

const origin = 'https://fotoformato.com';
const github = presets.find(({ id }) => id === 'github');
const template = new URL('./page.html', import.meta.url);
const plainTemplate = new URL('./page-plain.html', import.meta.url);

const escapeHtml = (value) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

// Every page is in Spanish unless it sets `lang`. Portuguese pages set
// `alternate` to their Spanish equivalent (hreflang), when there is one.
const languages = {
  es: {
    htmlLang: 'es', locale: 'es_ES', home: '/', homeName: 'Inicio', currency: 'EUR',
    faqTitle: 'Preguntas frecuentes', relatedLabel: 'Atajos relacionados', name: 'Español',
    nav: [
      ['/comprimir-imagen/', 'Comprimir', ['/comprimir-imagen']],
      ['/heic-a-jpg/', 'HEIC a JPG', ['/heic-a-jpg/']],
      ['/foto-a-pdf/', 'Foto a PDF', ['/foto-a-pdf/', '/heic-a-pdf/']],
      ['/redimensionar-imagen/', 'Redimensionar', ['/redimensionar-imagen/']],
      ['/foto-carnet/', 'Foto carnet', ['/foto-carnet/', '/foto-3x4/', '/foto-visa-estados-unidos/']],
      ['/foto-perfil/whatsapp/', 'Perfil', ['/foto-perfil/']],
    ],
  },
  pt: {
    htmlLang: 'pt-BR', locale: 'pt_BR', home: '/pt/', homeName: 'Início', currency: 'BRL',
    faqTitle: 'Perguntas frequentes', relatedLabel: 'Atalhos relacionados', name: 'Português',
    nav: [
      ['/pt/comprimir-imagem/', 'Comprimir', ['/pt/comprimir-imagem']],
      ['/pt/converter-heic-para-jpg/', 'HEIC para JPG', ['/pt/converter-heic-para-jpg/']],
      ['/pt/foto-para-pdf/', 'Foto para PDF', ['/pt/foto-para-pdf/']],
      ['/pt/foto-3x4/', 'Foto 3x4', ['/pt/foto-3x4/']],
      ['/pt/foto-perfil-whatsapp/', 'WhatsApp', ['/pt/foto-perfil-whatsapp/']],
    ],
  },
};

const privacyContent = `
  <h2>1. Qué hace FotoFormato</h2>
  <p>FotoFormato convierte, comprime y ajusta una foto para subirla a otro sitio. Todo el
  procesamiento ocurre en tu navegador. No enviamos, almacenamos ni podemos ver tus imágenes,
  sus metadatos o los nombres de tus archivos.</p>

  <h2>2. Registros del servidor</h2>
  <p>Nuestro servidor guarda un registro técnico de cada petición: dirección IP, fecha y hora,
  página solicitada, navegador y código de respuesta. Lo usamos para garantizar la seguridad y
  calcular estadísticas agregadas de tráfico. Estos registros se conservan un máximo de 90 días.</p>

  <h2>3. Analítica de tráfico</h2>
  <p>Usamos Umami, una herramienta de analítica alojada en nuestro propio servidor. No usa cookies
  ni guarda información en tu dispositivo. Recoge la página visitada, la página de origen, el tipo
  de dispositivo y navegador, el idioma y el país o región aproximada. La dirección IP no se
  almacena: se usa únicamente para crear un identificador de sesión con hash y para aproximar la
  ubicación por país.</p>
  <p>También registramos eventos de uso anónimos (elegir una foto, exportarla, descargarla o
  cambiar el ajuste de perfil) y métricas de rendimiento. Estos eventos no incluyen nunca el
  contenido de la imagen, los nombres de archivo ni tamaños exactos.</p>

  <h2>4. Base jurídica</h2>
  <p>El interés legítimo de operar y mejorar el servicio (artículo 6.1.f del RGPD) ampara el
  registro técnico del servidor. La analítica, al ser anónima y no usar cookies, se basa en el
  mismo interés y no permite identificarte.</p>

  <h2>5. No compartimos tus datos</h2>
  <p>No vendemos ni cedemos datos a terceros. No utilizamos publicidad ni píxeles de seguimiento
  de terceros.</p>

  <h2>6. Tus derechos</h2>
  <p>Puedes solicitar el acceso, la rectificación, la supresión, la limitación o la oposición al
  tratamiento de tus datos personales, así como la portabilidad, dirigiéndote al responsable del
  tratamiento. Tienes derecho a reclamar ante la autoridad de control de protección de datos.</p>

  <h2>7. Contacto</h2>
  <p>Para cualquier cuestión sobre esta política o el ejercicio de tus derechos, escribe a
  <a href="mailto:rubenpenarubio02@gmail.com">rubenpenarubio02@gmail.com</a>.</p>
`;

const pages = [
  {
    path: '/',
    title: 'Comprimir y convertir imágenes online gratis | FotoFormato',
    heading: 'Comprimir y convertir fotos',
    description: 'Comprime imágenes a un peso exacto en KB o MB, convierte fotos del iPhone a JPG o recorta tu foto de perfil. Online, gratis y sin subir archivos.',
    action: 'Preparar foto',
    ticket: ['JPG · PNG · HEIC', 'Lista para subir'],
    related: ['/comprimir-imagen-100-kb/', '/comprimir-imagen-200-kb/', '/heic-a-jpg/', '/foto-a-pdf/', '/redimensionar-imagen/', '/foto-carnet/', '/foto-perfil/whatsapp/'],
  },
  {
    path: '/heic-a-jpg/',
    name: 'HEIC a JPG',
    shortName: 'HEIC a JPG',
    footerName: 'HEIC a JPG',
    title: 'Convertir HEIC a JPG online gratis (sin subir fotos)',
    heading: 'Convertir HEIC a JPG',
    description: 'Convierte fotos HEIC o HEIF del iPhone a JPG online y gratis sin subir archivos. También puedes reducir el peso de la foto en el mismo paso.',
    action: 'Convertir a JPG',
    ticket: ['HEIC', 'JPG'],
    format: 'jpeg',
    related: ['/heic-a-pdf/', '/comprimir-imagen-200-kb/', '/comprimir-imagen-1-mb/'],
  },
  {
    path: '/redimensionar-imagen/',
    name: 'Redimensionar imagen',
    shortName: 'Redimensionar',
    footerName: 'Redimensionar',
    title: 'Redimensionar imagen online gratis (px o %, sin subirla)',
    heading: 'Cambiar tamaño de imagen',
    description: 'Cambia el tamaño de una foto en píxeles o en porcentaje, con o sin mantener la proporción, sin deformarla y sin subirla. JPG, PNG, WebP y HEIC del iPhone.',
    action: 'Cambiar tamaño',
    ticket: ['JPG · PNG · HEIC', 'Ancho × alto en px'],
    resize: true,
    related: ['/comprimir-imagen/', '/foto-perfil/whatsapp/'],
  },
  {
    path: '/foto-a-pdf/',
    name: 'Foto a PDF',
    shortName: 'Foto a PDF',
    footerName: 'Foto a PDF',
    title: 'Convertir foto a PDF online gratis (JPG, PNG, HEIC)',
    heading: 'Convertir foto a PDF',
    description: 'Convierte una foto JPG, PNG o HEIC en un PDF A4 o Carta online y gratis, sin subir archivos. Puedes fijar un peso máximo en KB o MB en el mismo paso.',
    action: 'Convertir a PDF',
    ticket: ['JPG · PNG · HEIC', 'PDF'],
    format: 'pdf',
    related: ['/heic-a-pdf/', '/comprimir-imagen-1-mb/', '/comprimir-imagen-500-kb/'],
  },
  {
    path: '/heic-a-pdf/',
    name: 'HEIC a PDF',
    shortName: 'HEIC a PDF',
    footerName: 'HEIC a PDF',
    title: 'Convertir HEIC a PDF online gratis (fotos del iPhone)',
    heading: 'Convertir HEIC a PDF',
    description: 'Convierte fotos HEIC del iPhone en un PDF A4 o Carta online y gratis, sin subir archivos ni instalar nada. También puedes limitar el peso del PDF.',
    action: 'Convertir a PDF',
    ticket: ['HEIC', 'PDF'],
    format: 'pdf',
    related: ['/foto-a-pdf/', '/heic-a-jpg/'],
  },
  {
    path: '/comprimir-imagen/',
    name: 'Comprimir imagen',
    shortName: 'Comprimir',
    footerName: 'Comprimir',
    title: 'Comprimir imagen online gratis al peso exacto (KB / MB)',
    heading: 'Comprimir imagen',
    description: 'Reduce el peso de una foto JPG, PNG o del iPhone a los KB o MB exactos que pide tu formulario. Gratis, online y sin subir archivos a servidores.',
    action: 'Comprimir foto',
    ticket: ['JPG · PNG · HEIC', 'Peso exacto'],
    related: ['/comprimir-imagen-50-kb/', '/comprimir-imagen-100-kb/', '/comprimir-imagen-200-kb/', '/comprimir-imagen-500-kb/', '/comprimir-imagen-1-mb/', '/comprimir-imagen-2-mb/'],
  },
  {
    path: '/comprimir-imagen-50-kb/',
    name: 'Comprimir a 50 KB',
    shortName: '50 KB',
    footerName: '50 KB',
    title: 'Comprimir imagen a 50 KB online gratis (JPG, PNG, HEIC)',
    heading: 'Comprimir a 50 KB',
    description: 'Reduce una foto a 50 KB o menos online y gratis, sin subirla a ningún servidor. Ideal para fotos tipo carnet y firmas en formularios con límite estricto.',
    action: 'Comprimir a 50 KB',
    ticket: ['JPG · PNG · HEIC', 'Máx. 50 KB'],
    limit: 50,
    unit: 'KB',
    related: ['/comprimir-imagen-100-kb/', '/comprimir-imagen-200-kb/', '/comprimir-imagen-500-kb/'],
  },
  {
    path: '/comprimir-imagen-100-kb/',
    name: 'Comprimir a 100 KB',
    shortName: '100 KB',
    footerName: '100 KB',
    title: 'Comprimir imagen a 100 KB online gratis (JPG, PNG, HEIC)',
    heading: 'Comprimir a 100 KB',
    description: 'Reduce una foto a 100 KB o menos online y gratis sin subir archivos. Compatible con fotos del iPhone, JPG y PNG para trámites y formularios.',
    action: 'Comprimir a 100 KB',
    ticket: ['JPG · PNG · HEIC', 'Máx. 100 KB'],
    limit: 100,
    unit: 'KB',
    related: ['/comprimir-imagen-50-kb/', '/comprimir-imagen-200-kb/', '/comprimir-imagen-500-kb/'],
  },
  {
    path: '/comprimir-imagen-200-kb/',
    name: 'Comprimir a 200 KB',
    shortName: '200 KB',
    footerName: '200 KB',
    title: 'Comprimir imagen a 200 KB online gratis (JPG, PNG, HEIC)',
    heading: 'Comprimir a 200 KB',
    description: 'Reduce una imagen a 200 KB o menos online y gratis sin subir fotos. Convierte fotos del iPhone a JPG y ajusta el peso en un solo paso.',
    action: 'Comprimir a 200 KB',
    ticket: ['JPG · PNG · HEIC', 'Máx. 200 KB'],
    limit: 200,
    unit: 'KB',
    related: ['/comprimir-imagen-100-kb/', '/comprimir-imagen-500-kb/', '/heic-a-jpg/'],
  },
  {
    path: '/comprimir-imagen-500-kb/',
    name: 'Comprimir a 500 KB',
    shortName: '500 KB',
    footerName: '500 KB',
    title: 'Comprimir imagen a 500 KB online gratis (JPG, PNG, HEIC)',
    heading: 'Comprimir a 500 KB',
    description: 'Comprime una foto a 500 KB o menos online y gratis manteniendo buena nitidez. Acepta fotos del iPhone, JPG, PNG y WebP directamente en tu dispositivo.',
    action: 'Comprimir a 500 KB',
    ticket: ['JPG · PNG · HEIC', 'Máx. 500 KB'],
    limit: 500,
    unit: 'KB',
    related: ['/comprimir-imagen-200-kb/', '/comprimir-imagen-1-mb/', '/comprimir-imagen-2-mb/'],
  },
  {
    path: '/comprimir-imagen-1-mb/',
    name: 'Menos de 1 MB',
    shortName: '< 1 MB',
    footerName: 'Menos de 1 MB',
    title: 'Comprimir imagen a menos de 1 MB online gratis',
    heading: 'Comprimir a menos de 1 MB',
    description: 'Deja tu foto por debajo de 1 MB online y gratis en tu dispositivo. Convierte fotos del iPhone a JPG y reduce el peso en un solo paso.',
    action: 'Comprimir a menos de 1 MB',
    ticket: ['JPG · PNG · HEIC', 'Menos de 1 MB'],
    limit: 1,
    unit: 'MB',
    strictMb: true,
    related: ['/comprimir-imagen-200-kb/', '/comprimir-imagen-500-kb/', '/comprimir-imagen-2-mb/'],
  },
  {
    path: '/comprimir-imagen-2-mb/',
    name: 'Comprimir a 2 MB',
    shortName: '2 MB',
    footerName: '2 MB',
    title: 'Comprimir imagen a 2 MB online gratis (JPG, PNG, HEIC)',
    heading: 'Comprimir a 2 MB',
    description: 'Deja una foto en 2 MB o menos online y gratis conservando su resolución. Convierte fotos del iPhone a JPG y reduce el peso sin subir archivos.',
    action: 'Comprimir a 2 MB',
    ticket: ['JPG · PNG · HEIC', 'Máx. 2 MB'],
    limit: 2,
    unit: 'MB',
    related: ['/comprimir-imagen-1-mb/', '/comprimir-imagen-500-kb/', '/heic-a-jpg/'],
  },
  {
    path: '/foto-perfil/github/',
    name: 'Foto para GitHub',
    shortName: 'GitHub',
    footerName: 'GitHub',
    title: 'Foto de perfil GitHub: recortar 500×500 online gratis',
    heading: 'Foto de perfil · GitHub',
    description: 'Recorta tu foto de perfil para GitHub en formato cuadrado (hasta 500 × 500 px y menos de 1 MB) con guía circular. Online, gratis y sin subir archivos.',
    action: 'Preparar para GitHub',
    ticket: ['Tu foto', '500 × 500 px'],
    preset: 'github',
    related: ['/foto-perfil/linkedin/'],
  },
  {
    path: '/foto-perfil/linkedin/',
    name: 'Foto para LinkedIn',
    shortName: 'LinkedIn',
    footerName: 'LinkedIn',
    title: 'Foto de perfil LinkedIn: recortar 400×400 online gratis',
    heading: 'Foto de perfil · LinkedIn',
    description: 'Recorta y ajusta tu foto de perfil de LinkedIn a 400 × 400 px con guía circular. Online, gratis, sin subir archivos y compatible con fotos del iPhone.',
    action: 'Preparar para LinkedIn',
    ticket: ['Tu foto', '400 × 400 px'],
    preset: 'linkedin',
    related: ['/foto-perfil/github/', '/foto-perfil/whatsapp/'],
  },
  {
    path: '/foto-perfil/whatsapp/',
    name: 'Foto para WhatsApp',
    shortName: 'WhatsApp',
    footerName: 'WhatsApp',
    title: 'Foto de perfil WhatsApp online gratis: completa sin recortar',
    heading: 'Foto de perfil · WhatsApp',
    description: 'Ajusta tu foto de perfil de WhatsApp sin que se corte: la foto entera en un cuadrado de 640 × 640 px con fondo difuminado, blanco o negro. Gratis y sin subirla.',
    action: 'Preparar para WhatsApp',
    ticket: ['Tu foto', 'Completa · 640 × 640 px'],
    preset: 'whatsapp',
    whole: true,
    related: ['/foto-perfil/linkedin/', '/redimensionar-imagen/'],
  },
  {
    path: '/foto-visa-estados-unidos/',
    name: 'Foto para visa de EE. UU.',
    shortName: 'Visa EE. UU.',
    footerName: 'Visa EE. UU.',
    title: 'Foto para visa de Estados Unidos online gratis (DS-160)',
    heading: 'Foto para visa de Estados Unidos',
    description: 'Prepara la foto digital del DS-160: cuadrada de 600 a 1200 px, JPG y máximo 240 KB, con guía para la cara y lámina para imprimir. Gratis y sin subir archivos.',
    action: 'Preparar foto para la visa',
    ticket: ['Tu foto', '600–1200 px · 240 KB'],
    preset: 'visa-us',
    related: ['/foto-carnet/', '/foto-3x4/'],
  },
  {
    path: '/foto-carnet/',
    name: 'Foto carnet 26 × 32 mm',
    shortName: 'Foto carnet',
    footerName: 'Foto carnet',
    title: 'Foto carnet online gratis: 26×32 mm para DNI e imprimir',
    heading: 'Foto carnet 26 × 32 mm',
    description: 'Recorta tu foto a 26 × 32 mm, el tamaño del DNI, y descarga una lámina de 10 × 15 cm con 12 copias para imprimir. Online, gratis y sin subir la foto.',
    action: 'Preparar foto carnet',
    ticket: ['Tu foto', '26 × 32 mm'],
    preset: 'carnet-es',
    related: ['/foto-3x4/', '/foto-visa-estados-unidos/'],
  },
  {
    path: '/foto-3x4/',
    name: 'Foto 3 × 4 cm',
    shortName: 'Foto 3x4',
    footerName: 'Foto 3x4',
    title: 'Foto 3x4 online gratis: recorta e imprime en 10×15',
    heading: 'Foto 3 × 4 cm',
    description: 'Recorta tu foto a 3 × 4 cm (354 × 472 px) y descarga una lámina de 10 × 15 cm con 8 copias lista para imprimir. Online, gratis y sin subir la foto.',
    action: 'Preparar foto 3x4',
    ticket: ['Tu foto', '3 × 4 cm'],
    preset: 'foto-3x4',
    related: ['/foto-carnet/', '/foto-visa-estados-unidos/'],
  },
  {
    path: '/pt/',
    lang: 'pt',
    alternate: '/',
    title: 'Comprimir e converter imagem online grátis | FotoFormato',
    heading: 'Comprimir e converter fotos',
    description: 'Reduza o tamanho de uma foto para os KB exatos, converta HEIC do iPhone para JPG ou PDF e faça foto 3x4. Online, grátis e sem enviar arquivos.',
    action: 'Preparar foto',
    ticket: ['JPG · PNG · HEIC', 'Pronta para enviar'],
    related: ['/pt/comprimir-imagem-70-kb/', '/pt/converter-heic-para-jpg/', '/pt/foto-para-pdf/', '/pt/foto-3x4/', '/pt/foto-perfil-whatsapp/'],
  },
  {
    path: '/pt/comprimir-imagem/',
    lang: 'pt',
    alternate: '/comprimir-imagen/',
    name: 'Reduzir tamanho de foto',
    shortName: 'Comprimir',
    footerName: 'Comprimir',
    title: 'Reduzir tamanho de foto online grátis (KB ou MB exato)',
    heading: 'Reduzir o tamanho da foto',
    description: 'Reduza o tamanho de uma foto JPG, PNG ou do iPhone para os KB ou MB exatos que o formulário pede. Grátis, online e sem enviar a foto para servidores.',
    action: 'Comprimir foto',
    ticket: ['JPG · PNG · HEIC', 'Tamanho exato'],
    related: ['/pt/comprimir-imagem-70-kb/', '/pt/foto-para-pdf/', '/pt/foto-perfil-whatsapp/'],
  },
  {
    path: '/pt/comprimir-imagem-70-kb/',
    lang: 'pt',
    name: 'Comprimir para 70 KB',
    shortName: '70 KB',
    footerName: '70 KB',
    title: 'Comprimir imagem para 70 KB online grátis (JPG, PNG, HEIC)',
    heading: 'Comprimir imagem para 70 KB',
    description: 'Deixe sua foto com até 70 KB (como pede o Currículo Lattes) online e grátis, sem enviar arquivos. Converte HEIC do iPhone para JPG em um só passo.',
    action: 'Comprimir para 70 KB',
    ticket: ['JPG · PNG · HEIC', 'Máx. 70 KB'],
    limit: 70,
    unit: 'KB',
    related: ['/pt/comprimir-imagem/', '/pt/foto-3x4/'],
  },
  {
    path: '/pt/converter-heic-para-jpg/',
    lang: 'pt',
    alternate: '/heic-a-jpg/',
    name: 'HEIC para JPG',
    shortName: 'HEIC para JPG',
    footerName: 'HEIC para JPG',
    title: 'Converter HEIC para JPG online grátis (sem enviar fotos)',
    heading: 'Converter HEIC para JPG',
    description: 'Converta fotos HEIC ou HEIF do iPhone para JPG online e grátis, sem enviar arquivos. Você também pode reduzir o tamanho da foto no mesmo passo.',
    action: 'Converter para JPG',
    ticket: ['HEIC', 'JPG'],
    format: 'jpeg',
    related: ['/pt/foto-para-pdf/', '/pt/comprimir-imagem-70-kb/'],
  },
  {
    path: '/pt/foto-para-pdf/',
    lang: 'pt',
    alternate: '/foto-a-pdf/',
    name: 'Foto para PDF',
    shortName: 'Foto para PDF',
    footerName: 'Foto para PDF',
    title: 'Converter foto para PDF online grátis (JPG, PNG, HEIC)',
    heading: 'Converter foto para PDF',
    description: 'Transforme uma ou várias fotos JPG, PNG ou HEIC em PDF A4 ou Carta online e grátis, sem enviar arquivos. Dá para fixar um tamanho máximo em KB ou MB.',
    action: 'Converter para PDF',
    ticket: ['JPG · PNG · HEIC', 'PDF'],
    format: 'pdf',
    related: ['/pt/converter-heic-para-jpg/', '/pt/comprimir-imagem/'],
  },
  {
    path: '/pt/foto-3x4/',
    lang: 'pt',
    alternate: '/foto-3x4/',
    name: 'Foto 3x4',
    shortName: 'Foto 3x4',
    footerName: 'Foto 3x4',
    title: 'Foto 3x4 online grátis: recorte e imprima em 10×15',
    heading: 'Foto 3x4',
    description: 'Recorte sua foto em 3 × 4 cm (354 × 472 px) e baixe uma folha 10 × 15 cm com 8 cópias pronta para imprimir. Online, grátis e sem enviar a foto.',
    action: 'Preparar foto 3x4',
    ticket: ['Sua foto', '3 × 4 cm'],
    preset: 'foto-3x4',
    related: ['/pt/comprimir-imagem-70-kb/', '/pt/foto-perfil-whatsapp/'],
  },
  {
    path: '/pt/foto-perfil-whatsapp/',
    lang: 'pt',
    alternate: '/foto-perfil/whatsapp/',
    name: 'Foto de perfil do WhatsApp',
    shortName: 'WhatsApp',
    footerName: 'WhatsApp',
    title: 'Foto de perfil do WhatsApp online grátis, sem cortar',
    heading: 'Foto de perfil do WhatsApp',
    description: 'Ajuste a foto de perfil do WhatsApp sem cortar: a foto inteira em um quadrado de 640 × 640 px com fundo desfocado, branco ou preto. Grátis e sem enviá-la.',
    action: 'Preparar para WhatsApp',
    ticket: ['Sua foto', 'Inteira · 640 × 640 px'],
    preset: 'whatsapp',
    whole: true,
    related: ['/pt/foto-3x4/', '/pt/comprimir-imagem/'],
  },
  {
    path: '/privacidad/',
    title: 'Política de privacidad | FotoFormato',
    heading: 'Política de privacidad',
    description: 'Cómo trata FotoFormato tus datos: las fotos se procesan en tu dispositivo y la analítica es anónima y sin cookies.',
    plain: true,
    noindex: true,
    content: privacyContent,
  },
];

for (const page of pages) {
  page.lang ??= 'es';
  if (!page.plain) page.guide = guides[page.path] ?? null;
}

const pagesByPath = new Map(pages.map((page) => [page.path, page]));

// Language versions of the same page: { es: '/foto-3x4/', pt: '/pt/foto-3x4/' }.
for (const page of pages) {
  if (!page.alternate) continue;
  const spanish = pagesByPath.get(page.alternate);
  if (!spanish) throw new Error(`${page.path}: alternate ${page.alternate} does not exist`);
  const versions = { es: spanish.path, [page.lang]: page.path };
  page.versions = versions;
  spanish.versions = { ...spanish.versions, ...versions };
}

const relativeHref = (root, path) => (path === '/' ? root : `${root}${path.slice(1)}`);

function renderAlternates(page) {
  if (!page.versions) return '';
  const links = Object.entries(page.versions).map(([lang, path]) => (
    `<link rel="alternate" hreflang="${languages[lang].htmlLang}" href="${origin}${path}">`
  ));
  links.push(`<link rel="alternate" hreflang="x-default" href="${origin}${page.versions.es}">`);
  return links.join('\n    ');
}

// Footer link to the same page in the other language, or to its home page.
function renderLanguageLink(page, root) {
  const other = page.lang === 'es' ? 'pt' : 'es';
  const path = page.versions?.[other] ?? languages[other].home;
  const { htmlLang, name } = languages[other];
  return `<a href="${relativeHref(root, path)}" hreflang="${htmlLang}" lang="${htmlLang}">${name}</a>`;
}

// Spanish template text → page language (static HTML, read by search engines).
function translateTemplate(html) {
  return html
    .replace(/>([^<>]+)</g, (_, text) => `>${translate(text)}<`)
    .replace(/\b(aria-label|placeholder|alt|content)="([^"{}]*)"/g, (_, name, value) => `${name}="${escapeHtml(translate(value))}"`);
}

const rootLinks = (html, root) => html.replace(/href="\/([^"]*)"/g, (_, rest) => `href="${root}${rest}"`);

function renderGuide(page, root) {
  const { guide } = page;
  if (!guide) return '';
  const sections = guide.sections.map(({ title, body }) => `<section class="guide-section">
          <h2>${escapeHtml(title)}</h2>
          ${rootLinks(body, root)}
        </section>`);
  const faqs = guide.faqs?.length ? `<section class="guide-section guide-faq">
          <h2>${languages[page.lang].faqTitle}</h2>
          ${guide.faqs.map(({ q, a }) => `<details class="faq-item"><summary>${escapeHtml(q)}</summary><p>${escapeHtml(a)}</p></details>`).join('\n          ')}
        </section>` : '';
  return `<article class="ff-container-narrow page-guide" id="guide">
        ${[...sections, faqs].join('\n        ')}
      </article>`;
}

function renderRelatedTools(page, root) {
  if (!page.related?.length) return '';
  const chips = page.related
    .map((targetPath) => pagesByPath.get(targetPath))
    .filter(Boolean)
    .map((target) => {
      const label = target.shortName ?? target.name;
      return `<a class="ff-chip-link" href="${relativeHref(root, target.path)}">${escapeHtml(label)}</a>`;
    })
    .join('\n          ');
  return `<nav class="quick-links" id="quick-links" aria-label="${languages[page.lang].relatedLabel}">
          ${chips}
        </nav>`;
}

function renderNavLinks(page, root) {
  return languages[page.lang].nav
    .map(([targetPath, label, prefixes]) => {
      const current = page.path === targetPath ? ' aria-current="page"' : '';
      const list = Array.isArray(prefixes) ? prefixes : [prefixes];
      const active = list.some((prefix) => page.path.startsWith(prefix)) ? ' data-active="true"' : '';
      return `<a href="${root}${targetPath.slice(1)}"${current}${active}>${label}</a>`;
    })
    .join('\n          ');
}

function renderStructuredData(page, canonical) {
  if (page.noindex) return '';
  const language = languages[page.lang];
  const isHome = page.path === language.home;
  const graph = [];
  if (isHome) {
    graph.push({
      '@type': 'WebSite',
      name: 'FotoFormato',
      alternateName: 'Foto Formato',
      url: canonical,
      inLanguage: language.htmlLang,
    }, {
      '@type': 'Organization',
      name: 'FotoFormato',
      url: `${origin}/`,
      logo: `${origin}/logo.png`,
    });
  } else {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: language.homeName,
          item: `${origin}${language.home}`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: page.name ?? page.heading,
          item: canonical,
        },
      ],
    });
  }

  graph.push({
    '@type': ['WebApplication', 'SoftwareApplication'],
    name: isHome ? 'FotoFormato' : `${page.name ?? page.heading} — FotoFormato`,
    url: canonical,
    description: page.description,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript and HTML5 Canvas',
    inLanguage: language.htmlLang,
    isAccessibleForFree: true,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: language.currency,
    },
  });

  if (page.guide?.faqs?.length) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: page.guide.faqs.map(({ q, a }) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a },
      })),
    });
  }

  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })
    .replace(/</g, '\\u003c');
  return `<script type="application/ld+json">${json}</script>`;
}

const entries = new Map(
  pages.map((page) => [fileURLToPath(new URL(`..${page.path}index.html`, import.meta.url)), page]),
);

export const pageEntries = [...entries.keys()];
export const sitePageDefinitions = pages;

export function sitePages() {
  return {
    name: 'site-pages',
    transformIndexHtml: {
      order: 'pre',
      handler(html, { filename }) {
        const page = entries.get(filename);
        if (!page) return html;
        const root = '../'.repeat(page.path.split('/').filter(Boolean).length) || './';
        const language = languages[page.lang];
        const links = pages.filter(({ footerName, name, lang }) => (footerName || name) && lang === page.lang).map((item) => {
          const current = item.path === page.path ? ' aria-current="page"' : '';
          return `<a href="${root}${item.path.slice(1)}"${current}>${escapeHtml(item.footerName ?? item.name)}</a>`;
        });
        const title = page.title ?? `${page.heading} | FotoFormato`;
        const canonical = origin + page.path;
        const isPresetPage = Boolean(page.preset);
        const tr = (text) => (page.lang === 'es' ? text : translate(text));
        // On the resize page the weight limit is secondary: it starts collapsed.
        const sizeCollapsed = isPresetPage || page.resize;
        const values = {
          ...page,
          root,
          home: relativeHref(root, language.home),
          htmlLang: language.htmlLang,
          locale: language.locale,
          alternates: renderAlternates(page),
          languageLink: renderLanguageLink(page, root),
          websiteId: WEBSITE_ID,
          title,
          titleAttr: escapeHtml(title),
          descriptionAttr: escapeHtml(page.description),
          canonical,
          navLinks: renderNavLinks(page, root),
          links: links.join('\n          '),
          relatedTools: renderRelatedTools(page, root),
          guide: renderGuide(page, root),
          ticketFrom: escapeHtml(page.ticket?.[0] ?? ''),
          ticketTo: escapeHtml(page.ticket?.[1] ?? ''),
          structuredData: renderStructuredData(page, canonical),
          format: page.format ?? '',
          preset: page.preset ?? '',
          limit: page.limit ? String(page.limit) : '',
          unit: page.unit ?? '',
          strictMb: page.strictMb ? 'true' : '',
          sizeOpen: sizeCollapsed ? '' : 'open',
          sizeAlwaysOpen: sizeCollapsed ? 'false' : 'true',
          sizeDisclosureClass: sizeCollapsed ? 'ff-disclosure inspector-disclosure' : 'inspector-section-open',
          sizeHeading: tr(isPresetPage ? 'Límite de peso' : 'Peso máximo'),
          sizeSummaryHidden: sizeCollapsed ? '' : 'hidden',
          resizeOpen: page.resize ? 'open' : '',
          whole: page.whole ? 'true' : '',
          profileHidden: page.format || page.preset ? 'hidden' : '',
          uploadLink: page.preset === github.id
            ? `<a id="upload-settings" class="ff-btn ff-btn-secondary ff-btn-sm upload-link" href="${github.upload}" hidden>Ir a los ajustes de GitHub</a>` : '',
        };
        const source = readFileSync(page.plain ? plainTemplate : template, 'utf8');
        const localized = page.lang === 'es' ? source : translateTemplate(source);
        return localized.replace(/{{(\w+)}}/g, (_, key) => values[key] ?? '');
      },
    },
    generateBundle() {
      const urls = pages
        .filter(({ noindex }) => !noindex)
        .map(({ path }) => `  <url><loc>${origin}${path}</loc></url>`);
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
