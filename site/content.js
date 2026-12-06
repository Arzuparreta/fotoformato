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
<li><a href="/comprimir-imagen/">Comprimir una imagen</a> al peso exacto que pide un formulario: <a href="/comprimir-imagen-50-kb/">50 KB</a>, <a href="/comprimir-imagen-100-kb/">100 KB</a>, <a href="/comprimir-imagen-200-kb/">200 KB</a>, <a href="/comprimir-imagen-500-kb/">500 KB</a>, <a href="/comprimir-imagen-1-mb/">menos de 1 MB</a> o <a href="/comprimir-imagen-2-mb/">2 MB</a>.</li>
<li><a href="/heic-a-jpg/">Convertir fotos HEIC del iPhone a JPG</a> para webs y programas que no abren HEIC.</li>
<li>Recortar una foto de perfil cuadrada para <a href="/foto-perfil/linkedin/">LinkedIn</a>, <a href="/foto-perfil/github/">GitHub</a> y otras redes.</li>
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

  '/heic-a-jpg/': {
    sections: [
      {
        title: 'Por qué tu iPhone guarda las fotos en HEIC',
        body: `<p>Desde iOS 11, la cámara del iPhone guarda las fotos en HEIC (formato HEIF) cuando está activada la opción «Alta eficiencia». HEIC ocupa menos que JPG con la misma calidad, pero muchas webs, formularios y programas de Windows no lo abren o lo rechazan al subirlo.</p>
<p>Esta página convierte el archivo a JPG, que acepta prácticamente cualquier sitio. Si además el formulario tiene un límite de peso, puedes fijarlo en el mismo paso: por ejemplo, <a href="/comprimir-imagen-200-kb/">200 KB</a> o <a href="/comprimir-imagen-1-mb/">menos de 1 MB</a>.</p>`,
      },
      {
        title: 'Cómo convertir HEIC a JPG',
        body: `<ol>
<li>Pulsa «Elegir foto» y selecciona el archivo .heic o .heif. En el iPhone puedes elegirlo directamente de la galería.</li>
<li>El formato de salida ya está fijado en JPG. Si lo necesitas, añade un límite de peso o recorta la foto.</li>
<li>Pulsa «Convertir a JPG» y descarga el resultado.</li>
</ol>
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
        a: 'Ahora mismo FotoFormato prepara una foto cada vez. Al descargar una, pulsa «Cambiar foto» para preparar la siguiente con los mismos ajustes.',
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
<p>Si recortas la foto antes, por ejemplo dejando solo la cara y los hombros, los 50 KB se reparten en menos superficie y la imagen sale más nítida. Usa «Recorte y calidad» → «Recorte» y elige la proporción que pide el formulario.</p>`,
      },
      {
        title: 'Pasos',
        body: `<ol>
<li>Elige la foto: JPG, PNG, HEIC del iPhone, WebP y otros formatos.</li>
<li>El límite de 50 KB ya está puesto.</li>
<li>Si quieres, recorta la foto en «Recorte y calidad».</li>
<li>Pulsa «Comprimir a 50 KB» y descarga el JPG.</li>
</ol>
<p>Si 50 KB te parece demasiado poco para tu foto, comprueba si el formulario admite <a href="/comprimir-imagen-100-kb/">100 KB</a>.</p>`,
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
      {
        title: 'Pasos',
        body: `<ol>
<li>Elige la foto. Puedes abrir fotos HEIC del iPhone directamente.</li>
<li>El límite de 100 KB ya está puesto. Si el formulario pide otro peso, cámbialo.</li>
<li>Pulsa «Comprimir a 100 KB». El resultado muestra el peso antes y después y las dimensiones finales.</li>
<li>Descarga la foto y súbela al formulario.</li>
</ol>`,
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
<p>${measured(200)} A ese tamaño la foto se ve nítida incluso a pantalla completa en un ordenador portátil.</p>`,
      },
      {
        title: 'Pasos',
        body: `<ol>
<li>Elige la foto: JPG, PNG, WebP o HEIC del iPhone.</li>
<li>El límite de 200 KB ya está puesto.</li>
<li>Si el formulario pide una forma concreta (cuadrada, vertical), recórtala en «Recorte y calidad».</li>
<li>Pulsa «Comprimir a 200 KB» y descarga el JPG.</li>
</ol>
<p>Si tu foto es un HEIC del iPhone, la misma página la convierte a JPG mientras la comprime. No hace falta pasar antes por <a href="/heic-a-jpg/">HEIC a JPG</a>.</p>`,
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
<p>${measured(500)} Es decir, la foto conserva más del 80 % de su ancho original y se puede ampliar sin que se note la compresión.</p>`,
      },
      {
        title: 'Pasos',
        body: `<ol>
<li>Elige la foto o arrástrala a la página.</li>
<li>El límite de 500 KB ya está puesto.</li>
<li>Pulsa «Comprimir a 500 KB» y descarga el resultado.</li>
</ol>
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
<p>${measured(1000)} Con 1 MB normalmente basta con ajustar la compresión: la foto conserva su resolución completa.</p>`,
      },
      {
        title: 'Por qué el límite queda en 999 KB',
        body: '<p>Esta página deja el archivo estrictamente por debajo de 1 MB (como máximo 999.999 bytes). Algunos formularios rechazan un archivo de exactamente 1 MB porque comprueban «menos de 1 MB»; así evitas ese rechazo. Si el formulario cuenta 1 MB como 1.048.576 bytes, el archivo también cumple.</p>',
      },
      {
        title: 'Pasos',
        body: `<ol>
<li>Elige la foto: JPG, PNG, WebP o HEIC del iPhone.</li>
<li>El límite «Menos de 1 MB» ya está puesto.</li>
<li>Pulsa «Comprimir a menos de 1 MB» y descarga el resultado.</li>
</ol>
<p>Si el formulario admite más, tienes también <a href="/comprimir-imagen-2-mb/">comprimir a 2 MB</a>.</p>`,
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
<p>${measured(2000)} Con 2 MB la foto mantiene su resolución completa y la compresión apenas se nota.</p>`,
      },
      {
        title: 'Pasos',
        body: `<ol>
<li>Elige la foto o arrástrala a la página. Las fotos HEIC del iPhone se convierten a JPG en el mismo paso.</li>
<li>El límite de 2 MB ya está puesto.</li>
<li>Pulsa «Comprimir a 2 MB» y descarga la foto.</li>
</ol>
<p>Si la plataforma pide menos peso, usa <a href="/comprimir-imagen-1-mb/">menos de 1 MB</a> o <a href="/comprimir-imagen-500-kb/">500 KB</a>.</p>`,
      },
    ],
    faqs: [
      {
        q: '¿Cuenta 2 MB como 2.000.000 o 2.097.152 bytes?',
        a: 'FotoFormato cuenta 2 MB = 2.000.000 bytes, el valor más bajo de los dos. El archivo cumple en ambos casos.',
      },
      {
        q: '¿Qué hago si la foto ya pesa menos de 2 MB?',
        a: 'Puedes descargarla igual: FotoFormato la guarda con calidad alta sin reducirla más. Si solo necesitas cambiar el formato, elige el formato de salida que quieras.',
      },
    ],
  },

  '/foto-perfil/github/': {
    sections: [
      {
        title: 'Requisitos de la foto de perfil de GitHub',
        body: '<p>Según la documentación de GitHub, la foto de perfil debe ser PNG, JPG o GIF, pesar menos de 1 MB y medir menos de 3000 × 3000 px. GitHub recomienda unos 500 × 500 px para que se vea bien, y la muestra recortada en un círculo.</p><p>Esta página abre el editor con esos ajustes: recorte cuadrado de 500 × 500 px, límite de 1 MB y una guía circular para que veas cómo quedará tu cara dentro del círculo.</p>',
      },
      {
        title: 'Pasos',
        body: `<ol>
<li>Elige tu foto. Puedes usar una foto HEIC del iPhone.</li>
<li>Mueve y amplía el recorte hasta que tu cara quede centrada dentro de la guía circular.</li>
<li>Pulsa «Preparar para GitHub» y descarga la foto.</li>
<li>Pulsa «Ir a los ajustes de GitHub» y, en Public profile → Profile picture → Edit, sube la foto descargada.</li>
</ol>`,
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
      {
        title: 'Pasos',
        body: `<ol>
<li>Elige tu foto.</li>
<li>Ajusta el zoom y la posición hasta que la cara quede dentro de la guía circular.</li>
<li>Pulsa «Preparar para LinkedIn» y descarga la foto.</li>
<li>En LinkedIn, entra en tu perfil, pulsa sobre tu foto y sube el archivo descargado.</li>
</ol>`,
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
};
