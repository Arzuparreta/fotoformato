import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { presets } from '../src/presets.js';
import { WEBSITE_ID } from '../src/telemetry.js';

const origin = 'https://fotoformato.com';
const github = presets.find(({ id }) => id === 'github');
const linkedin = presets.find(({ id }) => id === 'linkedin');
const template = new URL('./page.html', import.meta.url);
const plainTemplate = new URL('./page-plain.html', import.meta.url);

const escapeHtml = (value) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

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
    shortName: 'Inicio',
    title: 'Comprimir y convertir imágenes online gratis | FotoFormato',
    heading: 'Reduce el peso o cambia el formato de tu foto',
    description: 'Comprime imágenes a un peso exacto en KB o MB, convierte fotos del iPhone a JPG o recorta tu foto de perfil. Online, gratis y sin subir archivos.',
    intro: 'Elige una foto, marca cuánto quieres que pese o su formato y descárgala al instante.',
    action: 'Preparar foto',
    related: ['/comprimir-imagen-100-kb/', '/comprimir-imagen-200-kb/', '/comprimir-imagen-500-kb/', '/comprimir-imagen-1-mb/', '/heic-a-jpg/', '/foto-perfil/linkedin/', '/foto-perfil/github/'],
    help: (root) => `<h2>Prepara una foto para subirla sin problemas</h2>
      <p>FotoFormato resuelve en una sola pantalla lo que suele pedir cualquier trámite o web: <a href="${root}comprimir-imagen/">reducir el peso de una foto</a> al límite en KB o MB que te exigen, pasar una imagen de <a href="${root}heic-a-jpg/">HEIC a JPG</a> o encuadrar una foto de perfil. Todo ocurre en tu dispositivo, sin esperas ni archivos comprimidos en ZIP, con atajos listos como <a href="${root}comprimir-imagen-200-kb/">bajar a 200 KB</a>.</p>`,
    faqs: [
      {
        q: '¿Es gratis y hace falta registrarse?',
        a: 'Es completamente gratis, no pide cuenta y no añade marcas de agua. Puedes usar la herramienta desde el móvil o el ordenador y descargar tu foto al momento.',
      },
      {
        q: '¿Mis fotos se suben a algún servidor?',
        a: 'No. Todo el cambio de formato, compresión y recorte se hace dentro de tu propio dispositivo, así que ninguna imagen sale de tu móvil u ordenador.',
      },
      {
        q: '¿Qué fotos puedo abrir aquí?',
        a: 'Admite las imágenes habituales del móvil y del ordenador, incluidas las fotos HEIC del iPhone, JPG, PNG y WebP de hasta 50 MB.',
      },
    ],
  },
  {
    path: '/heic-a-jpg/',
    name: 'HEIC a JPG',
    shortName: 'HEIC a JPG',
    title: 'Convertir HEIC a JPG online gratis (sin subir fotos)',
    heading: 'Convierte fotos del iPhone a JPG',
    description: 'Convierte fotos HEIC o HEIF del iPhone a JPG online y gratis sin subir archivos. También puedes reducir el peso de la foto en el mismo paso.',
    intro: 'Pasa tus fotos HEIC a JPG para que cualquier web o formulario las acepte.',
    action: 'Convertir a JPG',
    format: 'jpeg',
    openSize: true,
    related: ['/comprimir-imagen/', '/comprimir-imagen-200-kb/', '/comprimir-imagen-1-mb/', '/foto-perfil/linkedin/', '/foto-perfil/github/'],
    help: (root) => `<h2>Pasa fotos de iPhone a JPG en un solo paso</h2>
      <p>Los iPhone guardan muchas fotografías en formato HEIC, que todavía rechazan bastantes formularios, sedes electrónicas y ordenadores con Windows. Aquí obtienes un JPG compatible al instante y, si la web te pone un tope de tamaño, puedes bajarlo a <a href="${root}comprimir-imagen-200-kb/">200 KB</a>, <a href="${root}comprimir-imagen-500-kb/">500 KB</a> o <a href="${root}comprimir-imagen-1-mb/">menos de 1 MB</a> en la misma descarga.</p>`,
    faqs: [
      {
        q: '¿Pierde nitidez la foto al pasarla de HEIC a JPG?',
        a: 'Si dejas el peso máximo sin límite, la conversión conserva el tamaño original y usa calidad alta para que la imagen mantenga toda su claridad.',
      },
      {
        q: '¿Funciona en iPhone, Windows y Mac sin instalar nada?',
        a: 'Sí. Se abre directamente en el navegador del móvil o del ordenador, sin descargar programas ni enviar tus fotos a la nube.',
      },
      {
        q: '¿Puedo convertir a JPG y reducir el peso a la vez?',
        a: 'Sí. Marca el límite en KB o MB antes de convertir y descargarás el JPG ya ajustado al tamaño que te piden.',
      },
    ],
  },
  {
    path: '/comprimir-imagen/',
    name: 'Comprimir imagen',
    shortName: 'Comprimir',
    title: 'Comprimir imagen online gratis al peso exacto (KB / MB)',
    heading: 'Reduce el peso de una foto',
    description: 'Reduce el peso de una foto JPG, PNG o del iPhone a los KB o MB exactos que pide tu formulario. Gratis, online y sin subir archivos a servidores.',
    intro: 'Elige un tope en KB o MB y bajamos el peso manteniendo la foto nítida.',
    action: 'Comprimir foto',
    openSize: true,
    related: ['/comprimir-imagen-100-kb/', '/comprimir-imagen-200-kb/', '/comprimir-imagen-500-kb/', '/comprimir-imagen-1-mb/', '/heic-a-jpg/'],
    help: (root) => `<h2>Baja el tamaño de tu foto al límite que te piden</h2>
      <p>Cuando un formulario o correo rechaza una imagen por pesar demasiado, probar reducciones a ojo hace perder tiempo. Indica el peso máximo en KB o MB y FotoFormato ajusta la compresión para quedar por debajo del tope con la mejor nitidez posible. Si ya sabes la cifra, abre directo <a href="${root}comprimir-imagen-100-kb/">100 KB</a>, <a href="${root}comprimir-imagen-200-kb/">200 KB</a>, <a href="${root}comprimir-imagen-500-kb/">500 KB</a> o <a href="${root}comprimir-imagen-1-mb/">menos de 1 MB</a>.</p>`,
    faqs: [
      {
        q: '¿Cómo baja el peso sin dejar la foto borrosa?',
        a: 'Primero ajusta la compresión manteniendo las medidas originales y solo reduce el tamaño en píxeles si es imprescindible para entrar en el límite.',
      },
      {
        q: '¿Qué pasa si abro una foto del iPhone o un PNG pesado?',
        a: 'Las fotos del iPhone pasan automáticamente a JPG compatible. Si la imagen tiene fondo transparente y pones un límite bajo, te sugerimos WebP para mantener la transparencia.',
      },
      {
        q: '¿Es seguro comprimir documentos personales o fotos privadas?',
        a: 'Totalmente. Las imágenes se procesan en tu propio dispositivo y nunca se envían ni se guardan fuera de él.',
      },
    ],
  },
  {
    path: '/comprimir-imagen-100-kb/',
    name: 'Comprimir a 100 KB',
    shortName: '100 KB',
    title: 'Comprimir imagen a 100 KB online gratis (JPG, PNG, HEIC)',
    heading: 'Comprimir foto a 100 KB',
    description: 'Reduce una foto a 100 KB o menos online y gratis sin subir archivos. Compatible con fotos del iPhone, JPG y PNG para trámites y formularios.',
    intro: 'Deja tu imagen por debajo de 100 KB lista para trámites y formularios.',
    action: 'Comprimir a 100 KB',
    openSize: true,
    limit: 100,
    unit: 'KB',
    related: ['/comprimir-imagen-200-kb/', '/comprimir-imagen-500-kb/', '/comprimir-imagen-1-mb/', '/comprimir-imagen/', '/heic-a-jpg/'],
    help: (root) => `<h2>Reduce fotos pesadas hasta 100 KB sin que se vean borrosas</h2>
      <p>Muchos portales de becas, oposiciones, universidades y solicitudes piden que la fotografía pese como máximo 100 KB. FotoFormato equilibra calidad y dimensiones automáticamente para que una foto normal de móvil quede por debajo de 100 KB viéndose limpia. Si el portal permite algo más de margen, prueba <a href="${root}comprimir-imagen-200-kb/">200 KB</a> o elige otra cifra en el <a href="${root}comprimir-imagen/">compresor libre</a>.</p>`,
    faqs: [
      {
        q: '¿El archivo descargado pesará siempre 100 KB o menos?',
        a: 'Sí. La herramienta comprueba el peso real antes de darte el botón de descarga para asegurarse de que no supera los 100 KB.',
      },
      {
        q: '¿Qué formato conviene usar para llegar a 100 KB?',
        a: 'Para fotografías, retratos y documentos escaneados, JPG logra la mayor nitidez en poco espacio y es el formato que aceptan prácticamente todas las webs.',
      },
      {
        q: '¿Puedo recortar lo que sobra antes de bajar a 100 KB?',
        a: 'Sí. Abre «Recorte y calidad» si quieres encuadrar la foto o limitar sus medidas; al quitar fondo innecesario, los 100 KB lucen todavía mejor.',
      },
    ],
  },
  {
    path: '/comprimir-imagen-200-kb/',
    name: 'Comprimir a 200 KB',
    shortName: '200 KB',
    title: 'Comprimir imagen a 200 KB online gratis (JPG, PNG, HEIC)',
    heading: 'Comprimir foto a 200 KB',
    description: 'Reduce una imagen a 200 KB o menos online y gratis sin subir fotos. Convierte fotos del iPhone a JPG y ajusta el peso en un solo paso.',
    intro: 'Deja tu imagen por debajo de 200 KB en un clic, sin perder nitidez.',
    action: 'Comprimir a 200 KB',
    openSize: true,
    limit: 200,
    unit: 'KB',
    related: ['/comprimir-imagen-100-kb/', '/comprimir-imagen-500-kb/', '/comprimir-imagen-1-mb/', '/comprimir-imagen/', '/heic-a-jpg/'],
    help: (root) => `<h2>Fotos de hasta 200 KB listas para formularios</h2>
      <p>El límite de 200 KB es habitual en matrículas, inscripciones, tiendas online y registros oficiales. En lugar de pasar tu imagen por dos webs distintas, aquí reduces cualquier foto a 200 KB o menos y ves el peso antes y después antes de guardar el archivo. Si necesitas otro tope, cambia al vuelo a <a href="${root}comprimir-imagen-100-kb/">100 KB</a>, <a href="${root}comprimir-imagen-500-kb/">500 KB</a> o <a href="${root}comprimir-imagen-1-mb/">menos de 1 MB</a>.</p>`,
    faqs: [
      {
        q: '¿Sirve para pasar una foto del iPhone a JPG de 200 KB?',
        a: 'Sí. Puedes abrir directamente una foto HEIC del iPhone y descargarla ya convertida a JPG por debajo de 200 KB en una sola vez.',
      },
      {
        q: '¿Se nota pérdida de calidad al comprimir a 200 KB?',
        a: 'En la gran mayoría de fotografías, 200 KB en JPG conserva muy buena nitidez para formularios y webs sin cambios apreciables a simple vista.',
      },
      {
        q: '¿Por qué la foto final puede pesar 185 KB en vez de 200 KB justos?',
        a: 'El ajuste busca la máxima calidad posible sin pasar nunca de 200 KB, así garantizamos que ninguna página rechace el archivo por unos pocos kilobytes.',
      },
    ],
  },
  {
    path: '/comprimir-imagen-500-kb/',
    name: 'Comprimir a 500 KB',
    shortName: '500 KB',
    title: 'Comprimir imagen a 500 KB online gratis (JPG, PNG, HEIC)',
    heading: 'Comprimir foto a 500 KB',
    description: 'Comprime una foto a 500 KB o menos online y gratis manteniendo buena nitidez. Acepta fotos del iPhone, JPG, PNG y WebP directamente en tu dispositivo.',
    intro: 'Reduce una foto pesada a 500 KB o menos manteniendo todo el detalle.',
    action: 'Comprimir a 500 KB',
    openSize: true,
    limit: 500,
    unit: 'KB',
    related: ['/comprimir-imagen-200-kb/', '/comprimir-imagen-1-mb/', '/comprimir-imagen-100-kb/', '/comprimir-imagen/', '/heic-a-jpg/'],
    help: (root) => `<h2>Buen equilibrio entre detalle y peso en 500 KB</h2>
      <p>Con un límite de 500 KB una foto de móvil que pesaba varios megas conserva gran detalle para documentos escaneados, portales de vivienda o plataformas educativas. Antes de descargar ves el peso final y las medidas exactas. Si necesitas comprimir un poco más o tienes más margen, pasa rápido a <a href="${root}comprimir-imagen-200-kb/">200 KB</a> o a <a href="${root}comprimir-imagen-1-mb/">menos de 1 MB</a>.</p>`,
    faqs: [
      {
        q: '¿Se lee bien el texto de un documento o factura en 500 KB?',
        a: 'Sí. Medio mega es espacio de sobra para mantener legibles documentos, recibos o justificantes en JPG sin reducir demasiado su tamaño.',
      },
      {
        q: '¿Puedo elegir el formato de salida que necesito?',
        a: 'Sí. En el panel de formato puedes seleccionar JPG, PNG o WebP con un clic según lo que pida la web de destino.',
      },
      {
        q: '¿Es privado subir documentos sensibles aquí?',
        a: 'Sí, porque en realidad no se suben a ningún sitio: toda la compresión ocurre en tu propio móvil u ordenador.',
      },
    ],
  },
  {
    path: '/comprimir-imagen-1-mb/',
    name: 'Menos de 1 MB',
    shortName: '< 1 MB',
    title: 'Comprimir imagen a menos de 1 MB online gratis',
    heading: 'Comprimir foto a menos de 1 MB',
    description: 'Deja tu foto por debajo de 1 MB online y gratis en tu dispositivo. Convierte fotos del iPhone a JPG y reduce el peso en un solo paso.',
    intro: 'Deja tu imagen por debajo de 1 MB para que ningún formulario la rechace.',
    action: 'Comprimir a menos de 1 MB',
    openSize: true,
    limit: 1,
    unit: 'MB',
    strictMb: true,
    related: ['/comprimir-imagen-500-kb/', '/comprimir-imagen-200-kb/', '/comprimir-imagen/', '/heic-a-jpg/', '/foto-perfil/github/'],
    help: (root) => `<h2>Por qué a veces fallan las fotos de «1 MB» justo</h2>
      <p>Algunas webs miden los megas de forma distinta y rechazan una foto si marca justo 1,00 MB. Por eso este ajuste deja tu archivo siempre ligeramente por debajo de 1 MB, evitando rebotes al subirlo y conservando una calidad prácticamente idéntica a la original. Si te piden un peso menor, puedes saltar a <a href="${root}comprimir-imagen-500-kb/">500 KB</a>, <a href="${root}comprimir-imagen-200-kb/">200 KB</a> o pasar de <a href="${root}heic-a-jpg/">HEIC a JPG</a>.</p>`,
    faqs: [
      {
        q: '¿Perderá resolución la foto al bajarla a menos de 1 MB?',
        a: 'En la mayoría de fotos actuales de móvil, bajar a menos de 1 MB en JPG conserva todas las medidas originales con gran nitidez.',
      },
      {
        q: '¿Qué ventaja tiene frente a un compresor por porcentaje?',
        a: 'Los compresores genéricos reducen a ciegas y muchas veces dejan la foto por encima del límite. Aquí garantizamos que quede por debajo de 1 MB antes de descargar.',
      },
      {
        q: '¿Sirve para fotos del iPhone si el formulario pide JPG de menos de 1 MB?',
        a: 'Sí. Al elegir una foto del iPhone, se convierte automáticamente a JPG y se ajusta por debajo de 1 MB en un solo paso.',
      },
    ],
  },
  {
    path: '/foto-perfil/github/',
    name: 'Foto para GitHub',
    shortName: 'GitHub',
    title: 'Foto de perfil GitHub: recortar 500×500 online gratis',
    heading: 'Foto de perfil para GitHub',
    description: 'Recorta tu foto de perfil para GitHub en formato cuadrado (hasta 500 × 500 px y menos de 1 MB) con guía circular. Online, gratis y sin subir archivos.',
    intro: 'Encuadra tu foto en 500 × 500 px y menos de 1 MB con guía circular.',
    action: 'Preparar para GitHub',
    preset: 'github',
    related: ['/foto-perfil/linkedin/', '/comprimir-imagen-1-mb/', '/heic-a-jpg/', '/'],
    help: `<h2>Medida y encuadre listos para tu perfil de GitHub</h2>
      <p>GitHub admite avatares en JPG, PNG o GIF de menos de 1 MB y recomienda un formato cuadrado de hasta 500 × 500 píxeles. Aquí ajustas tu foto con una guía circular para ver cómo quedará en el perfil, incluso si partes de una foto vertical o tomada con un iPhone. <a href="${github.help}" rel="noopener noreferrer">Ver requisitos oficiales de GitHub</a>.</p>`,
    faqs: [
      {
        q: '¿Por qué la foto se descarga cuadrada si en GitHub sale redonda?',
        a: 'GitHub guarda la imagen cuadrada y la recorta en círculo al mostrarla. La guía de pantalla te permite centrar bien el rostro o logotipo antes de descargar.',
      },
      {
        q: '¿Respeta el fondo transparente de un logo en PNG?',
        a: 'Sí, siempre que el archivo quepa en menos de 1 MB. Si subes una foto del iPhone, se exporta directamente en JPG compatible.',
      },
      {
        q: '¿Puedo preparar también la foto de LinkedIn u otras redes?',
        a: 'Sí. Tienes una herramienta específica para LinkedIn y, desde el inicio, ajustes rápidos para Discord, X, Instagram, WhatsApp o YouTube.',
      },
    ],
  },
  {
    path: '/foto-perfil/linkedin/',
    name: 'Foto para LinkedIn',
    shortName: 'LinkedIn',
    title: 'Foto de perfil LinkedIn: recortar 400×400 online gratis',
    heading: 'Foto de perfil para LinkedIn',
    description: 'Recorta y ajusta tu foto de perfil de LinkedIn a 400 × 400 px con guía circular. Online, gratis, sin subir archivos y compatible con fotos del iPhone.',
    intro: 'Recorta tu foto en 400 × 400 px y centra tu rostro en el círculo.',
    action: 'Preparar para LinkedIn',
    preset: 'linkedin',
    related: ['/foto-perfil/github/', '/comprimir-imagen-200-kb/', '/heic-a-jpg/', '/'],
    help: `<h2>Encuadre pensado para tu perfil de LinkedIn</h2>
      <p>LinkedIn recomienda una foto cuadrada de al menos 400 × 400 píxeles en JPG o PNG y la muestra recortada en círculo en tu perfil, mensajes y comentarios. Con la guía circular puedes acercar y mover la fotografía hasta centrar bien cabeza y hombros sin subir tu imagen personal a internet. <a href="${linkedin.help}" rel="noopener noreferrer">Ver requisitos oficiales de LinkedIn</a>.</p>`,
    faqs: [
      {
        q: '¿Cómo encuadro bien la cara para que quede centrada en LinkedIn?',
        a: 'Procura que el rostro y la parte superior de los hombros llenen el centro del círculo, dejando algo de aire sobre la cabeza para que el recorte redondo no corte el pelo.',
      },
      {
        q: '¿Funciona con una foto vertical hecha con el iPhone?',
        a: 'Sí. Aunque tu foto original sea vertical o esté en formato HEIC, se convierte a JPG compatible y se recorta a 400 × 400 píxeles sin deformarse.',
      },
      {
        q: '¿Mis fotos personales se guardan en algún sitio?',
        a: 'No. Todo el recorte y la descarga suceden en tu propio dispositivo, gratis y sin pedirte registro.',
      },
    ],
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

const pagesByPath = new Map(pages.map((page) => [page.path, page]));

function renderRelatedTools(page, root) {
  if (!page.related?.length) return '';
  const chips = page.related
    .map((targetPath) => pagesByPath.get(targetPath))
    .filter(Boolean)
    .map((target) => {
      const label = target.shortName ?? target.name ?? 'Inicio';
      const href = target.path === '/' ? root : `${root}${target.path.slice(1)}`;
      return `<a class="ff-chip-link" href="${href}">${escapeHtml(label)}</a>`;
    })
    .join('\n          ');
  return `<nav class="quick-links" id="quick-links" aria-label="Atajos rápidos">
          ${chips}
        </nav>`;
}

const navTargets = [
  ['/comprimir-imagen/', 'Comprimir', '/comprimir-imagen'],
  ['/heic-a-jpg/', 'iPhone a JPG', '/heic-a-jpg/'],
  ['/foto-perfil/linkedin/', 'Foto de perfil', '/foto-perfil/'],
];

function renderNavLinks(page, root) {
  return navTargets
    .map(([targetPath, label, prefix]) => {
      const current = page.path === targetPath ? ' aria-current="page"' : '';
      const active = page.path.startsWith(prefix) ? ' data-active="true"' : '';
      return `<a href="${root}${targetPath.slice(1)}"${current}${active}>${label}</a>`;
    })
    .join('\n          ');
}

function renderFaqs(page) {
  if (!page.faqs?.length) return '';
  const items = page.faqs
    .map(({ q, a }) => `<details class="ff-disclosure faq-item">
          <summary>${escapeHtml(q)}</summary>
          <p>${escapeHtml(a)}</p>
        </details>`)
    .join('\n        ');
  return `<h2>Dudas frecuentes</h2>
      <div class="faq-list">
        ${items}
      </div>`;
}

function renderStructuredData(page, canonical) {
  if (page.noindex) return '';
  const graph = [];
  if (page.path === '/') {
    graph.push({
      '@type': 'WebSite',
      name: 'FotoFormato',
      url: `${origin}/`,
      inLanguage: 'es',
    });
  } else {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Inicio',
          item: `${origin}/`,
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
    name: page.path === '/' ? 'FotoFormato' : `${page.name ?? page.heading} — FotoFormato`,
    url: canonical,
    description: page.description,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript and HTML5 Canvas',
    inLanguage: 'es',
    isAccessibleForFree: true,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'EUR',
    },
  });

  if (page.faqs?.length) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: page.faqs.map(({ q, a }) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: a,
        },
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
        const links = pages.filter(({ name }) => name).map(({ path, name }) => {
          const current = path === page.path ? ' aria-current="page"' : '';
          return `<a href="${root}${path.slice(1)}"${current}>${name}</a>`;
        });
        const title = page.title ?? `${page.heading} | FotoFormato`;
        const canonical = origin + page.path;
        const values = {
          ...page,
          root,
          websiteId: WEBSITE_ID,
          title,
          titleAttr: escapeHtml(title),
          descriptionAttr: escapeHtml(page.description),
          canonical,
          navLinks: renderNavLinks(page, root),
          links: links.join('\n        '),
          relatedTools: renderRelatedTools(page, root),
          help: typeof page.help === 'function' ? page.help(root) : (page.help ?? ''),
          faqs: renderFaqs(page),
          structuredData: renderStructuredData(page, canonical),
          format: page.format ?? '',
          preset: page.preset ?? '',
          limit: page.limit ? String(page.limit) : '',
          unit: page.unit ?? '',
          strictMb: page.strictMb ? 'true' : '',
          sizeOpen: page.openSize ? 'open' : '',
          formatHidden: page.format ? 'hidden' : '',
          profileHidden: page.format || page.preset ? 'hidden' : '',
          uploadLink: page.preset === github.id
            ? `<a id="upload-settings" class="ff-btn ff-btn-secondary ff-btn-sm upload-link" href="${github.upload}" hidden>Ir a los ajustes de GitHub</a>` : '',
        };
        const source = page.plain ? plainTemplate : template;
        return readFileSync(source, 'utf8').replace(/{{(\w+)}}/g, (_, key) => values[key] ?? '');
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
