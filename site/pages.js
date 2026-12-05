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
    title: 'Comprimir y convertir imágenes online gratis | FotoFormato',
    heading: 'Comprimir, convertir y ajustar fotos online',
    description: 'Comprime imágenes a un peso exacto en KB o MB, convierte fotos HEIC del iPhone a JPG o recorta tu foto de perfil. Online, gratis y 100% en tu navegador.',
    intro: 'Reduce el peso de una foto, cambia el formato o recórtala para tu perfil en un solo paso, sin subir archivos.',
    action: 'Preparar foto',
    related: ['/comprimir-imagen/', '/comprimir-imagen-200-kb/', '/comprimir-imagen-100-kb/', '/comprimir-imagen-1-mb/', '/heic-a-jpg/', '/foto-perfil/linkedin/'],
    help: (root) => `<h2>Prepara cualquier foto para subirla a la primera</h2>
      <p>FotoFormato combina en un único paso lo que normalmente requiere varias webs: <strong>reducir el peso de una foto</strong> al límite exacto en KB o MB que exige un formulario, <strong>convertir formatos</strong> (incluidas fotos HEIC del iPhone a JPG, PNG, WebP o AVIF) y <strong>recortar fotos de perfil</strong> con guía circular.</p>
      <ol class="tool-steps">
        <li>Elige, arrastra o pega tu imagen (HEIC, HEIF, JPG, PNG, WebP, AVIF, GIF, BMP o TIFF de hasta 50 MB).</li>
        <li>Indica el formato, el peso máximo en KB/MB o el destino de perfil que necesitas.</li>
        <li>Comprueba el peso final exacto y descarga tu foto lista para subir, sin archivos ZIP innecesarios.</li>
      </ol>
      <p>Si vas directo a una tarea habitual, abre el <a href="${root}comprimir-imagen/">compresor por peso máximo</a>, reduce a <a href="${root}comprimir-imagen-200-kb/">200 KB</a> o pasa una foto de <a href="${root}heic-a-jpg/">HEIC a JPG</a>.</p>`,
    faqs: [
      {
        q: '¿FotoFormato es gratis y requiere registro?',
        a: 'Sí, es completamente gratis y no pide registro ni añade marcas de agua. Puedes abrir el navegador en el móvil o en el ordenador y descargar tu foto al momento.',
      },
      {
        q: '¿Mis fotos se suben a algún servidor?',
        a: 'No. Toda la conversión, compresión y recorte se ejecuta de forma local en tu propio navegador. Ninguna imagen sale de tu dispositivo y además se eliminan los metadatos EXIF al exportar.',
      },
      {
        q: '¿Qué formatos admite para reducir tamaño o convertir?',
        a: 'Puedes abrir imágenes HEIC y HEIF del iPhone, JPG, PNG, WebP, AVIF, GIF, BMP y TIFF de hasta 50 MB, y guardar el resultado en el formato que acepte la web o trámite de destino.',
      },
    ],
  },
  {
    path: '/heic-a-jpg/',
    name: 'HEIC a JPG',
    title: 'Convertir HEIC a JPG online gratis (sin subir fotos)',
    heading: 'Convertir HEIC a JPG',
    description: 'Convierte fotos HEIC o HEIF del iPhone a JPG online y gratis en tu navegador, sin subir archivos. También puedes fijar un peso máximo en el mismo paso.',
    intro: 'Pasa una foto HEIC del iPhone a JPG al instante. Si además te piden un peso máximo, ajústalo en la misma conversión.',
    action: 'Convertir a JPG',
    format: 'jpeg',
    openSize: true,
    related: ['/comprimir-imagen/', '/comprimir-imagen-200-kb/', '/comprimir-imagen-1-mb/', '/foto-perfil/linkedin/', '/foto-perfil/github/'],
    help: (root) => `<h2>Cómo pasar una foto HEIC del iPhone a JPG en un solo paso</h2>
      <p>Los iPhone y iPad guardan las fotografías por defecto en formato <strong>HEIC / HEIF</strong>, que muchos portales de trámites, formularios de empleo y programas de Windows todavía rechazan. Aquí conviertes el archivo directamente a <strong>JPG compatible</strong> dentro de tu navegador y, si además te exigen un tope de tamaño, reduces el peso en la misma descarga.</p>
      <ol class="tool-steps">
        <li>Pulsa «Elegir foto» desde tu iPhone (Fototeca o Archivos), Android o PC.</li>
        <li>Si necesitas bajar el tamaño para un formulario, escribe el tope en KB o MB; si no, déjalo vacío.</li>
        <li>Pulsa «Convertir a JPG» y descarga la imagen directamente, sin descomprimir ZIPs.</li>
      </ol>
      <p>Si el formulario te marca un límite concreto, también tienes atajos precargados para <a href="${root}comprimir-imagen-200-kb/">200 KB</a>, <a href="${root}comprimir-imagen-500-kb/">500 KB</a> o <a href="${root}comprimir-imagen-1-mb/">menos de 1 MB</a>.</p>`,
    faqs: [
      {
        q: '¿Se pierde calidad al convertir HEIC a JPG?',
        a: 'Si dejas el peso máximo vacío, la conversión usa calidad alta (90%) y conserva las dimensiones originales para que la foto mantenga toda su nitidez.',
      },
      {
        q: '¿Funciona en Safari del iPhone, Windows y Mac sin instalar nada?',
        a: 'Sí. El decodificador HEIC/HEIF se carga directamente en el navegador, así que puedes convertir tus fotos en Windows, Mac, Android o iOS sin instalar extensiones ni subir archivos a la nube.',
      },
      {
        q: '¿Puedo convertir de HEIC a JPG y bajar el peso al mismo tiempo?',
        a: 'Sí. Solo tienes que escribir el máximo permitido (por ejemplo 200 KB o 1 MB) en «Peso máximo» antes de convertir. Así evitas pasar la foto por dos páginas distintas.',
      },
    ],
  },
  {
    path: '/comprimir-imagen/',
    name: 'Comprimir imagen',
    title: 'Comprimir imagen online gratis al peso exacto (KB / MB)',
    heading: 'Comprimir imagen a un peso máximo',
    description: 'Reduce el peso de una foto JPG, PNG, WebP o HEIC del iPhone a los KB o MB exactos que pide tu formulario. Gratis, sin registro y sin subir archivos.',
    intro: 'Escribe el límite en KB o MB que te pide la web o formulario. Funciona con JPG, PNG, WebP y fotos HEIC del iPhone.',
    action: 'Comprimir imagen',
    openSize: true,
    related: ['/comprimir-imagen-100-kb/', '/comprimir-imagen-200-kb/', '/comprimir-imagen-500-kb/', '/comprimir-imagen-1-mb/', '/heic-a-jpg/'],
    help: (root) => `<h2>Cómo reducir el peso de una foto sin pasarte del límite</h2>
      <p>Cuando un portal, sede electrónica, plataforma educativa o correo rechaza una imagen por pesar demasiado, probar calidades a ciegas hace perder tiempo. En FotoFormato indicas el <strong>peso máximo exacto en KB o MB</strong> y el motor ajusta automáticamente la compresión (y, solo si es imprescindible, las dimensiones) para quedarse justo por debajo del tope manteniendo la máxima nitidez.</p>
      <ol class="tool-steps">
        <li>Abre tu foto desde el móvil o el ordenador (admite JPG, PNG, WebP, AVIF y HEIC del iPhone).</li>
        <li>Escribe el límite en KB o MB, o pulsa «Aproximadamente la mitad» o «Menos de 1 MB».</li>
        <li>Revisa el peso final confirmado antes de pulsar «Descargar foto».</li>
      </ol>
      <p>Si buscas un límite habitual ya configurado, entra directamente en <a href="${root}comprimir-imagen-100-kb/">100 KB</a>, <a href="${root}comprimir-imagen-200-kb/">200 KB</a>, <a href="${root}comprimir-imagen-500-kb/">500 KB</a> o <a href="${root}comprimir-imagen-1-mb/">menos de 1 MB</a>.</p>`,
    faqs: [
      {
        q: '¿Cómo bajar el tamaño de una foto sin perder calidad visible?',
        a: 'El motor prueba primero a bajar la calidad de forma progresiva conservando la resolución original. Solo reduce los píxeles si con el formato elegido es físicamente imposible alcanzar el límite en KB manteniendo una imagen nítida.',
      },
      {
        q: '¿Qué pasa si subo un PNG pesado o una foto HEIC del iPhone?',
        a: 'Las fotos HEIC se convierten automáticamente a JPG para que cualquier web las acepte. En imágenes PNG con transparencia, la herramienta puede recomendar WebP para lograr pesos muy bajos conservando el fondo transparente, aunque siempre puedes elegir JPG o PNG.',
      },
      {
        q: '¿Es seguro comprimir documentos o fotos personales aquí?',
        a: 'Sí. Tus archivos nunca viajan a ningún servidor: todo el procesado ocurre en la memoria de tu navegador y se borran los metadatos EXIF (ubicación, modelo de cámara) en la descarga.',
      },
    ],
  },
  {
    path: '/comprimir-imagen-100-kb/',
    name: 'Comprimir a 100 KB',
    title: 'Comprimir imagen a 100 KB online gratis (JPG, PNG, HEIC)',
    heading: 'Comprimir imagen a 100 KB',
    description: 'Reduce una foto a 100 KB o menos online y gratis sin subir archivos. Compatible con JPG, PNG, WebP y fotos HEIC del iPhone, lista para trámites y formularios.',
    intro: 'El límite ya está fijado en 100 KB. Elige tu foto en JPG, PNG, WebP o HEIC del iPhone y descárgala lista para subir.',
    action: 'Comprimir a 100 KB',
    openSize: true,
    limit: 100,
    unit: 'KB',
    related: ['/comprimir-imagen-200-kb/', '/comprimir-imagen-500-kb/', '/comprimir-imagen-1-mb/', '/comprimir-imagen/', '/heic-a-jpg/'],
    help: (root) => `<h2>Cómo bajar una foto de varios MB a 100 KB sin que quede borrosa</h2>
      <p>Muchos portales de oposiciones, becas, sedes electrónicas, universidades y bolsas de empleo imponen un tope estricto de <strong>100 KB</strong>. Reducir una foto moderna de móvil (3 a 8 MB) hasta 100 KB suele destrozar la imagen si solo se comprime a lo bruto. Por eso FotoFormato combina ajuste fino de calidad y reescalado automático de píxeles para que el archivo quede en <strong>100 KB o menos</strong> con buen aspecto.</p>
      <ol class="tool-steps">
        <li>Selecciona tu imagen (también funciona con fotos HEIC directas del iPhone).</li>
        <li>Comprueba que el formato elegido (JPG por defecto para fotos) es el que pide el formulario.</li>
        <li>Pulsa «Comprimir a 100 KB», verifica el peso exacto en pantalla y descárgala.</li>
      </ol>
      <p>Si el trámite te permite un poco más de margen, puedes usar <a href="${root}comprimir-imagen-200-kb/">comprimir a 200 KB</a> o fijar otro número en el <a href="${root}comprimir-imagen/">compresor libre</a>.</p>`,
    faqs: [
      {
        q: '¿El archivo final pesará siempre 100 KB o menos?',
        a: 'Sí. El compresor verifica el tamaño real en bytes (100 KB = 100.000 bytes decimales) antes de ofrecerte la descarga, así nunca te rechazan el archivo por pasarte unos kilobytes.',
      },
      {
        q: '¿Qué formato conviene para llegar a 100 KB con mejor nitidez?',
        a: 'Para fotografías, selfies o documentos escaneados, JPG ofrece la mejor nitidez en 100 KB. Si tu archivo original es un PNG de varios megas o un HEIC del iPhone, elegir JPG evita que la foto quede demasiado pequeña.',
      },
      {
        q: '¿Puedo recortar la foto antes de bajarla a 100 KB?',
        a: 'Sí. Abre «Más opciones» para elegir una proporción (cuadrada 1:1, vertical u horizontal) o limitar el lado más largo en píxeles; al recortar lo que sobra, los 100 KB rinden aún mejor.',
      },
    ],
  },
  {
    path: '/comprimir-imagen-200-kb/',
    name: 'Comprimir a 200 KB',
    title: 'Comprimir imagen a 200 KB online gratis (JPG, PNG, HEIC)',
    heading: 'Comprimir imagen a 200 KB',
    description: 'Reduce una imagen a 200 KB o menos online y gratis en tu navegador, sin subir fotos. Convierte HEIC del iPhone a JPG y ajusta el peso en un solo paso.',
    intro: 'El límite ya viene fijado en 200 KB. Funciona con JPG, PNG, WebP y fotos HEIC del iPhone en una sola descarga.',
    action: 'Comprimir a 200 KB',
    openSize: true,
    limit: 200,
    unit: 'KB',
    related: ['/comprimir-imagen-100-kb/', '/comprimir-imagen-500-kb/', '/comprimir-imagen-1-mb/', '/comprimir-imagen/', '/heic-a-jpg/'],
    help: (root) => `<h2>Fotos de hasta 200 KB listas para formularios y trámites online</h2>
      <p><strong>200 KB</strong> es uno de los límites más frecuentes en matrículas universitarias, portales de empleo, registros oficiales y webs de comercio electrónico. En lugar de convertir primero el archivo en una página y comprimirlo en otra, aquí puedes <strong>bajar cualquier imagen a 200 KB o menos</strong> en un solo paso, gratis y sin que la foto salga de tu dispositivo.</p>
      <ol class="tool-steps">
        <li>Elige o arrastra tu foto (JPG, PNG, WebP o HEIC del iPhone).</li>
        <li>Si necesitas otro formato o un recorte concreto, ajústalo sin salir de esta pantalla.</li>
        <li>Pulsa «Comprimir a 200 KB» y descarga el archivo comprobando su tamaño y dimensiones exactas.</li>
      </ol>
      <p>¿Te piden otro peso? Salta en un clic a <a href="${root}comprimir-imagen-100-kb/">100 KB</a>, <a href="${root}comprimir-imagen-500-kb/">500 KB</a>, <a href="${root}comprimir-imagen-1-mb/">menos de 1 MB</a> o al <a href="${root}comprimir-imagen/">compresor libre</a>.</p>`,
    faqs: [
      {
        q: '¿Sirve para pasar una foto del iPhone (HEIC) a JPG de 200 KB?',
        a: 'Sí. Puedes seleccionar la foto HEIC directamente desde tu iPhone u ordenador: FotoFormato la convierte a JPG y la ajusta por debajo de 200 KB en una única descarga.',
      },
      {
        q: '¿Pierde mucha calidad una foto al comprimirla a 200 KB?',
        a: 'Con 200 KB una foto en JPG conserva muy buena nitidez para formularios, avatares y webs. La herramienta busca automáticamente la máxima calidad posible que quepa en ese límite antes de tocar las dimensiones.',
      },
      {
        q: '¿Por qué mi foto descargada puede pesar 180 KB en lugar de 200 KB exactos?',
        a: 'El motor garantiza no superar nunca el tope de 200 KB (200.000 bytes). Según el detalle y colores de tu imagen, el punto óptimo de compresión suele quedar entre 170 KB y 199 KB para asegurar que el formulario la acepte.',
      },
    ],
  },
  {
    path: '/comprimir-imagen-500-kb/',
    name: 'Comprimir a 500 KB',
    title: 'Comprimir imagen a 500 KB online gratis (JPG, PNG, HEIC)',
    heading: 'Comprimir imagen a 500 KB',
    description: 'Comprime una foto a 500 KB o menos online y gratis manteniendo buena nitidez. Acepta JPG, PNG, WebP y HEIC del iPhone directamente en tu navegador.',
    intro: 'El límite ya está fijado en 500 KB para reducir el peso manteniendo excelente nitidez sin superar el máximo del formulario.',
    action: 'Comprimir a 500 KB',
    openSize: true,
    limit: 500,
    unit: 'KB',
    related: ['/comprimir-imagen-200-kb/', '/comprimir-imagen-1-mb/', '/comprimir-imagen-100-kb/', '/comprimir-imagen/', '/heic-a-jpg/'],
    help: (root) => `<h2>Equilibrio entre nitidez y peso en 500 KB</h2>
      <p>Con un límite de <strong>500 KB</strong> una fotografía conserva gran detalle para documentos escaneados, portales inmobiliarios, plataformas educativas o webs que rechazan imágenes de varios megas sacadas con el móvil. FotoFormato reduce el peso directamente en tu navegador y te muestra el formato, los píxeles y los kilobytes exactos antes de descargar.</p>
      <ol class="tool-steps">
        <li>Abre tu imagen en JPG, PNG, WebP o HEIC desde el móvil o PC.</li>
        <li>Deja el límite precargado en 500 KB (o ajústalo si el portal pide otra cifra).</li>
        <li>Pulsa «Comprimir a 500 KB» y guarda la copia optimizada sin marcas de agua ni registro.</li>
      </ol>
      <p>Si necesitas bajar aún más el peso, prueba <a href="${root}comprimir-imagen-200-kb/">200 KB</a>; si tienes más margen, pasa a <a href="${root}comprimir-imagen-1-mb/">menos de 1 MB</a>.</p>`,
    faqs: [
      {
        q: '¿Se mantiene legible el texto de un documento o factura en 500 KB?',
        a: 'Sí. 500 KB es espacio suficiente para mantener perfectamente legibles documentos escaneados, DNI o certificados en formato JPG, porque el compresor prioriza conservar la resolución antes de reducir dimensiones.',
      },
      {
        q: '¿Puedo elegir el formato de salida (JPG, PNG o WebP)?',
        a: 'Sí. Abre «Cambiar formato» antes de comprimir para exportar en JPG, PNG, WebP o AVIF según lo que admita la plataforma donde vas a subir el archivo.',
      },
      {
        q: '¿Es privado comprimir documentos sensibles aquí?',
        a: 'Totalmente. Ningún archivo se envía a servidores externos: el procesamiento ocurre 100% en tu dispositivo y puedes comprobarlo incluso desconectando internet tras cargar la página.',
      },
    ],
  },
  {
    path: '/comprimir-imagen-1-mb/',
    name: 'Menos de 1 MB',
    title: 'Comprimir imagen a menos de 1 MB online gratis',
    heading: 'Comprimir imagen a menos de 1 MB',
    description: 'Deja tu foto estrictamente por debajo de 1 MB (máximo 999.999 bytes) online y gratis en tu navegador. Convierte HEIC del iPhone a JPG en un solo paso.',
    intro: 'Tu foto quedará estrictamente por debajo de 1 MB (máximo 999.999 bytes). Si es un HEIC del iPhone, se convierte a JPG en el mismo paso.',
    action: 'Comprimir a menos de 1 MB',
    openSize: true,
    limit: 1,
    unit: 'MB',
    strictMb: true,
    related: ['/comprimir-imagen-500-kb/', '/comprimir-imagen-200-kb/', '/comprimir-imagen/', '/heic-a-jpg/', '/foto-perfil/github/'],
    help: (root) => `<h2>Por qué a veces fallan las fotos de «1 MB» exacto</h2>
      <p>Muchos sistemas rechazan una imagen que marca «1,00 MB» porque unos portales miden 1 MB como <strong>1.000.000 bytes</strong> (decimal) y otros como <strong>1.048.576 bytes</strong> (binario). Para evitar rechazos al subir tu foto, este modo apunta siempre estrictamente por debajo de <strong>999.999 bytes</strong>, manteniendo una calidad prácticamente indistinguible del original.</p>
      <ol class="tool-steps">
        <li>Selecciona tu fotografía desde el ordenador o el móvil (acepta HEIC del iPhone, JPG, PNG y WebP).</li>
        <li>Opcionalmente cambia el formato de salida o recorta la imagen en «Más opciones».</li>
        <li>Pulsa «Comprimir a menos de 1 MB» y descárgala verificando que queda por debajo del tope.</li>
      </ol>
      <p>Si el formulario te exige menos peso todavía, salta a <a href="${root}comprimir-imagen-500-kb/">500 KB</a> o <a href="${root}comprimir-imagen-200-kb/">200 KB</a>, o convierte directamente de <a href="${root}heic-a-jpg/">HEIC a JPG</a>.</p>`,
    faqs: [
      {
        q: '¿La foto perderá resolución al bajarla a menos de 1 MB?',
        a: 'En la mayoría de fotos de móvil (3 a 6 MB), bajar a menos de 1 MB en JPG apenas requiere reducir calidad y mantiene las dimensiones originales con excelente nitidez.',
      },
      {
        q: '¿Por qué es mejor usar este ajuste que un compresor genérico?',
        a: 'Los compresores automáticos reducen un porcentaje fijo y muchas veces dejan la foto en 1,3 MB o la comprimen de más. Aquí fijas el tope estricto de 999.999 bytes y ves el peso final real antes de descargar.',
      },
      {
        q: '¿Sirve para subir fotos de iPhone a formularios que piden JPG < 1 MB?',
        a: 'Sí. Si abres una foto HEIC del iPhone, se convierte automáticamente a JPG y se comprime por debajo de 1 MB en una sola descarga, sin subirla a ningún servidor.',
      },
    ],
  },
  {
    path: '/foto-perfil/github/',
    name: 'Foto para GitHub',
    title: 'Foto de perfil GitHub: recortar 500×500 online gratis',
    heading: 'Ajustar foto de perfil para GitHub',
    description: 'Recorta tu foto de perfil para GitHub en formato cuadrado (hasta 500 × 500 px y menos de 1 MB) con guía circular. Online, gratis y acepta HEIC del iPhone.',
    intro: 'Ajusta el encuadre con la guía circular. La foto quedará cuadrada, con un máximo de 500 × 500 px y menos de 1 MB.',
    action: 'Preparar para GitHub',
    preset: 'github',
    related: ['/foto-perfil/linkedin/', '/comprimir-imagen-1-mb/', '/heic-a-jpg/', '/'],
    help: `<h2>Tamaño y formato recomendados para el avatar de GitHub</h2>
      <p>GitHub admite imágenes <strong>JPG, PNG o GIF</strong> de menos de <strong>1 MB</strong> y recomienda un formato cuadrado de alrededor de <strong>500 × 500 px</strong> (que la interfaz muestra recortado en círculo). Esta herramienta aplica esos límites automáticamente, te deja centrar el encuadre arrastrando o con zoom y convierte fotos HEIC del iPhone sin pasos intermedios.</p>
      <ol class="tool-steps">
        <li>Abre tu foto desde el ordenador o el móvil (incluso en formato HEIC o PNG pesado).</li>
        <li>Mueve y acerca la imagen dentro de la guía circular para comprobar cómo se verá tu avatar.</li>
        <li>Pulsa «Preparar para GitHub», descárgala y abre el enlace directo a los ajustes de perfil de GitHub.</li>
      </ol>
      <p><a href="${github.help}" rel="noopener noreferrer">Consultar los requisitos oficiales de GitHub</a></p>`,
    faqs: [
      {
        q: '¿Por qué la foto se descarga cuadrada si en GitHub se ve redonda?',
        a: 'GitHub almacena tu avatar como una imagen cuadrada y aplica la máscara circular por CSS. La guía circular de la vista previa te asegura que el rostro o logotipo quede bien centrado dentro del círculo.',
      },
      {
        q: '¿Qué pasa si mi imagen original es un PNG transparente o un HEIC?',
        a: 'Si subes un PNG con transparencia, se conserva en PNG (siempre que quepa en menos de 1 MB). Si subes un HEIC del iPhone, se exporta automáticamente en JPG compatible con GitHub.',
      },
      {
        q: '¿Puedo usar esta misma herramienta para LinkedIn u otras redes?',
        a: 'Sí. Puedes abrir el ajuste dedicado de foto de perfil para LinkedIn o usar el editor general en la página de inicio, donde tienes presets para Discord, X, Instagram, YouTube, WhatsApp y Telegram.',
      },
    ],
  },
  {
    path: '/foto-perfil/linkedin/',
    name: 'Foto para LinkedIn',
    title: 'Foto de perfil LinkedIn: recortar 400×400 online gratis',
    heading: 'Ajustar foto de perfil para LinkedIn',
    description: 'Recorta y ajusta tu foto de perfil de LinkedIn a 400 × 400 px con guía circular. Online, gratis, sin subir archivos y compatible con HEIC del iPhone.',
    intro: 'Centra tu rostro dentro de la guía circular. La foto se exportará cuadrada en 400 × 400 px y lista para subir a LinkedIn.',
    action: 'Preparar para LinkedIn',
    preset: 'linkedin',
    related: ['/foto-perfil/github/', '/comprimir-imagen-200-kb/', '/heic-a-jpg/', '/'],
    help: `<h2>Tamaño y encuadre ideales para la foto de perfil de LinkedIn</h2>
      <p>LinkedIn recomienda una fotografía cuadrada de al menos <strong>400 × 400 píxeles</strong> en formato <strong>JPG o PNG</strong> (máximo 8 MB) y la muestra recortada en círculo en tu perfil, comentarios y mensajes. Con la guía circular puedes encuadrar cabeza y hombros con precisión antes de descargar, sin subir tu foto personal a ningún servidor.</p>
      <ol class="tool-steps">
        <li>Elige tu fotografía (acepta JPG, PNG, WebP y fotos HEIC tomadas con iPhone).</li>
        <li>Arrastra la imagen o usa el control de zoom en «Ajustar encuadre» para centrar tu rostro en el círculo.</li>
        <li>Pulsa «Preparar para LinkedIn» y descarga tu foto en 400 × 400 px lista para subir.</li>
      </ol>
      <p><a href="${linkedin.help}" rel="noopener noreferrer">Consultar los requisitos oficiales de LinkedIn</a></p>`,
    faqs: [
      {
        q: '¿Cómo debo encuadrar mi cara para que quede bien en LinkedIn?',
        a: 'Procura que tu rostro y parte superior de los hombros ocupen alrededor del 60% del círculo, dejando un pequeño margen superior sobre la cabeza para que el recorte circular de LinkedIn no corte la imagen.',
      },
      {
        q: '¿Puedo usar una foto vertical sacada con el iPhone (HEIC)?',
        a: 'Sí. Aunque la foto original sea vertical y esté en formato HEIC, FotoFormato la convierte a JPG compatible y la recorta exactamente a 400 × 400 px sin deformarla.',
      },
      {
        q: '¿Mis fotos personales se guardan en algún sitio?',
        a: 'No. Todo el recorte y exportación ocurre localmente en tu navegador, gratis y sin crear cuenta.',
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
      const label = target.name ?? 'Todas las herramientas';
      const href = target.path === '/' ? root : `${root}${target.path.slice(1)}`;
      return `<a class="related-chip" href="${href}">${escapeHtml(label)}</a>`;
    })
    .join('\n          ');
  return `<nav class="related-tools" aria-label="Atajos relacionados">
        <p class="related-tools-label">Otros atajos rápidos</p>
        <div class="related-tools-list">
          ${chips}
        </div>
      </nav>`;
}

function renderFaqs(page) {
  if (!page.faqs?.length) return '';
  const items = page.faqs
    .map(({ q, a }) => `<details class="faq-item">
          <summary>${escapeHtml(q)}</summary>
          <p>${escapeHtml(a)}</p>
        </details>`)
    .join('\n        ');
  return `<h2>Preguntas frecuentes</h2>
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
            ? `<a id="upload-settings" href="${github.upload}" hidden>Ir a los ajustes de GitHub</a>` : '',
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
