// Page guides rendered below the editor (see docs/decisions.md, D-2026-12-06-01).
//
// Rules for every guide:
// - 250–400 useful words that are specific to the page's search intent.
// - Numbers come from real measurements of the engine (docs/seo-research.md,
//   "Mediciones del motor") or from the platform's official documentation.
// - FAQ answers are plain text: they are rendered visibly and reused verbatim in
//   the FAQPage JSON-LD, so both always match.
// - Internal links use absolute paths ("/ruta/"); pages.js rewrites them to the
//   relative root of each page.

// Measured on 2026-12-06 with a 9 MP camera photo (3712 × 2474 px, 4.0 MB JPG,
// Wikimedia Commons «17 Years of Sekar Jepun 2014-11-01 05.jpg»), Chromium.
export const benchmark = {
  source: '3712 × 2474 px (9 megapíxeles, 4 MB)',
  results: {
    50: { size: '49,8 KB', pixels: '790 × 527 px' },
    100: { size: '99,3 KB', pixels: '1131 × 754 px' },
    200: { size: '196 KB', pixels: '1721 × 1147 px' },
    500: { size: '499 KB', pixels: '3023 × 2015 px' },
    1000: { size: '975 KB', pixels: '3712 × 2474 px' },
    2000: { size: '1,98 MB', pixels: '3712 × 2474 px' },
  },
};

const measured = (kb) => {
  const { size, pixels } = benchmark.results[kb];
  return `En nuestra prueba con una foto de cámara de ${benchmark.source}, FotoFormato la dejó en ${size} con ${pixels} en JPG.`;
};

const kbFaq = {
  q: '¿FotoFormato cuenta 1 KB como 1000 o como 1024 bytes?',
  a: 'Cuenta 1 KB = 1000 bytes. Así el archivo queda por debajo del límite tanto si el formulario mide en 1000 como en 1024 bytes.',
};

export const guides = {
  '/': {
    sections: [
      {
        title: 'Qué puedes hacer con FotoFormato',
        body: `<p>FotoFormato prepara una foto para subirla a otro sitio en un solo paso: cambia el formato, ajusta el peso y recorta la imagen en la misma pantalla. Sirve para formularios con límite de KB, fotos del iPhone que una web no acepta y fotos de perfil con medidas fijas.</p>
<ul>
<li><a href="/comprimir-imagen/">Comprimir una imagen</a> al peso máximo que admite un formulario: <a href="/comprimir-imagen-50-kb/">50 KB</a>, <a href="/comprimir-imagen-100-kb/">100 KB</a>, <a href="/comprimir-imagen-200-kb/">200 KB</a>, <a href="/comprimir-imagen-500-kb/">500 KB</a>, <a href="/comprimir-imagen-1-mb/">menos de 1 MB</a> o <a href="/comprimir-imagen-2-mb/">2 MB</a>.</li>
<li><a href="/heic-a-jpg/">Convertir fotos HEIC del iPhone a JPG</a> para webs y programas que no abren HEIC.</li>
<li>Recortar una foto de perfil cuadrada para <a href="/foto-perfil/linkedin/">LinkedIn</a>, <a href="/foto-perfil/github/">GitHub</a> y otras redes, o meterla entera sin recortar para <a href="/foto-perfil/whatsapp/">WhatsApp</a>.</li>
<li><a href="/redimensionar-imagen/">Cambiar el tamaño de una imagen</a> en píxeles o en porcentaje, sin deformarla.</li>
<li>Convertir una foto o un HEIC del iPhone a PDF A4 o Carta: <a href="/foto-a-pdf/">foto a PDF</a> y <a href="/heic-a-pdf/">HEIC a PDF</a>.</li>
<li>Preparar fotos de documento con medidas exactas: <a href="/foto-visa-estados-unidos/">visa de Estados Unidos</a>, <a href="/foto-carnet/">foto carnet 26 × 32 mm</a>, <a href="/foto-3x4/">foto 3 × 4 cm</a>, <a href="/foto-4x4/">foto 4 × 4 cm</a>, <a href="/foto-tamano-infantil/">tamaño infantil</a> y <a href="/foto-tamano-pasaporte/">tamaño pasaporte 3,5 × 4,5 cm</a>, con lámina de 10 × 15 cm para imprimir.</li>
</ul>`,
      },
      {
        title: 'Cómo reduce el peso sin estropear la foto',
        body: `<p>Cuando la foto no cabe en el límite, FotoFormato primero reduce los píxeles y mantiene la calidad de compresión por encima de un mínimo. Una foto algo más pequeña y limpia se ve mejor en pantalla que una foto enorme llena de bloques. Después ajusta la calidad para aprovechar casi todo el límite: en nuestras pruebas, el archivo final usa entre el 97 % y el 99 % de los KB permitidos.</p>
<p>Todo el proceso ocurre en tu navegador. La foto no se sube a ningún servidor, no hace falta registrarse y la descarga no lleva marca de agua.</p>`,
      },
    ],
    faqs: [
      {
        q: '¿Qué formatos acepta?',
        a: 'JPG, PNG, HEIC y HEIF del iPhone, WebP, AVIF, GIF, BMP y TIFF. Puedes descargar en JPG, PNG, WebP, AVIF, GIF, BMP o TIFF.',
      },
      {
        q: '¿Funciona en el móvil?',
        a: 'Sí. En el móvil puedes elegir la foto de la galería, hacerla con la cámara o abrirla desde tus archivos, y descargarla ya preparada.',
      },
      {
        q: '¿Mis fotos se suben a internet?',
        a: 'No. FotoFormato procesa la imagen dentro de tu navegador. La foto no sale de tu dispositivo y nosotros no podemos verla.',
      },
    ],
  },

  '/redimensionar-imagen/': {
    sections: [
      {
        title: 'Píxeles, porcentaje y peso',
        body: `<p>Reducir a la mitad el ancho y el alto deja una cuarta parte de los píxeles, y en JPG el peso baja en una proporción parecida. Lo medimos con una foto de cámara de 3712 × 2474 px (9 megapíxeles, 4 MB), guardada en JPG con calidad del 90 %:</p>
<ul>
<li>Al 100 %: 1,98 MB.</li>
<li>Al 75 % (2784 × 1856 px): 1,03 MB.</li>
<li>Al 50 % (1856 × 1237 px): 488 KB.</li>
<li>Al 25 % (928 × 619 px): 136 KB.</li>
</ul>
<p>Si lo que te piden es un peso máximo y no unas medidas, usa <a href="/comprimir-imagen/">comprimir imagen</a>: elige los píxeles por ti para quedar justo por debajo del límite.</p>`,
      },
      {
        title: 'Otra proporción sin deformar la foto',
        body: `<p>Si quitas «Mantener proporción» y escribes ancho y alto, muchas herramientas estiran la foto. FotoFormato la recorta a la nueva proporción y tú eliges en la vista previa qué parte queda. Si no quieres perder nada, marca «Foto completa»: la foto entra entera y el espacio que sobra se rellena con la misma foto difuminada, blanco o negro.</p>`,
      },
      {
        title: 'De centímetros a píxeles',
        body: `<p>Píxeles = centímetros ÷ 2,54 × ppp (puntos por pulgada). Para imprimir como una copia fotográfica se usan 300 ppp: 10 × 15 cm son 1181 × 1772 px. Para un documento que solo tiene que leerse bien bastan unos 150 ppp: 10 × 15 cm son 591 × 886 px.</p>`,
      },
    ],
    faqs: [
      {
        q: '¿Puedo agrandar una foto?',
        a: 'Sí, hasta 4096 px por lado, pero ampliar no añade detalle: una foto de 1536 px llevada a 3000 px se ve más suave que la original.',
      },
      {
        q: '¿Funciona con fotos HEIC del iPhone?',
        a: 'Sí. La foto se abre en el navegador y, si no eliges otro formato, se descarga en JPG con el nuevo tamaño.',
      },
      {
        q: '¿Qué tomo como 100 % si he recortado la foto?',
        a: 'El recorte elegido en «Recorte y calidad». Sin recorte, la foto entera.',
      },
    ],
  },

  '/foto-perfil/whatsapp/': {
    sections: [
      {
        title: 'Por qué WhatsApp corta tu foto',
        body: `<p>WhatsApp guarda la foto de perfil cuadrada y la muestra dentro de un círculo en los chats, en la lista de contactos y en los grupos. Si eliges una foto vertical u horizontal, la app te hace encajarla en un cuadrado y corta lo que sobra: en una foto horizontal de grupo, las personas de los lados.</p>
<p>Esta página abre el editor con «Foto completa» activada: la foto entra entera en un cuadrado de 640 × 640 px y el espacio libre se rellena con la misma foto difuminada, blanco o negro. Al subir ese cuadrado, el recuadro de WhatsApp ya coincide con la foto y no se pierde nada.</p>`,
      },
      {
        title: 'Lo que se ve dentro del círculo',
        body: `<p>El círculo de la vista previa es lo que verán tus contactos en los chats; las esquinas solo aparecen cuando alguien abre tu foto. Una foto horizontal 3:2 ocupa la franja central del cuadrado, 427 de los 640 px de alto, y el círculo recorta sus esquinas: si alguien queda en el borde, sube un poco el zoom o mueve la foto.</p>
<p>WhatsApp no publica una medida oficial para la foto de perfil. Con una foto de cámara de 9 megapíxeles, el archivo final midió 640 × 640 px y 81 KB. Si tu recorte mide menos de 640 px, FotoFormato no lo amplía.</p>`,
      },
    ],
    faqs: [
      {
        q: '¿Por qué mi foto de perfil se ve borrosa en WhatsApp?',
        a: 'Casi siempre porque la foto de partida ya era pequeña: una captura de pantalla, una foto recibida por WhatsApp (que las comprime al enviarlas) o un recorte pequeño de una foto de grupo. Parte de la foto original de la cámara.',
      },
      {
        q: '¿Sirve para la foto de un grupo de WhatsApp?',
        a: 'Sí. La foto de un grupo también es cuadrada y se muestra en un círculo, así que funciona igual.',
      },
      {
        q: '¿Y si prefiero recortar la foto?',
        a: 'Desmarca «Foto completa» y usa el zoom para encuadrar solo la parte que quieres dentro del círculo.',
      },
    ],
  },

  '/foto-a-pdf/': {
    sections: [
      {
        title: 'Qué contiene el PDF',
        body: `<p>Una sola página A4 o Carta con la foto centrada, un margen de 1 cm y la orientación de la foto (vertical u horizontal). Dentro va la foto en JPG, así que el PDF pesa casi lo mismo que ese JPG: menos de 1 KB más. Es una imagen, por lo que el texto que salga en la foto (por ejemplo, el de un papel fotografiado) no se puede seleccionar ni buscar.</p>
<p>A4 (210 × 297 mm) es el papel habitual en España y en la mayoría de países. En México, Colombia y otros países de América se usa más Carta (216 × 279 mm): elígelo en «Página» si el documento se va a imprimir allí.</p>`,
      },
      {
        title: 'PDF con un peso máximo',
        body: `<p>Muchas sedes electrónicas y formularios solo admiten adjuntos PDF de 1 MB, 500 KB o menos. Escribe ese límite en «Peso máximo» y el PDF saldrá por debajo.</p>
<p>Lo medimos con una foto de cámara de 9 megapíxeles (3712 × 2474 px, 4 MB). Sin límite, el PDF ocupó 1,98 MB. Con 1 MB, 975 KB a resolución completa. Con 500 KB, 500 KB a 3021 × 2013 px. Con 200 KB, 197 KB a 1720 × 1146 px, que en una hoja Carta se imprime a unos 170 ppp: suficiente para que un documento se lea bien.</p>`,
      },
    ],
    faqs: [
      {
        q: '¿Puedo juntar varias fotos en un mismo PDF?',
        a: 'Sí: elige hasta 30 fotos a la vez y se guardan en un solo PDF, una por página. Si fijas un peso máximo, vale para el PDF entero.',
      },
      {
        q: '¿El PDF guarda la ubicación o los datos de la foto?',
        a: 'No. El PDF solo contiene la imagen: no lleva datos EXIF, ubicación GPS, modelo del móvil ni nombre de autor.',
      },
      {
        q: '¿Se pierde calidad al pasar la foto a PDF?',
        a: 'La foto se guarda dentro del PDF como JPG con calidad del 90 %. Solo baja más si fijas un peso máximo que obligue a comprimir.',
      },
    ],
  },

  '/heic-a-pdf/': {
    sections: [
      {
        title: 'De HEIC del iPhone a un PDF que abre cualquiera',
        body: `<p>Con la opción «Alta eficiencia» activada, la cámara del iPhone guarda en HEIC. Un PDF, en cambio, se abre en cualquier ordenador, móvil o sede electrónica sin instalar nada, y es lo que suelen pedir los trámites para adjuntar un documento fotografiado.</p>
<p>Esta página lee el HEIC en tu navegador y crea un PDF de una página con la foto entera. Una foto de 12 MP del iPhone (4032 × 3024 px) entra sin reducir, porque el editor admite hasta 4096 px por lado. Con nuestra foto HEIC de ejemplo (1536 × 1024 px, 308 KB), el PDF ocupó 298 KB.</p>`,
      },
      {
        title: 'Fotografiar un documento para enviarlo en PDF',
        body: `<p>Para que un DNI, un recibo o un certificado se lea bien en el PDF, haz la foto de frente y sin flash (el flash deja un reflejo blanco sobre el papel), con luz uniforme y con el documento ocupando casi todo el encuadre. Para trámites en México o Colombia, cambia «Página» a Carta; para España, deja A4.</p>`,
      },
    ],
    faqs: [
      {
        q: '¿Hace falta instalar algo para abrir el PDF en Windows?',
        a: 'No. Windows, macOS, Android e iOS abren PDF con el navegador o con el visor que traen. HEIC, en cambio, puede pedir una extensión en Windows.',
      },
      {
        q: '¿Qué pasa si la foto es una Live Photo?',
        a: 'El PDF usa la foto fija. El vídeo corto de la Live Photo se guarda aparte y no se incluye.',
      },
      {
        q: '¿Puedo bajar el peso del PDF?',
        a: 'Sí. Abre «Peso máximo» y escribe el límite, por ejemplo 1 MB. El editor ajusta la calidad y, si hace falta, la resolución hasta que el PDF cabe.',
      },
    ],
  },

  '/heic-a-jpg/': {
    sections: [
      {
        title: 'Por qué tu iPhone guarda las fotos en HEIC',
        body: `<p>Desde iOS 11, la cámara del iPhone guarda las fotos en HEIC (formato HEIF) cuando está activada la opción «Alta eficiencia». HEIC ocupa menos que JPG con la misma calidad, pero muchas webs, formularios y programas de Windows no lo abren o lo rechazan al subirlo.</p>
<p>Esta página convierte el archivo a JPG, que acepta prácticamente cualquier sitio. Si además el formulario tiene un límite de peso, puedes fijarlo en el mismo paso: por ejemplo, <a href="/comprimir-imagen-200-kb/">200 KB</a> o <a href="/comprimir-imagen-1-mb/">menos de 1 MB</a>.</p>
<p>La conversión ocurre en tu navegador: la foto no se sube a ningún servidor, algo importante cuando son fotos personales o de documentos.</p>`,
      },
      {
        title: 'Cómo hacer que el iPhone saque fotos en JPG',
        body: '<p>Si prefieres no convertir cada vez, ve a Ajustes → Cámara → Formatos y elige «Más compatible». A partir de ese momento las fotos nuevas se guardan en JPG. Las fotos que ya tienes seguirán en HEIC.</p>',
      },
    ],
    faqs: [
      {
        q: '¿Se pierde calidad al pasar de HEIC a JPG?',
        a: 'Muy poca: el JPG se guarda con calidad alta. Solo se reduce más si fijas un límite de peso que obligue a comprimir.',
      },
      {
        q: '¿Puedo convertir HEIC a JPG en Windows sin instalar nada?',
        a: 'Sí. Abre esta página en el navegador, elige el archivo HEIC y descarga el JPG. No hace falta instalar extensiones ni programas.',
      },
      {
        q: '¿Qué pasa con la ubicación y los datos EXIF?',
        a: 'El JPG descargado no conserva los metadatos de la foto original, como la ubicación GPS o el modelo del móvil.',
      },
    ],
  },

  '/comprimir-imagen/': {
    sections: [
      {
        title: 'Comprimir una imagen al peso que te piden',
        body: `<p>Muchos formularios rechazan fotos que pasan de un peso concreto: 50 KB, 100 KB, 200 KB, 1 MB o 2 MB son límites habituales. Escribe el límite en KB o MB, o usa los botones rápidos, y FotoFormato busca la combinación de resolución y calidad que más se acerca a ese peso sin pasarse.</p>
<p>Si no tienes un número concreto, el botón «La mitad» deja la foto en la mitad de su peso actual.</p>`,
      },
      {
        title: 'Qué resolución queda en cada límite',
        body: `<p>Resultados reales con una foto de cámara de ${benchmark.source} exportada a JPG:</p>
<ul>
<li><a href="/comprimir-imagen-50-kb/">50 KB</a>: ${benchmark.results[50].pixels}</li>
<li><a href="/comprimir-imagen-100-kb/">100 KB</a>: ${benchmark.results[100].pixels}</li>
<li><a href="/comprimir-imagen-200-kb/">200 KB</a>: ${benchmark.results[200].pixels}</li>
<li><a href="/comprimir-imagen-500-kb/">500 KB</a>: ${benchmark.results[500].pixels}</li>
<li><a href="/comprimir-imagen-1-mb/">1 MB</a>: tamaño original (${benchmark.results[1000].pixels})</li>
</ul>
<p>Una foto con mucho detalle (hojas, arena, texto pequeño) pesa más que una foto lisa con la misma resolución, así que tus números pueden variar.</p>`,
      },
    ],
    faqs: [
      {
        q: '¿En qué formato conviene comprimir?',
        a: 'Para fotos, JPG: es el que más acepta cualquier formulario. Si la imagen tiene transparencia, FotoFormato usa WebP para conservarla. PNG solo compensa en capturas de pantalla o gráficos con colores planos.',
      },
      kbFaq,
      {
        q: '¿Puedo comprimir varias fotos a la vez?',
        a: 'Sí, hasta 30 a la vez: elígelas o arrástralas juntas. Se aplican los mismos ajustes a todas, el peso máximo vale para cada foto y se descargan juntas en un ZIP.',
      },
    ],
  },

  '/comprimir-imagen-50-kb/': {
    sections: [
      {
        title: 'Cuándo te piden una foto de 50 KB',
        body: '<p>50 KB es un límite habitual en formularios que piden una foto tipo carnet o una firma escaneada. A ese peso no cabe una foto de móvil a tamaño completo: hay que reducir los píxeles. FotoFormato lo hace automáticamente y mantiene la foto nítida.</p>',
      },
      {
        title: 'Qué resultado esperar',
        body: `<p>${measured(50)} Es suficiente para una foto de carnet o de perfil que se ve en pantalla, pero no para imprimirla en grande.</p>
<p>Si recortas la foto antes, por ejemplo dejando solo la cara y los hombros, los 50 KB se reparten en menos superficie y la imagen sale más nítida. Usa «Recorte y calidad» → «Recorte» y elige la proporción que pide el formulario.</p>
<p>Si 50 KB se queda corto para tu foto, comprueba si el formulario admite <a href="/comprimir-imagen-100-kb/">100 KB</a>.</p>`,
      },
    ],
    faqs: [
      kbFaq,
      {
        q: '¿Puedo dejar la foto en 20 o 30 KB?',
        a: 'Sí. Escribe el número en el campo del límite. Cuanto menor sea el límite, menor será la resolución de la foto final.',
      },
      {
        q: '¿Sirve para una firma escaneada?',
        a: 'Sí. Para una firma en blanco y negro, recórtala dejando poco margen antes de comprimir: así cabe en 50 KB con muy buena definición.',
      },
    ],
  },

  '/comprimir-imagen-100-kb/': {
    sections: [
      {
        title: 'Reducir una foto a 100 KB sin que se pixele',
        body: `<p>Una foto de móvil suele pesar entre 2 y 5 MB, de 20 a 50 veces más de lo que admite un formulario con límite de 100 KB. Para llegar a 100 KB hay que bajar la resolución y comprimir. FotoFormato reduce primero los píxeles y mantiene la calidad de compresión por encima de un mínimo, para que la foto no salga con bloques ni manchas.</p>
<p>${measured(100)} Con ese tamaño la foto se ve bien a pantalla completa en un móvil y de sobra en cualquier formulario.</p>`,
      },
    ],
    faqs: [
      kbFaq,
      {
        q: '¿Cómo consigo más nitidez en 100 KB?',
        a: 'Recorta lo que no necesitas antes de comprimir. Si el formulario pide una foto de cara, recorta dejando solo cara y hombros: con menos superficie, los mismos 100 KB dan más detalle.',
      },
      {
        q: '¿Y si el formulario también pide unas dimensiones en píxeles?',
        a: 'Escribe el lado más largo en «Recorte y calidad» → «Tamaño máximo». FotoFormato no pasa de ese tamaño y ajusta la compresión para no superar 100 KB.',
      },
    ],
  },

  '/comprimir-imagen-200-kb/': {
    sections: [
      {
        title: 'Comprimir una foto a 200 KB',
        body: `<p>200 KB es uno de los límites más comunes en solicitudes online, portales de empleo y plataformas educativas. Es suficiente para una foto con buena calidad si se reduce su resolución a la de una pantalla.</p>
<p>${measured(200)} A ese tamaño la foto se ve nítida incluso a pantalla completa en un ordenador portátil.</p>
<p>Si tu foto es un HEIC del iPhone, esta página la convierte a JPG mientras la comprime. No hace falta pasar antes por <a href="/heic-a-jpg/">HEIC a JPG</a>.</p>`,
      },
    ],
    faqs: [
      kbFaq,
      {
        q: '¿Por qué la foto final pesa un poco menos de 200 KB?',
        a: 'FotoFormato busca el peso más cercano al límite sin pasarse. En nuestras pruebas, el archivo final queda entre el 97 % y el 99 % del límite.',
      },
      {
        q: '¿Puedo comprimir una captura de pantalla a 200 KB?',
        a: 'Sí. Si la captura tiene mucho texto, guárdala en JPG con el límite de 200 KB o, si sale borrosa, prueba PNG reduciendo el tamaño máximo en píxeles.',
      },
    ],
  },

  '/comprimir-imagen-500-kb/': {
    sections: [
      {
        title: 'Comprimir una imagen a 500 KB conservando el detalle',
        body: `<p>Con 500 KB cabe una foto con casi toda su resolución original. Es un límite habitual en webs de anuncios, tiendas online, foros y formularios que piden fotos de producto, de vivienda o de un documento completo.</p>
<p>${measured(500)} Es decir, la foto conserva más del 80 % de su ancho original y se puede ampliar sin que se note la compresión.</p>
<p>Si la foto ya pesa menos de 500 KB, FotoFormato no la reduce más de lo necesario: la guarda con calidad alta y tamaño original.</p>`,
      },
    ],
    faqs: [
      kbFaq,
      {
        q: '¿Sirve para fotos de un documento o un recibo?',
        a: 'Sí. 500 KB es suficiente para que el texto de un documento fotografiado se lea bien. Recorta los bordes que no forman parte del documento antes de comprimir.',
      },
      {
        q: '¿Puedo bajar a 300 o 400 KB?',
        a: 'Sí. Cambia el número en el campo del límite antes de pulsar el botón. También tienes accesos directos a 100 KB y 200 KB.',
      },
    ],
  },

  '/comprimir-imagen-1-mb/': {
    sections: [
      {
        title: 'Dejar una foto por debajo de 1 MB',
        body: `<p>«Máximo 1 MB» es un límite muy frecuente en registros, sedes electrónicas y plataformas de envío de documentos. Una foto de móvil actual suele pesar entre 2 y 5 MB, así que casi siempre hay que comprimirla.</p>
<p>${measured(1000)} En esa prueba bastó con ajustar la compresión. Si la imagen necesita más reducción para caber en 1 MB, el editor puede reducir sus dimensiones.</p>`,
      },
      {
        title: 'Por qué el límite queda en 999 KB',
        body: '<p>Esta página deja el archivo estrictamente por debajo de 1 MB (como máximo 999.999 bytes). Algunos formularios rechazan un archivo de exactamente 1 MB porque comprueban «menos de 1 MB»; así evitas ese rechazo. Si el formulario cuenta 1 MB como 1.048.576 bytes, el archivo también cumple. Si el formulario admite más peso, usa <a href="/comprimir-imagen-2-mb/">comprimir a 2 MB</a>.</p>',
      },
    ],
    faqs: [
      {
        q: '¿Puedo pasar un PNG de más de 1 MB a menos de 1 MB?',
        a: 'Sí. Si es una foto, guárdala en JPG: pesa mucho menos. Si es un gráfico con transparencia, FotoFormato usa WebP para conservarla.',
      },
      {
        q: '¿Puedo comprimir a 1,5 MB u otro valor?',
        a: 'Sí. Escribe el valor en el campo del límite y elige MB como unidad.',
      },
    ],
  },

  '/comprimir-imagen-2-mb/': {
    sections: [
      {
        title: 'Comprimir una imagen a 2 MB',
        body: `<p>2 MB es el límite de muchas plataformas para adjuntar fotos o documentos escaneados. Las fotos de los móviles recientes, sobre todo las de 48 o 50 megapíxeles, suelen pasar de ese peso.</p>
<p>${measured(2000)} La foto de la prueba conservó sus dimensiones. Con otras imágenes, el editor puede reducir los píxeles para respetar el límite de 2 MB y muestra las dimensiones del resultado antes de descargar.</p>
<p>Las fotos HEIC del iPhone se convierten a JPG en el mismo paso. Si la plataforma pide menos peso, usa <a href="/comprimir-imagen-1-mb/">menos de 1 MB</a> o <a href="/comprimir-imagen-500-kb/">500 KB</a>.</p>`,
      },
    ],
    faqs: [
      {
        q: '¿Cuenta 2 MB como 2.000.000 o 2.097.152 bytes?',
        a: 'FotoFormato cuenta 2 MB = 2.000.000 bytes, el valor más bajo de los dos. El archivo cumple en ambos casos.',
      },
      {
        q: '¿Qué hago si la foto ya pesa menos de 2 MB?',
        a: 'Si ya tiene el formato y las dimensiones que pide la plataforma, puedes usar el original. Si necesitas convertirla o recortarla, el archivo exportado sigue sujeto al límite de 2 MB.',
      },
    ],
  },

  '/foto-perfil/github/': {
    sections: [
      {
        title: 'Requisitos de la foto de perfil de GitHub',
        body: '<p>Según la documentación de GitHub, la foto de perfil debe ser PNG, JPG o GIF, pesar menos de 1 MB y medir menos de 3000 × 3000 px. GitHub recomienda unos 500 × 500 px para que se vea bien, y la muestra recortada en un círculo.</p><p>Esta página abre el editor con esos ajustes: recorte cuadrado de 500 × 500 px, límite de 1 MB y una guía circular para que veas cómo quedará tu cara dentro del círculo. Al descargar, el botón «Ir a los ajustes de GitHub» abre Public profile, donde se cambia la foto en Profile picture → Edit.</p>',
      },
    ],
    faqs: [
      {
        q: '¿Puedo usar un GIF animado en GitHub?',
        a: 'GitHub acepta GIF. FotoFormato guarda el primer fotograma, así que para un avatar animado sube el GIF original si ya cumple los requisitos.',
      },
      {
        q: '¿Por qué mi foto se ve borrosa en GitHub?',
        a: 'Suele pasar cuando la foto original es pequeña o se recorta demasiado. Usa una foto de al menos 500 px de lado en la zona de la cara.',
      },
    ],
  },

  '/foto-perfil/linkedin/': {
    sections: [
      {
        title: 'Requisitos de la foto de perfil de LinkedIn',
        body: '<p>Según la ayuda de LinkedIn, la foto de perfil se ve mejor a 400 × 400 px y admite archivos de hasta 8 MB. LinkedIn muestra la foto en un círculo, así que lo que quede en las esquinas del cuadrado no se verá.</p><p>Esta página abre el editor con un recorte cuadrado de 400 × 400 px y una guía circular. Así ajustas el encuadre antes de subirla y LinkedIn no la recorta a su manera.</p>',
      },
      {
        title: 'Consejos para el encuadre',
        body: `<ul>
<li>Deja la cara ocupando más o menos el 60 % del círculo, con algo de espacio sobre la cabeza.</li>
<li>Usa una foto con buena luz frontal y fondo sencillo.</li>
<li>Si la foto viene del iPhone en HEIC, FotoFormato la convierte a JPG en el mismo paso.</li>
</ul>`,
      },
    ],
    faqs: [
      {
        q: '¿Qué tamaño tiene la foto de portada de LinkedIn?',
        a: 'La foto de portada (banner) es otra imagen distinta, horizontal, de 1584 × 396 px según LinkedIn. Esta página prepara solo la foto de perfil cuadrada.',
      },
      {
        q: '¿Puedo usar la misma foto para GitHub?',
        a: 'Sí, pero GitHub recomienda 500 × 500 px. Usa la página de foto de perfil para GitHub para obtener ese tamaño.',
      },
    ],
  },

  '/foto-visa-estados-unidos/': {
    sections: [
      {
        title: 'Requisitos de la foto digital del DS-160',
        body: `<p>Según el <a href="https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos/digital-image-requirements.html" rel="noopener">Departamento de Estado de EE. UU.</a>, la foto que se sube con el formulario DS-160 debe ser cuadrada, de entre 600 × 600 y 1200 × 1200 px, en color, en JPG y de 240 KB como máximo.</p>
<p>Esta página abre el editor con esos límites fijados. FotoFormato usa el tamaño más grande que cabe en 240 KB sin bajar de 600 × 600 px: con una foto de cámara de 9 megapíxeles, el resultado fue 1200 × 1200 px y 239 KB.</p>`,
      },
      {
        title: 'Cómo tiene que salir la cara',
        body: `<p>En la foto de 5 × 5 cm, la cabeza (de la barbilla a lo alto del pelo) mide entre 2,5 y 3,5 cm: algo más de la mitad del alto de la foto. El óvalo discontinuo del editor marca esa zona; mueve y amplía la foto hasta que tu cabeza lo llene.</p>
<p>Desde el 1 de noviembre de 2016 no se admiten gafas en la foto del visado. El fondo debe verse liso, uniforme y sin sombras sobre la cara o detrás de los hombros. Si lo necesitas, marca «Fondo blanco» debajo de la vista previa: recorta la silueta directamente en tu dispositivo sin subir la imagen, aunque conviene partir de un retrato bien iluminado.</p>`,
      },
    ],
    faqs: [
      {
        q: '¿La foto tiene que medir exactamente 600 × 600 px?',
        a: 'No. Vale cualquier tamaño cuadrado entre 600 × 600 y 1200 × 1200 px. FotoFormato elige el mayor que no pasa de 240 KB.',
      },
      {
        q: '¿Necesito también la foto impresa?',
        a: 'Si el consulado te pide la foto impresa de 5 × 5 cm, el botón «Lámina 10 × 15 cm para imprimir» genera una hoja con 2 copias a tamaño real.',
      },
      {
        q: '¿Qué hago si el DS-160 rechaza la foto?',
        a: 'Si el error es de tamaño o formato, sube el archivo descargado aquí (JPG, máximo 240 KB). Si es por la imagen (sombras, fondo, gafas o encuadre), hay que repetir la foto.',
      },
    ],
  },

  '/foto-carnet/': {
    sections: [
      {
        title: 'Medidas de la foto carné (DNI, pasaporte, TIE y NIE)',
        body: `<p>El <a href="https://www.boe.es/eli/es/rd/2025/04/01/255" rel="noopener">Real Decreto 255/2025</a>, que regula el DNI en España, pide una fotografía reciente en color de 32 × 26 mm (32 de alto y 26 de ancho), con fondo uniforme blanco y liso, tomada de frente, con la cabeza descubierta y sin gafas de cristales oscuros. Es la misma medida oficial usada para foto carné de pasaporte, TIE y NIE. Algunas comisarías hacen la foto en el momento; si la tuya no, hay que llevarla impresa.</p>
<p>Esta página recorta la foto en esa proporción y la guarda en JPG a 307 × 378 px (26 × 32 mm a 300 ppp), lista para imprimir o subir a trámites digitales.</p>`,
      },
      {
        title: 'Imprimir la lámina 10 × 15 o elegir otro formato oficial',
        body: `<p>Después de preparar la foto, pulsa «Lámina 10 × 15 cm para imprimir». Descargas una imagen de 10 × 15 cm con 12 copias de 26 × 32 mm a tamaño real y líneas finas de corte para imprimir en cualquier tienda o quiosco fotográfico (sin «ajustar a la página» ni «sin bordes» para no alterar la escala).</p>
<table>
<thead><tr><th>Trámite / tamaño</th><th>Medidas</th><th>Píxeles (300 ppp)</th><th>Copias en 10 × 15</th></tr></thead>
<tbody>
<tr><td>DNI, pasaporte, TIE, NIE</td><td>26 × 32 mm</td><td>307 × 378 px</td><td>12 copias</td></tr>
<tr><td><a href="/foto-3x4/">Foto 3 × 4 cm</a></td><td>30 × 40 mm</td><td>354 × 472 px</td><td>8 copias</td></tr>
<tr><td><a href="/foto-4x4/">Foto 4 × 4 cm</a></td><td>40 × 40 mm</td><td>472 × 472 px</td><td>6 copias</td></tr>
<tr><td><a href="/foto-tamano-infantil/">Tamaño infantil (México)</a></td><td>25 × 30 mm</td><td>300 × 360 px (≤ 40 KB)</td><td>12 copias</td></tr>
<tr><td><a href="/foto-tamano-pasaporte/">Tamaño pasaporte, visa Canadá y Schengen</a></td><td>35 × 45 mm</td><td>420 × 540 px (≤ 50 KB)</td><td>6 copias</td></tr>
<tr><td><a href="/foto-visa-estados-unidos/">Visa EE. UU. (DS-160)</a></td><td>51 × 51 mm</td><td>600–1200 px (≤ 240 KB)</td><td>2 copias</td></tr>
</tbody>
</table>`,
      },
    ],
    faqs: [
      {
        q: '¿FotoFormato pone el fondo blanco?',
        a: 'Sí. Al elegir una foto aparece la casilla «Fondo blanco» bajo la vista previa. Todo el recorte de silueta se calcula en tu navegador sin enviar la imagen fuera; aun así, el mejor acabado sale frente a un muro liso con luz frontal y sin sombras.',
      },
      {
        q: '¿Sirve para pasaporte, TIE, NIE y otros trámites además del DNI?',
        a: 'Sí. Sirve para cualquier trámite en España que pida foto carné o de 26 × 32 mm (32 × 26 mm), como el DNI, el pasaporte, la TIE, el NIE o un carné de transporte. Si te piden 3 × 4 cm, usa la página de foto 3x4.',
      },
      {
        q: '¿Puedo enviarla por internet en vez de imprimirla?',
        a: 'Sí. El archivo descargado es un JPG pequeño (entre 34 y 45 KB en nuestras pruebas), válido para formularios que piden la foto de carnet en digital.',
      },
    ],
  },

  '/foto-3x4/': {
    sections: [
      {
        title: 'Foto 3 × 4 cm en píxeles',
        body: `<p>3 × 4 cm (3 de ancho por 4 de alto) es la medida estándar para documentos académicos, hojas de vida o currículum, carnés escolares y formularios de matrícula en Colombia y Latinoamérica. A 300 ppp, la resolución de una copia fotográfica, son 354 × 472 px, que es lo que descarga esta página.</p>
<p>El recorte ya está fijado en esa proporción. Mueve y amplía la foto hasta que la cabeza llene el óvalo discontinuo, centrada y con algo de espacio por encima.</p>`,
      },
      {
        title: 'Lámina para imprimir',
        body: `<p>El botón «Lámina 10 × 15 cm para imprimir» genera una hoja de 10 × 15 cm con 8 copias de 3 × 4 cm a tamaño real y una línea fina de corte. Se imprime como una foto normal de 10 × 15 en cualquier tienda o máquina de fotos. Para que las copias midan 3 × 4 cm, imprímela sin «ajustar a la página» ni «sin bordes».</p>`,
      },
    ],
    faqs: [
      {
        q: '¿Puedo cambiar el fondo a blanco o a azul?',
        a: 'Para dejar el fondo blanco marca «Fondo blanco» debajo del recorte: sustituye lo que haya detrás por blanco puro dentro del mismo navegador. Si la institución exige otro tono sólido como azul, saca la toma directamente ante una superficie de ese color.',
      },
      {
        q: '¿Cuánto pesa el archivo?',
        a: 'En nuestras pruebas, entre 47 y 61 KB en JPG, así que también sirve para subirla a formularios con límite de 100 KB.',
      },
      {
        q: '¿Y si me piden 4 × 4 cm, 3,5 × 4,5 cm o 26 × 32 mm?',
        a: 'Cada medida tiene su página con el recorte fijado: foto 4x4, foto tamaño pasaporte (3,5 × 4,5 cm), foto tamaño infantil (2,5 × 3 cm) y foto carnet (26 × 32 mm).',
      },
    ],
  },

  '/foto-4x4/': {
    sections: [
      {
        title: 'Foto 4 × 4 cm: cuadrada y a 472 × 472 px',
        body: `<p>La foto 4 × 4 cm es cuadrada, a diferencia de la 3 × 4 o la de pasaporte, que son verticales. Es una medida habitual en credenciales, carnés universitarios y de obra social y fichas de inscripción en Latinoamérica. A 300 ppp, la resolución de una copia fotográfica, son 472 × 472 px, que es lo que descarga esta página en JPG.</p>
<p>Como la foto es cuadrada, queda más espacio a los lados de los hombros que en una vertical. El óvalo del editor marca una cabeza de unos 2,8 cm de alto, centrada y con aire por encima del pelo; si la institución indica otra altura, ajústala con el zoom.</p>`,
      },
      {
        title: 'Seis copias en una foto de 10 × 15',
        body: `<p>En una hoja de 10 × 15 cm caben 6 copias de 4 × 4 cm (2 columnas y 3 filas) con 2 mm entre ellas para cortar. Al pulsar «Lámina 10 × 15 cm para imprimir» descargas esa hoja a 300 ppp y la imprimes como una foto normal en una tienda o máquina de revelado, sin «ajustar a la página» para que cada copia mida exactamente 4 cm.</p>`,
      },
    ],
    faqs: [
      {
        q: '¿Puedo usar una foto 3 × 4 si me piden 4 × 4?',
        a: 'No conviene: la 3 × 4 es vertical y la 4 × 4 es cuadrada, así que al pegarla o subirla quedaría deformada o recortada. Esta página recorta directamente a cuadrado.',
      },
      {
        q: '¿Cuánto pesa el archivo para subirlo a un formulario?',
        a: 'Con nuestra foto de ejemplo, el JPG de 472 × 472 px pesa 58 KB. Si el formulario pide menos, baja la calidad en «Recorte y calidad» o fija un peso máximo.',
      },
      {
        q: '¿Puedo poner el fondo blanco?',
        a: 'Sí. Marca «Fondo blanco» bajo la vista previa: la silueta se recorta en tu navegador y lo de detrás pasa a blanco. Funciona mejor con un retrato de frente y bien iluminado.',
      },
    ],
  },

  '/foto-tamano-infantil/': {
    sections: [
      {
        title: 'Medidas de la foto tamaño infantil en México',
        body: `<p>Las <a href="https://consulmex.sre.gob.mx/dallas/images/pdf/recomendaciones.pdf" rel="noopener">recomendaciones de digitalización de la Secretaría de Relaciones Exteriores</a> fijan la foto infantil en 2,5 × 3 cm (1 × 1,2 pulgadas): vertical, 2,5 de ancho por 3 de alto. Digitalizada a 300 ppp son 300 × 360 px, en JPG con compresión media y unos 40 KB en color (30 KB en blanco y negro).</p>
<p>Esta página aplica esas tres condiciones a la vez: recorta a 2,5 × 3, exporta 300 × 360 px y no deja pasar el archivo de 40 KB. Con nuestra foto de ejemplo, el resultado pesó 32 KB.</p>`,
      },
      {
        title: 'Escuela, SEP y trámites: impresa o en archivo',
        body: `<p>Es el tamaño que piden muchas inscripciones escolares, certificados de estudios y credenciales; el <a href="https://www.ipn.mx/assets/files/cecyt19/docs/2025/Estudiantes/Inscripcion%20Modalidad%20Escolarizada/instrucciones-fotografias.pdf" rel="noopener">instructivo de inscripción del IPN</a>, por ejemplo, la pide a color y con fondo blanco. Si te la piden impresa, «Lámina 10 × 15 cm para imprimir» coloca 12 copias en una foto normal de 10 × 15, lista para revelar sin ir a un estudio.</p>`,
      },
    ],
    faqs: [
      {
        q: '¿Cuánto mide la foto infantil en pulgadas?',
        a: '1 × 1,2 pulgadas, que equivalen a 2,5 × 3 cm. En píxeles a 300 ppp, 300 × 360 px.',
      },
      {
        q: '¿Me la aceptan en blanco y negro?',
        a: 'La SRE contempla ambas versiones con las mismas medidas. FotoFormato la guarda en color; si tu escuela la pide en blanco y negro, confírmalo antes, porque la mayoría de instructivos actuales la piden a color.',
      },
      {
        q: '¿Qué diferencia hay con la foto tamaño credencial o pasaporte?',
        a: 'La infantil mide 2,5 × 3 cm. La de credencial o pasaporte es más grande, 3,5 × 4,5 cm, y tiene su propia página con 420 × 540 px y 50 KB.',
      },
    ],
  },

  '/foto-tamano-pasaporte/': {
    sections: [
      {
        title: 'Qué trámites usan 3,5 × 4,5 cm',
        body: `<p>3,5 × 4,5 cm (1,4 × 1,8 pulgadas) es la medida vertical más extendida para documentos de viaje:</p>
<ul>
<li><strong>México, tamaño credencial o pasaporte:</strong> la <a href="https://consulmex.sre.gob.mx/dallas/images/pdf/recomendaciones.pdf" rel="noopener">SRE</a> la digitaliza a 420 × 540 px, JPG y 50 KB.</li>
<li><strong>Visa de Canadá:</strong> el <a href="https://www.canada.ca/en/immigration-refugees-citizenship/services/application/application-forms-guides/temporary-resident-visa-application-photograph-specifications.html" rel="noopener">IRCC</a> pide dos fotos idénticas de al menos 35 × 45 mm, con la cabeza de 31 a 36 mm de la barbilla a la coronilla, fondo blanco o claro y de menos de seis meses.</li>
<li><strong>Visado Schengen (España y resto de la UE):</strong> 35 × 45 mm de frente y sin gafas de sol, según el <a href="https://mzv.gov.cz/jnp/en/information_for_aliens/supporting_documents_overview/photo.html" rel="noopener">Código de visados (Reglamento 810/2009)</a>.</li>
</ul>`,
      },
      {
        title: 'Cómo encaja la cabeza',
        body: `<p>El óvalo del editor ocupa el 75 % del alto, unos 34 mm en la copia impresa: dentro del margen de 31–36 mm de Canadá. Al revelar la lámina 10 × 15 salen 6 copias, el triple de las dos que pide Canadá. El archivo sale a 420 × 540 px y como máximo 50 KB (48 KB con nuestra foto de ejemplo), así que también sirve para formularios con límite bajo.</p>`,
      },
    ],
    faqs: [
      {
        q: '¿Sirve para la visa de Estados Unidos?',
        a: 'No. La visa de EE. UU. pide una foto cuadrada de 5 × 5 cm (600 a 1200 px y 240 KB). Usa la página de foto para visa de Estados Unidos.',
      },
      {
        q: '¿Es lo mismo tamaño pasaporte que tamaño credencial?',
        a: 'En México sí: la SRE llama «credencial» a la foto de 3,5 × 4,5 cm y es la que se conoce como tamaño pasaporte. La foto infantil, de 2,5 × 3 cm, es otra medida.',
      },
      {
        q: '¿La puedo hacer con el celular?',
        a: 'Sí. Hazla de frente, a la altura de los ojos, con luz de ventana y sin sombras. Si la pared no es lisa, marca «Fondo blanco» y FotoFormato sustituye el fondo en el propio teléfono.',
      },
    ],
  },

  // Portuguese (Brazil). Same measurements as the Spanish guides, written for
  // the Brazilian searches (docs/decisions.md, D-2026-12-06-13).
  '/pt/': {
    sections: [
      {
        title: 'O que dá para fazer no FotoFormato',
        body: `<p>O FotoFormato prepara uma foto para enviar a outro site em um só passo: muda o formato, ajusta o tamanho do arquivo e recorta a imagem na mesma tela. Serve para formulários com limite de KB, fotos do iPhone que um site não aceita e fotos com medida fixa.</p>
<ul>
<li><a href="/pt/comprimir-imagem/">Reduzir o tamanho de uma foto</a> para os KB ou MB que o formulário pede, por exemplo <a href="/pt/comprimir-imagem-70-kb/">70 KB</a>.</li>
<li><a href="/pt/converter-heic-para-jpg/">Converter HEIC do iPhone para JPG</a> e <a href="/pt/foto-para-pdf/">foto para PDF</a>, inclusive várias fotos em um único PDF.</li>
<li><a href="/pt/foto-3x4/">Foto 3x4</a> com folha 10 × 15 cm para imprimir e <a href="/pt/foto-perfil-whatsapp/">foto de perfil do WhatsApp</a> sem cortar.</li>
</ul>`,
      },
      {
        title: 'Como ele reduz o tamanho sem estragar a foto',
        body: `<p>Quando a foto não cabe no limite, o FotoFormato primeiro diminui os pixels e mantém a qualidade de compressão acima de um mínimo: uma foto um pouco menor e limpa fica melhor na tela do que uma foto enorme cheia de blocos. Depois ajusta a qualidade para aproveitar quase todo o limite; nos nossos testes, o arquivo final usa entre 97 % e 99 % dos KB permitidos.</p>
<p>Tudo acontece no seu navegador. A foto não é enviada para nenhum servidor, não precisa de cadastro e o download não tem marca d’água.</p>`,
      },
    ],
    faqs: [
      {
        q: 'Quais formatos ele aceita?',
        a: 'JPG, PNG, HEIC e HEIF do iPhone, WebP, AVIF, GIF, BMP e TIFF. Você pode baixar em JPG, PNG, WebP, AVIF, GIF, BMP, TIFF ou PDF.',
      },
      {
        q: 'Funciona no celular?',
        a: 'Sim. No celular você pode escolher a foto da galeria, tirar com a câmera ou abrir dos seus arquivos, e baixar já pronta.',
      },
      {
        q: 'Minhas fotos são enviadas para a internet?',
        a: 'Não. O FotoFormato processa a imagem dentro do seu navegador. A foto não sai do seu dispositivo e nós não conseguimos vê-la.',
      },
    ],
  },

  '/pt/comprimir-imagem/': {
    sections: [
      {
        title: 'Qual resolução sobra em cada limite',
        body: `<p>Medimos com uma foto de câmera de 3712 × 2474 px (9 megapixels, 4 MB) salva em JPG:</p>
<ul>
<li>50 KB: ${benchmark.results[50].pixels}</li>
<li><a href="/pt/comprimir-imagem-70-kb/">70 KB</a>: 946 × 631 px</li>
<li>100 KB: ${benchmark.results[100].pixels}</li>
<li>200 KB: ${benchmark.results[200].pixels}</li>
<li>500 KB: ${benchmark.results[500].pixels}</li>
<li>1 MB: tamanho original (${benchmark.results[1000].pixels})</li>
</ul>
<p>Uma foto com muitos detalhes (folhas, areia, texto pequeno) pesa mais do que uma foto lisa com a mesma resolução, então seus números podem variar um pouco.</p>`,
      },
      {
        title: 'Sem perder qualidade: até onde dá',
        body: `<p>Até cerca de 1 MB, uma foto de celular mantém a resolução inteira e a diferença não aparece na tela. Abaixo disso, algo precisa ceder: o FotoFormato reduz os pixels antes de baixar a qualidade de compressão abaixo de 60 %, porque os blocos e as manchas de cor de uma compressão forte se notam mais do que uma foto menor.</p>
<p>Se não tiver um número exato, o botão «A metade» deixa a foto com metade do tamanho atual.</p>`,
      },
    ],
    faqs: [
      {
        q: 'Ele conta 1 KB como 1000 ou como 1024 bytes?',
        a: 'Conta 1 KB = 1000 bytes. Assim o arquivo fica abaixo do limite tanto se o formulário medir em 1000 quanto em 1024 bytes.',
      },
      {
        q: 'Dá para comprimir várias fotos de uma vez?',
        a: 'Sim, até 30: escolha ou arraste todas juntas. Os mesmos ajustes valem para todas, o limite vale para cada foto e elas são baixadas juntas em um ZIP.',
      },
      {
        q: 'Qual formato é melhor para comprimir?',
        a: 'Para fotos, JPG: é o que qualquer formulário aceita. Se a imagem tiver transparência, o FotoFormato usa WebP para mantê-la. PNG só compensa em capturas de tela ou gráficos com cores chapadas.',
      },
    ],
  },

  '/pt/comprimir-imagem-70-kb/': {
    sections: [
      {
        title: 'O que cabe em 70 KB (Currículo Lattes e formulários)',
        body: `<p>70 KB é o limite máximo de foto exigido pela Plataforma Lattes (Currículo Lattes do CNPq) e por vários editais acadêmicos e concursos no Brasil. Medimos com uma foto de câmera de 3712 × 2474 px (9 megapixels, 4 MB): o FotoFormato a deixou com 69,6 KB e 946 × 631 px em JPG. Com a foto de exemplo do site (1536 × 1024 px), saiu com 69,1 KB e 976 × 651 px.</p>
<p>Cerca de 950 px no lado maior é suficiente para um rosto ou um documento ser lido em uma tela, sem os blocos de compressão pesada.</p>`,
      },
      {
        title: 'Se a foto for para o Lattes ou documento 3x4',
        body: `<p>Quando o formulário também pede uma proporção específica, como 3 × 4 ou quadrada para perfil, recorte antes de comprimir: em «Recorte e qualidade» escolha a proporção, ou use a página de <a href="/pt/foto-3x4/">foto 3x4</a>, que já sai com 354 × 472 px e cerca de 50 a 60 KB, abaixo dos 70 KB do Currículo Lattes sem precisar comprimir mais. Uma foto recortada só no rosto tem menos pixels para guardar e fica mais nítida no mesmo limite.</p>`,
      },
    ],
    faqs: [
      {
        q: 'O arquivo serve para o Currículo Lattes (70 KB)?',
        a: 'Sim. O FotoFormato conta 1 KB = 1000 bytes e deixa o JPG logo abaixo de 70 000 bytes, então passa tanto no Currículo Lattes (CNPq) quanto em formulários que contam 1 KB = 1024 bytes.',
      },
      {
        q: 'Funciona com foto do iPhone em HEIC?',
        a: 'Sim. O HEIC é aberto no navegador e salvo em JPG já com 70 KB ou menos, no mesmo passo.',
      },
      {
        q: 'E se o limite for outro, como 50 ou 100 KB?',
        a: 'Escreva o número em «Limite de tamanho» ou use os botões de 50 KB e 100 KB. A página continua funcionando igual.',
      },
    ],
  },

  '/pt/converter-heic-para-jpg/': {
    sections: [
      {
        title: 'Por que o iPhone salva as fotos em HEIC',
        body: `<p>Desde o iOS 11, a câmera do iPhone salva as fotos em HEIC (formato HEIF) quando a opção «Alta Eficiência» está ativada. O HEIC ocupa menos que o JPG com a mesma qualidade, mas muitos sites, formulários e programas do Windows não abrem esse formato ou o recusam no envio.</p>
<p>Esta página converte o arquivo para JPG no seu navegador. Se o formulário também tiver limite de tamanho, dá para fixá-lo no mesmo passo, por exemplo <a href="/pt/comprimir-imagem-70-kb/">70 KB</a>.</p>`,
      },
      {
        title: 'Como fazer o iPhone tirar fotos em JPG',
        body: '<p>Para não precisar converter toda vez, vá em Ajustes → Câmera → Formatos e escolha «Mais Compatível». A partir daí as fotos novas são salvas em JPG; as que você já tem continuam em HEIC. Ao enviar uma foto pelo WhatsApp ou por e-mail, o iPhone costuma convertê-la para JPG sozinho, mas também a comprime.</p>',
      },
    ],
    faqs: [
      {
        q: 'Perde qualidade ao passar de HEIC para JPG?',
        a: 'Muito pouca: o JPG é salvo com qualidade alta. Só diminui mais se você definir um limite de tamanho que obrigue a comprimir.',
      },
      {
        q: 'Dá para converter HEIC para JPG no Windows sem instalar nada?',
        a: 'Sim. Abra esta página no navegador, escolha o arquivo HEIC e baixe o JPG. Não precisa instalar extensões nem programas.',
      },
      {
        q: 'O JPG mantém a localização e os dados EXIF?',
        a: 'Não. O JPG baixado não guarda os metadados da foto original, como a localização GPS ou o modelo do celular.',
      },
    ],
  },

  '/pt/foto-para-pdf/': {
    sections: [
      {
        title: 'O que vai dentro do PDF',
        body: `<p>Uma página A4 ou Carta por foto, com a foto centralizada, margem de 1 cm e a orientação da própria foto (retrato ou paisagem). Dentro vai a foto em JPG, então o PDF pesa quase o mesmo que esse JPG: menos de 1 KB a mais. É uma imagem: o texto que aparece na foto (por exemplo, de um papel fotografado) não pode ser selecionado nem pesquisado.</p>
<p>No Brasil o papel comum é o A4 (210 × 297 mm). Escolha Carta (216 × 279 mm) só se o documento for impresso nos Estados Unidos ou em outro país que use esse padrão.</p>`,
      },
      {
        title: 'PDF com tamanho máximo',
        body: `<p>Muitos sistemas só aceitam anexos PDF de 1 MB, 500 KB ou menos. Escreva esse limite em «Tamanho máximo do arquivo» e o PDF sai abaixo dele. Com uma foto de câmera de 9 megapixels (4 MB), o PDF ficou com 1,98 MB sem limite, 975 KB com 1 MB e 197 KB com 200 KB, a 1720 × 1146 px: ainda legível em uma folha impressa.</p>`,
      },
    ],
    faqs: [
      {
        q: 'Dá para juntar várias fotos em um único PDF?',
        a: 'Sim: escolha até 30 fotos de uma vez e elas são salvas em um só PDF, uma por página. Se você definir um tamanho máximo, ele vale para o PDF inteiro.',
      },
      {
        q: 'O PDF guarda a localização ou os dados da foto?',
        a: 'Não. O PDF contém só a imagem: não leva dados EXIF, localização GPS, modelo do celular nem nome do autor.',
      },
      {
        q: 'A foto perde qualidade ao virar PDF?',
        a: 'A foto é salva dentro do PDF como JPG com qualidade de 90 %. Só diminui mais se você definir um tamanho máximo que obrigue a comprimir.',
      },
    ],
  },

  '/pt/foto-3x4/': {
    sections: [
      {
        title: 'Foto 3x4 em pixels',
        body: `<p>3 × 4 cm (3 de largura por 4 de altura) é o padrão brasileiro para RG, carteira de trabalho, matrícula escolar, concursos públicos e currículo. A 300 dpi, a resolução de uma cópia fotográfica, são 354 × 472 px, que é o que esta página baixa.</p>
<p>O recorte já está nessa proporção. Mova e amplie a foto até a cabeça preencher o oval tracejado, centralizada e com um pouco de espaço acima.</p>`,
      },
      {
        title: 'Folha para imprimir',
        body: `<p>O botão «Folha 10 × 15 cm para imprimir» gera uma folha de 10 × 15 cm com 8 cópias de 3 × 4 cm em tamanho real e uma linha fina de corte. Ela é impressa como uma foto 10 × 15 comum em qualquer loja ou máquina de revelação. Para as cópias saírem com 3 × 4 cm, imprima sem «ajustar à página» e sem «sem bordas».</p>`,
      },
    ],
    faqs: [
      {
        q: 'Dá para colocar fundo branco?',
        a: 'Sim. Depois de abrir a imagem, marque «Fundo branco» abaixo da prévia. A remoção acontece só no navegador sem enviar arquivos, mas o recorte fica mais limpo em retratos com boa iluminação de frente e sem objetos atrás da cabeça.',
      },
      {
        q: 'Qual o tamanho do arquivo?',
        a: 'Nos nossos testes, entre 47 e 61 KB em JPG, então também serve para formulários com limite de 70 ou 100 KB.',
      },
      {
        q: 'Posso tirar a foto com o celular?',
        a: 'Sim. A câmera de qualquer celular atual tem muito mais resolução do que os 354 × 472 px de uma foto 3x4. Peça para outra pessoa tirar a foto a alguns passos de distância: numa selfie de perto o nariz parece maior.',
      },
    ],
  },

  '/pt/foto-perfil-whatsapp/': {
    sections: [
      {
        title: 'Por que o WhatsApp corta a sua foto',
        body: `<p>O WhatsApp guarda a foto de perfil quadrada e a mostra dentro de um círculo nas conversas, nos contatos e nos grupos. Se você escolhe uma foto em pé ou deitada, o app obriga a encaixá-la em um quadrado e corta o que sobra: numa foto de grupo deitada, as pessoas das pontas.</p>
<p>Esta página abre o editor com «Foto inteira» marcada: a foto cabe inteira em um quadrado de 640 × 640 px e o espaço livre é preenchido com a própria foto desfocada, branco ou preto. Ao enviar esse quadrado, o recorte do WhatsApp já coincide com a foto e nada se perde.</p>`,
      },
      {
        title: 'O que aparece dentro do círculo',
        body: `<p>O círculo da prévia é o que os seus contatos veem nas conversas; os cantos só aparecem quando alguém abre a sua foto. Uma foto deitada 3:2 ocupa a faixa central do quadrado, 427 dos 640 px de altura, e o círculo corta os cantos: se alguém ficar na borda, aumente um pouco o zoom ou mova a foto. O WhatsApp não publica uma medida oficial; com uma foto de câmera de 9 megapixels, o arquivo final ficou com 640 × 640 px e 81 KB.</p>`,
      },
    ],
    faqs: [
      {
        q: 'Por que a minha foto de perfil fica borrada no WhatsApp?',
        a: 'Quase sempre porque a foto de partida já era pequena: um print da tela, uma foto recebida pelo WhatsApp (que as comprime ao enviar) ou um recorte pequeno de uma foto de grupo. Use a foto original da câmera.',
      },
      {
        q: 'Serve para a foto de um grupo do WhatsApp?',
        a: 'Sim. A foto do grupo também é quadrada e aparece em um círculo, então funciona igual.',
      },
      {
        q: 'E se eu preferir recortar a foto?',
        a: 'Desmarque «Foto inteira» e use o zoom para enquadrar só a parte que você quer dentro do círculo.',
      },
    ],
  },

  // English (/en/). Same real engine measurements and official requirements.
  '/en/': {
    sections: [
      {
        title: 'Everything FotoFormato prepares in one workspace',
        body: `<p>FotoFormato gets a photo ready to upload elsewhere in a single pass: convert file formats, fit a KB or MB limit, resize pixel dimensions, and crop to platform or document rules right in the same screen.</p>
<ul>
<li><a href="/en/compress-image/">Compress images to a KB or MB limit</a> for upload forms, job portals, or strict web attachments without guesswork.</li>
<li><a href="/en/heic-to-jpg/">Convert iPhone HEIC photos to JPG</a> when desktop software or websites refuse Apple’s High Efficiency format.</li>
<li><a href="/en/photo-to-pdf/">Convert single photos or batches into a PDF</a> sized for A4 or US Letter paper with optional file-size control.</li>
<li><a href="/en/us-visa-photo/">Format a US visa (DS-160) photo</a> at 600–1200 px square, JPG under 240 KB, plus a 4 × 6 in printable sheet.</li>
</ul>`,
      },
      {
        title: 'Private by architecture: works offline too',
        body: `<p>Every decode, resize, crop, PDF wrap, and ZIP archive runs inside your browser with WebAssembly and HTML5 Canvas. Photos, filenames, and EXIF GPS location never leave your device, and exported files strip source metadata automatically. Once loaded, core tools also keep working offline in airplane mode.</p>`,
      },
    ],
    faqs: [
      {
        q: 'Which image formats can I open and save?',
        a: 'Open JPG, PNG, iPhone HEIC/HEIF, WebP, AVIF, GIF, BMP, or TIFF files. Export as JPG, PNG, WebP, AVIF, still GIF, BMP, TIFF, single or multi-page PDF, or a batch ZIP of up to 30 photos.',
      },
      {
        q: 'Does FotoFormato upload my photos to a server?',
        a: 'No. Processing happens locally in browser memory. Nothing is stored or seen by any server, no account is needed, and downloads carry zero watermarks.',
      },
      {
        q: 'How does it handle transparent PNG images under a file-size limit?',
        a: 'In Auto mode, images with real transparent pixels switch to WebP under a weight limit to keep transparency; opaque PNG screenshots switch to JPG for maximum compatibility.',
      },
    ],
  },

  '/en/heic-to-jpg/': {
    sections: [
      {
        title: 'Why iPhones save photos as HEIC and when JPG is needed',
        body: `<p>Since iOS 11, Apple devices save camera shots in HEIC (HEIF container) whenever "High Efficiency" storage is enabled. While HEIC keeps smaller files on your phone, Windows viewers, government upload portals, and older CMS forms regularly reject <code>.heic</code> attachments.</p>
<p>This converter decodes HEIC locally in your browser using WebAssembly and outputs a standard JPG with high visual fidelity. Unlike cloud converters, personal documents and ID snapshots never touch an external server, and EXIF metadata such as GPS coordinates is omitted.</p>`,
      },
      {
        title: 'Convert to JPG and hit a KB target together',
        body: `<p>Many forms that reject HEIC also enforce a strict upload cap. Instead of running two separate tools, type a limit in KB or MB before exporting — or jump straight to <a href="/en/compress-image/">compression with a file size limit</a> or <a href="/en/photo-to-pdf/">photo to PDF</a>. You can also drop up to 30 HEIC files at once and download all converted JPGs inside a single ZIP archive.</p>`,
      },
    ],
    faqs: [
      {
        q: 'Can I convert HEIC to JPG on Windows without installing codecs?',
        a: 'Yes. Open this page in Edge, Chrome, or Firefox, select your HEIC file or drop up to 30 photos, and download standard JPGs without installing Microsoft Store extensions.',
      },
      {
        q: 'Does converting HEIC to JPG reduce picture quality?',
        a: 'By default JPG exports at 90% quality, preserving full resolution. Quality or dimensions only drop if you specify a strict KB or MB limit.',
      },
      {
        q: 'How do I stop my iPhone from shooting in HEIC?',
        a: 'On iPhone go to Settings → Camera → Formats and pick "Most Compatible". Future camera photos save as JPG, while existing HEIC files can be converted here anytime.',
      },
    ],
  },

  '/en/compress-image/': {
    sections: [
      {
        title: 'Clean compression without blocky artifacts',
        body: `<p>Ordinary compressors crush JPEG quality down to 10% just to keep huge 12-megapixel dimensions, leaving heavy color banding and blocks around faces or text. FotoFormato protects visual clarity by keeping compression quality at or above 60%, shrinking pixel dimensions when necessary, and looking for the best quality that fits the limit.</p>
<p>Testing a real 9 MP camera photo (3712 × 2474 px, 4.0 MB) produced these JPG results:</p>
<ul>
<li>50 KB limit: 49.8 KB at 790 × 527 px.</li>
<li>100 KB limit: 99.3 KB at 1131 × 754 px.</li>
<li>200 KB limit: 196 KB at 1721 × 1147 px.</li>
<li>500 KB limit: 499 KB at 3023 × 2015 px.</li>
<li>Under 1 MB: 975 KB at full 3712 × 2474 px resolution.</li>
</ul>`,
      },
      {
        title: 'Decimal KB/MB and batch compression',
        body: `<p>Because upload validators sometimes treat 1 KB as 1000 bytes and others as 1024 bytes, FotoFormato enforces 1 KB = 1000 bytes and 1 MB = 1,000,000 bytes (with the "Under 1 MB" preset capped at 999,999 bytes). Need to shrink multiple files? Drop up to 30 images at once; each output respects your limit and downloads in a single ZIP.</p>`,
      },
    ],
    faqs: [
      {
        q: 'What if I just want a smaller photo without picking a number?',
        a: 'Click "Half size" to automatically target 50% of the current file weight, or adjust exact width and height in pixels under Resize.',
      },
      {
        q: 'Can I compress iPhone HEIC files directly to KB?',
        a: 'Yes. HEIC inputs automatically export as JPG when a size limit is set, saving a step compared to standalone HEIC converters.',
      },
      {
        q: 'Does compressing remove photo location metadata?',
        a: 'Yes. Re-encoding on canvas strips GPS coordinates, camera serial details, and EXIF headers from every exported image.',
      },
    ],
  },

  '/en/photo-to-pdf/': {
    sections: [
      {
        title: 'Exact PDF layout without re-encoding bloat',
        body: `<p>FotoFormato places each photo centered with a clean 1 cm margin on A4 (210 × 297 mm) or US Letter (216 × 279 mm) pages, automatically matching portrait or landscape orientation. Rather than inflating files inside bulky PDF wrappers, the JPEG stream embeds directly via DCTDecode, adding less than 1 KB of PDF overhead.</p>
<p>Measurements with our 9 MP camera sample (4.0 MB): unrestricted Letter or A4 output weighs 1.98 MB at full resolution; capped at 1 MB it outputs 975 KB; capped at 200 KB it outputs 197 KB at 1720 × 1146 px (around 170 ppi on US Letter, clearly legible for scanned paperwork).</p>`,
      },
      {
        title: 'Combine up to 30 photos into one PDF under a weight cap',
        body: `<p>Select or drag multiple JPG, PNG, or <a href="/en/heic-to-jpg/">iPhone HEIC</a> photos together to build a single multi-page PDF locally. If a government or HR portal enforces a total PDF limit (such as 1 MB or 2 MB), enter that cap once and the engine budgets bytes across all pages automatically.</p>`,
      },
    ],
    faqs: [
      {
        q: 'Should I choose A4 or US Letter?',
        a: 'Pick US Letter for United States, Canada, and most Americas print/filing workflows; pick A4 for Europe, UK, Australia, and international forms.',
      },
      {
        q: 'Is scanned text inside the PDF searchable?',
        a: 'No. This creates an image-based PDF 1.4 without OCR text layers, keeping file sizes small and preventing accidental text corruption.',
      },
      {
        q: 'Does the generated PDF keep EXIF or author metadata?',
        a: 'No. No author tag, creation app signature, camera model, or GPS coordinates are written into the PDF.',
      },
    ],
  },

  '/en/us-visa-photo/': {
    sections: [
      {
        title: 'Official DS-160 digital photo specifications',
        body: `<p>According to the <a href="https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos/digital-image-requirements.html" rel="noopener">U.S. Department of State</a>, digital photos uploaded to the DS-160 or Diversity Visa form must be a color square JPG between 600 × 600 px and 1200 × 1200 px, weighing 240 KB or less.</p>
<p>This tool locks those rules in advance: square 1:1 crop, JPG output, minimum 600 px edge, and 240 KB limit. Testing a 9 MP portrait produced a sharp 1200 × 1200 px JPG at 239 KB. Use the dashed oval guide to keep your head (chin to top of hair) at roughly 50–69% of image height.</p>`,
      },
      {
        title: '2 × 2 inch printable sheet on 4 × 6 photo paper',
        body: `<p>Need physical copies for a consulate interview? After preparing your digital photo, click "4 × 6 in printable sheet" to download a 10 × 15 cm (4 × 6 in) 300 ppi sheet containing 2 exact 2 × 2 inch (51 × 51 mm) photos with thin cut guides. Print at any pharmacy or photo kiosk without "fit to page" scaling.</p>`,
      },
    ],
    faqs: [
      {
        q: 'Does FotoFormato replace the background with white?',
        a: 'Yes. Once your photo is open, check "White background" below the preview. Background removal runs locally in your browser without uploading files, though starting from an evenly lit portrait against a clean wall produces the sharpest cutout.',
      },
      {
        q: 'Can I wear eyeglasses in a US visa photo?',
        a: 'No. Since November 1, 2016, eyeglasses are not allowed in US visa or passport photos except for rare documented medical reasons.',
      },
      {
        q: 'Why does the DS-160 tool save 1200 × 1200 px instead of 600 × 600 px?',
        a: 'The Department of State accepts any square dimension from 600 × 600 up to 1200 × 1200 px under 240 KB. Choosing the largest size that fits 240 KB preserves maximum facial detail.',
      },
    ],
  },
};
