import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { presets } from '../src/presets.js';
import { WEBSITE_ID } from '../src/telemetry.js';

const origin = 'https://fotoformato.com';
const github = presets.find(({ id }) => id === 'github');
const linkedin = presets.find(({ id }) => id === 'linkedin');
const template = new URL('./page.html', import.meta.url);
const plainTemplate = new URL('./page-plain.html', import.meta.url);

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
    help: (root) => `<h2>Cómo reducir el peso de una foto sin pasarte del límite</h2>
      <p>Escribe el máximo que exige el formulario o usa un atajo rápido como <a href="${root}comprimir-imagen-100-kb/">100 KB</a>, <a href="${root}comprimir-imagen-200-kb/">200 KB</a>, <a href="${root}comprimir-imagen-500-kb/">500 KB</a> o <a href="${root}comprimir-imagen-1-mb/">menos de 1 MB</a>. Si el destino exige JPG, selecciónalo en «Cambiar formato» y verás el peso exacto antes de descargar.</p>`,
  },
  {
    path: '/comprimir-imagen-100-kb/',
    name: 'Comprimir a 100 KB',
    heading: 'Comprimir imagen a 100 KB',
    description: 'Reduce una foto a 100 KB o menos en tu navegador sin subir archivos. Compatible con JPG, PNG y fotos HEIC del iPhone.',
    intro: 'El límite ya está fijado en 100 KB. Elige tu foto en JPG, PNG o HEIC del iPhone y descárgala lista para subir.',
    action: 'Comprimir a 100 KB',
    openSize: true,
    limit: 100,
    unit: 'KB',
    help: (root) => `<h2>Cómo bajar una foto de varios MB a 100 KB</h2>
      <p>Muchos portales de trámites, oposiciones y solicitudes fijan un tope estricto de 100 KB. Para llegar sin que la imagen quede inutilizable, la herramienta reduce primero la calidad y, si hace falta, ajusta las dimensiones de forma automática. Si partes de un PNG pesado o un HEIC del iPhone, guardar como JPG suele conservar mejor la nitidez. Si el formulario te permite algo más de margen, también puedes <a href="${root}comprimir-imagen-200-kb/">comprimir a 200 KB</a>.</p>`,
  },
  {
    path: '/comprimir-imagen-200-kb/',
    name: 'Comprimir a 200 KB',
    heading: 'Comprimir imagen a 200 KB',
    description: 'Reduce una imagen a 200 KB o menos en un solo paso en tu navegador. Admite JPG, PNG y fotos HEIC del iPhone sin subirlas a ningún servidor.',
    intro: 'El límite ya viene fijado en 200 KB. Funciona con JPG, PNG y fotos HEIC del iPhone en una sola descarga.',
    action: 'Comprimir a 200 KB',
    openSize: true,
    limit: 200,
    unit: 'KB',
    help: (root) => `<h2>Fotos de hasta 200 KB para formularios y trámites</h2>
      <p>200 KB es uno de los topes más habituales en portales de empleo, matrículas y registros online. Aquí puedes convertir una foto HEIC del iPhone a JPG y ajustarla a 200 KB en el mismo paso, sin pasar por dos herramientas ni descargar archivos ZIP. Si necesitas otro tope, prueba <a href="${root}comprimir-imagen-100-kb/">100 KB</a>, <a href="${root}comprimir-imagen-500-kb/">500 KB</a> o el <a href="${root}comprimir-imagen/">compresor libre</a>.</p>`,
  },
  {
    path: '/comprimir-imagen-500-kb/',
    name: 'Comprimir a 500 KB',
    heading: 'Comprimir imagen a 500 KB',
    description: 'Comprime una foto a 500 KB o menos manteniendo buena nitidez. Acepta JPG, PNG y HEIC del iPhone directamente en tu navegador.',
    intro: 'El límite ya está fijado en 500 KB para mantener buena nitidez sin superar el máximo del formulario.',
    action: 'Comprimir a 500 KB',
    openSize: true,
    limit: 500,
    unit: 'KB',
    help: (root) => `<h2>Equilibrio entre nitidez y peso en 500 KB</h2>
      <p>Con un límite de 500 KB una fotografía conserva buen detalle para documentos, plataformas educativas o webs que rechazan archivos pesados de móvil. Antes de descargar verás el formato, las dimensiones en píxeles y el peso final confirmado. Si te piden otro límite, cambia el número arriba o pasa a <a href="${root}comprimir-imagen-200-kb/">200 KB</a> o <a href="${root}comprimir-imagen-1-mb/">menos de 1 MB</a>.</p>`,
  },
  {
    path: '/comprimir-imagen-1-mb/',
    name: 'Menos de 1 MB',
    heading: 'Comprimir imagen a menos de 1 MB',
    description: 'Deja una foto estrictamente por debajo de 1 MB en tu navegador. Convierte fotos HEIC del iPhone y comprueba el peso exacto antes de descargar.',
    intro: 'Tu foto quedará estrictamente por debajo de 1 MB (máximo 999.999 bytes). Si es un HEIC del iPhone, se convierte a JPG en el mismo paso.',
    action: 'Comprimir a menos de 1 MB',
    openSize: true,
    limit: 1,
    unit: 'MB',
    strictMb: true,
    help: (root) => `<h2>Por qué a veces fallan las fotos de «1 MB» exacto</h2>
      <p>Algunas webs rechazan archivos que llegan justo a 1,00 MB por la diferencia entre megabytes decimales y binarios. Por eso este ajuste apunta siempre por debajo de 1.000.000 bytes, evitando rechazos al subirla. Si además necesitas que el archivo sea más ligero, puedes <a href="${root}comprimir-imagen-500-kb/">reducirlo a 500 KB</a> o convertirlo directamente desde <a href="${root}heic-a-jpg/">HEIC a JPG</a>.</p>`,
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
  {
    path: '/foto-perfil/linkedin/',
    name: 'Foto para LinkedIn',
    heading: 'Ajustar una foto para el perfil de LinkedIn',
    description: 'Recorta y ajusta tu foto de perfil para LinkedIn en formato cuadrado de 400 × 400 px y menos de 8 MB con guía circular. Acepta HEIC del iPhone.',
    intro: 'Centra tu rostro dentro de la guía circular. La foto se exportará cuadrada en 400 × 400 px y lista para LinkedIn.',
    action: 'Preparar para LinkedIn',
    preset: 'linkedin',
    help: `<h2>Tamaño y formato de la foto de LinkedIn</h2>
      <p>LinkedIn recomienda una foto cuadrada de al menos 400 × 400 px en formato JPG o PNG con un peso máximo de 8 MB, y la muestra recortada en círculo. La guía circular te permite comprobar que la cabeza y los hombros quedan bien centrados antes de descargar, incluso si partes de una foto HEIC del iPhone.</p>
      <p><a href="${linkedin.help}">Consultar los requisitos de LinkedIn</a></p>`,
  },
  {
    path: '/privacidad/',
    heading: 'Política de privacidad',
    description: 'Cómo trata FotoFormato tus datos: las fotos se procesan en tu dispositivo y la analítica es anónima y sin cookies.',
    plain: true,
    noindex: true,
    content: privacyContent,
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
          websiteId: WEBSITE_ID,
          title: `${page.heading} | FotoFormato`,
          canonical: origin + page.path,
          links: links.join('\n        '),
          help: typeof page.help === 'function' ? page.help(root) : (page.help ?? ''),
          format: page.format ?? '',
          preset: page.preset ?? '',
          limit: page.limit ? String(page.limit) : '',
          unit: page.unit ?? '',
          strictMb: page.strictMb ? 'true' : '',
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
        const source = page.plain ? plainTemplate : template;
        return readFileSync(source, 'utf8').replace(/{{(\w+)}}/g, (_, key) => values[key]);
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
