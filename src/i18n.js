// Translations for non-Spanish pages (/pt/ and /en/). The interface is written
// in Spanish; these dictionaries translate it in two places:
// - at build time, the static HTML of localized pages (site/pages.js), so
//   search engines read the page's language;
// - in the browser, text that the editor writes later (labels, notes, errors).
// The engine keeps its Spanish messages, so telemetry classifies errors the same
// way in every language.

const pt = {
  exact: new Map(Object.entries({
    // Page chrome
    Herramientas: 'Ferramentas',
    'Herramientas de foto': 'Ferramentas de foto',
    'Atajos relacionados': 'Atalhos relacionados',
    Privacidad: 'Privacidade',
    'Activa JavaScript para usar FotoFormato.': 'Ative o JavaScript para usar o FotoFormato.',
    'FotoFormato: comprime, convierte y recorta tus fotos sin subirlas': 'FotoFormato: comprima, converta e recorte suas fotos sem enviá-las',
    // Drop zone
    a: 'para',
    'Elegir foto': 'Escolher foto',
    'o arrastra aquí una o varias': 'ou arraste uma ou várias aqui',
    'De tu galería, la cámara o tus archivos': 'Da galeria, da câmera ou dos seus arquivos',
    'Probar ejemplo': 'Testar com um exemplo',
    Garantías: 'Garantias',
    'Tus fotos no salen de tu dispositivo': 'Suas fotos não saem do seu dispositivo',
    'Gratis y sin registro': 'Grátis e sem cadastro',
    'Sin marca de agua': 'Sem marca d’água',
    'Elegir archivo de imagen': 'Escolher arquivo de imagem',
    // Stage
    'Cambiar foto': 'Trocar foto',
    'Usar mi foto': 'Usar minha foto',
    'Foto de ejemplo': 'Foto de exemplo',
    'Abriendo foto…': 'Abrindo foto…',
    'Vista previa de la foto': 'Prévia da foto',
    'Vista previa del recorte': 'Prévia do recorte',
    Centrar: 'Centralizar',
    'Foto completa': 'Foto inteira',
    'Relleno de la foto completa': 'Preenchimento da foto inteira',
    'Fondo difuminado': 'Fundo desfocado',
    'Fondo blanco': 'Fundo branco',
    'Fondo negro': 'Fundo preto',
    Posición: 'Posição',
    // Inspector
    Quitar: 'Remover',
    'Límite de peso': 'Limite de tamanho',
    'Peso máximo': 'Tamanho máximo do arquivo',
    'La mitad': 'A metade',
    'Límite exacto': 'Limite exato',
    'Quitar límite': 'Remover limite',
    'Unidad del límite': 'Unidade do limite',
    'Cambiar tamaño': 'Redimensionar',
    Ancho: 'Largura',
    Alto: 'Altura',
    'Mantener proporción': 'Manter proporção',
    'Formato de salida': 'Formato de saída',
    'Otros formatos': 'Outros formatos',
    'Otros ▾': 'Outros ▾',
    'Otros ▴': 'Outros ▴',
    'Red o plataforma': 'Rede ou plataforma',
    'Recorte y calidad': 'Recorte e qualidade',
    'Sin recortar': 'Sem recortar',
    'Cuadrada (1:1)': 'Quadrada (1:1)',
    'Móvil (9:16)': 'Celular (9:16)',
    'Panorámica (16:9)': 'Panorâmica (16:9)',
    'Tamaño máximo': 'Dimensão máxima',
    Calidad: 'Qualidade',
    Ninguno: 'Nenhum',
    'El fondo transparente quedará blanco.': 'O fundo transparente ficará branco.',
    'Puede tardar unos segundos.': 'Pode levar alguns segundos.',
    // Output
    'Descargar foto': 'Baixar foto',
    Compartir: 'Compartilhar',
    'Procesando…': 'Processando…',
    'Cumple el límite de peso': 'Dentro do limite de tamanho',
    'Quitando fondo…': 'Removendo fundo…',
    'Lámina 10 × 15 cm para imprimir': 'Folha 10 × 15 cm para imprimir',
  })),
  patterns: [
    ['La foto se recorta a esta proporción. Para no recortar nada, marca «Foto completa» en la vista previa.',
      'A foto é recortada nessa proporção. Para não cortar nada, marque «Foto inteira» na prévia.'],
    ['Ampliar no añade detalle: la foto se verá más suave que la original.',
      'Ampliar não adiciona detalhes: a foto ficará mais suave que a original.'],
    [/^(\d+) fotos seleccionadas\. Los ajustes se aplican a todas; en las demás, el recorte se centra\./,
      '$1 fotos selecionadas. Os ajustes valem para todas; nas outras, o recorte fica centralizado.'],
    [/ Se usarán las (\d+) primeras\./, ' Serão usadas as $1 primeiras.'],
    [/^Procesando (\d+) de (\d+)…$/, 'Processando $1 de $2…'],
    [/^Descargar PDF \((\d+) páginas\)$/, 'Baixar PDF ($1 páginas)'],
    [/^Descargar ZIP \((\d+) fotos\)$/, 'Baixar ZIP ($1 fotos)'],
    [/^No se pudieron preparar (\d+): /, 'Não foi possível preparar $1: '],
    [/^Hasta /, 'Até '],
    [/ · Hasta /, ' · Até '],
    [/ a 300 ppp$/, ' a 300 dpi'],
    // Engine and file errors
    ['No se pudo compartir. Usa «Descargar».', 'Não foi possível compartilhar. Use «Baixar».'],
    ['No se pudo preparar ninguna de las fotos.', 'Não foi possível preparar nenhuma das fotos.'],
    ['No se pudo quitar el fondo. Prueba con otra foto.', 'Não foi possível remover o fundo. Tente com outra foto.'],
    ['No se pudo cargar el ejemplo. Elige una foto para continuar.', 'Não foi possível carregar o exemplo. Escolha uma foto para continuar.'],
    [/^El navegador no pudo guardar la imagen en formato ([^.]+)\./, 'O navegador não conseguiu salvar a imagem no formato $1.'],
    ['El navegador no pudo dibujar la imagen.', 'O navegador não conseguiu desenhar a imagem.'],
    ['El navegador no pudo abrir la imagen.', 'O navegador não conseguiu abrir a imagem.'],
    ['El navegador no pudo crear la lámina.', 'O navegador não conseguiu criar a folha.'],
    ['La imagen supera el peso máximo con las dimensiones requeridas. Aumenta el límite o cambia el formato.',
      'A imagem passa do tamanho máximo com as dimensões exigidas. Aumente o limite ou troque o formato.'],
    ['La foto no cabe en una lámina de 10 × 15 cm.', 'A foto não cabe em uma folha de 10 × 15 cm.'],
    ['Elige una imagen de hasta 50 MB.', 'Escolha uma imagem de até 50 MB.'],
    ['Elige una imagen de hasta 64 megapíxeles.', 'Escolha uma imagem de até 64 megapixels.'],
    ['Elige una imagen JPG, PNG, WebP, AVIF, GIF, BMP, TIFF o HEIC / HEIF.', 'Escolha uma imagem JPG, PNG, WebP, AVIF, GIF, BMP, TIFF ou HEIC / HEIF.'],
    ['Elige un formato de salida compatible.', 'Escolha um formato de saída compatível.'],
    [/Elige dimensiones entre 1 y (\d+) píxeles\./, 'Escolha dimensões entre 1 e $1 pixels.'],
    [/Elige un ancho y un alto entre 1 y (\d+) píxeles\./, 'Escolha largura e altura entre 1 e $1 pixels.'],
    ['Elige un relleno válido para la foto completa.', 'Escolha um preenchimento válido para a foto inteira.'],
    ['Elige un tamaño de página A4 o Carta.', 'Escolha uma página A4 ou Carta.'],
    ['Indica un límite de peso positivo y una calidad entre el 10 % y el 100 %.', 'Indique um limite de tamanho positivo e uma qualidade entre 10 % e 100 %.'],
    ['Las dimensiones de la imagen no son válidas.', 'As dimensões da imagem não são válidas.'],
    ['El TIFF no contiene una imagen que se pueda abrir.', 'O TIFF não contém uma imagem que possa ser aberta.'],
    ['No se pudo leer la compresión de este TIFF.', 'Não foi possível ler a compressão deste TIFF.'],
    ['No se pudo cargar el códec HEIF.', 'Não foi possível carregar o codec HEIF.'],
    ['El archivo no contiene una imagen fija que se pueda abrir.', 'O arquivo não contém uma imagem estática que possa ser aberta.'],
    ['No se pudo abrir la imagen principal del archivo HEIF.', 'Não foi possível abrir a imagem principal do arquivo HEIF.'],
    [/^No se pudo abrir la imagen ([^.]+)\./, 'Não foi possível abrir a imagem $1.'],
    ['Prueba con otra imagen.', 'Tente com outra imagem.'],
    ['Se ha cancelado la operación.', 'A operação foi cancelada.'],
  ],
};

const en = {
  exact: new Map(Object.entries({
    // Page chrome
    Herramientas: 'Tools',
    'Herramientas de foto': 'Photo tools',
    'Atajos relacionados': 'Related tools',
    Privacidad: 'Privacy',
    'Activa JavaScript para usar FotoFormato.': 'Enable JavaScript to use FotoFormato.',
    'FotoFormato: comprime, convierte y recorta tus fotos sin subirlas': 'FotoFormato: compress, convert and crop your photos without uploading them',
    // Drop zone
    a: 'to',
    'Elegir foto': 'Choose photo',
    'o arrastra aquí una o varias': 'or drop one or more photos here',
    'De tu galería, la cámara o tus archivos': 'From your gallery, camera or files',
    'Probar ejemplo': 'Try example',
    Garantías: 'Guarantees',
    'Tus fotos no salen de tu dispositivo': 'Your photos never leave your device',
    'Gratis y sin registro': 'Free, no sign-up',
    'Sin marca de agua': 'No watermark',
    'Elegir archivo de imagen': 'Choose image file',
    // Stage
    'Cambiar foto': 'Change photo',
    'Usar mi foto': 'Use my photo',
    'Foto de ejemplo': 'Example photo',
    'Abriendo foto…': 'Opening photo…',
    'Vista previa de la foto': 'Photo preview',
    'Vista previa del recorte': 'Crop preview',
    Centrar: 'Center',
    'Foto completa': 'Fit whole photo',
    'Relleno de la foto completa': 'Whole photo background fill',
    'Fondo difuminado': 'Blurred background',
    'Fondo blanco': 'White background',
    'Fondo negro': 'Black background',
    Posición: 'Position',
    // Inspector
    Quitar: 'Remove',
    Requisitos: 'Requirements',
    'Ir a los ajustes de GitHub': 'Open GitHub settings',
    'Límite de peso': 'Size limit',
    'Peso máximo': 'Max file size',
    'La mitad': 'Half size',
    'Menos de 1 MB': 'Under 1 MB',
    'Límite exacto': 'Exact limit',
    'Quitar límite': 'Clear limit',
    'Unidad del límite': 'Size unit',
    'Cambiar tamaño': 'Resize',
    Ancho: 'Width',
    Alto: 'Height',
    'Mantener proporción': 'Keep aspect ratio',
    Formato: 'Format',
    'Formato de salida': 'Output format',
    'Otros formatos': 'Other formats',
    'Otros ▾': 'More ▾',
    'Otros ▴': 'More ▴',
    Página: 'Page',
    'A4 (210 × 297 mm)': 'A4 (210 × 297 mm)',
    'Carta (216 × 279 mm)': 'US Letter (216 × 279 mm)',
    'Red o plataforma': 'Network or platform',
    'Foto de perfil': 'Profile photo',
    'Recorte y calidad': 'Crop and quality',
    Recorte: 'Crop',
    'Sin recortar': 'No crop',
    'Cuadrada (1:1)': 'Square (1:1)',
    'Vertical (4:5)': 'Portrait (4:5)',
    'Móvil (9:16)': 'Mobile (9:16)',
    'Horizontal (4:3)': 'Landscape (4:3)',
    'Panorámica (16:9)': 'Widescreen (16:9)',
    'Tamaño máximo': 'Max dimension',
    Calidad: 'Quality',
    Ninguno: 'None',
    'Visa de Estados Unidos': 'US Visa',
    'Foto carnet 26 × 32 mm': 'ID photo 26 × 32 mm',
    'Foto 3 × 4 cm': '3 × 4 cm photo',
    'Cuadrada de 600 a 1200 px · JPG · Máx. 240 KB': 'Square 600–1200 px · JPG · Max 240 KB',
    'El fondo transparente quedará blanco.': 'Transparent background will become white.',
    'Puede tardar unos segundos.': 'This may take a few seconds.',
    // Output
    'Descargar foto': 'Download photo',
    Compartir: 'Share',
    'Procesando…': 'Processing…',
    'Cumple el límite de peso': 'Meets the file size limit',
    'Quitando fondo…': 'Removing background…',
    'Lámina 10 × 15 cm para imprimir': '4 × 6 in printable sheet',
  })),
  patterns: [
    ['La foto se recorta a esta proporción. Para no recortar nada, marca «Foto completa» en la vista previa.',
      'The photo is cropped to this ratio. To keep the whole photo, check "Fit whole photo" under the preview.'],
    ['Ampliar no añade detalle: la foto se verá más suave que la original.',
      'Enlarging does not add detail: the photo will look softer than the original.'],
    [/^(\d+) fotos seleccionadas\. Los ajustes se aplican a todas; en las demás, el recorte se centra\./,
      '$1 photos selected. Settings apply to all of them; crops are centered on the rest.'],
    [/ Se usarán las (\d+) primeras\./, ' Using the first $1.'],
    [/ · (\d+) de (\d+)$/, ' · $1 of $2'],
    [/^Preparar (\d+) fotos$/, 'Prepare $1 photos'],
    [/^Procesando (\d+) de (\d+)…$/, 'Processing $1 of $2…'],
    [/^Descargar PDF \((\d+) páginas?\)$/, 'Download PDF ($1 pages)'],
    [/^Descargar ZIP \((\d+) fotos\)$/, 'Download ZIP ($1 photos)'],
    [/^PDF · (\d+) páginas?$/, 'PDF · $1 pages'],
    [/^ZIP · (\d+) fotos$/, 'ZIP · $1 photos'],
    [/^No se pudieron preparar (\d+): /, 'Could not prepare $1: '],
    [/^Máx\. /, 'Max '],
    [/^Hasta /, 'Up to '],
    [/ · Hasta /, ' · Up to '],
    [/ · Menos de /, ' · Under '],
    [/ recomendados$/, ' recommended'],
    [/ a 300 ppp$/, ' at 300 ppi'],
    // Engine and file errors
    ['No se pudo compartir. Usa «Descargar».', 'Could not share. Use "Download photo".'],
    ['No se pudo preparar ninguna de las fotos.', 'Could not prepare any of the photos.'],
    ['No se pudo quitar el fondo. Prueba con otra foto.', 'Could not remove the background. Try another photo.'],
    ['No se pudo cargar el ejemplo. Elige una foto para continuar.', 'Could not load the example. Choose a photo to continue.'],
    [/^El navegador no pudo guardar la imagen en formato ([^.]+)\./, 'The browser could not save the image in $1 format.'],
    ['El navegador no pudo dibujar la imagen.', 'The browser could not draw the image.'],
    ['El navegador no pudo abrir la imagen.', 'The browser could not open the image.'],
    ['El navegador no pudo crear la lámina.', 'The browser could not create the print sheet.'],
    ['La imagen supera el peso máximo con las dimensiones requeridas. Aumenta el límite o cambia el formato.',
      'The image exceeds the size limit with the required dimensions. Increase the limit or change format.'],
    ['La foto no cabe en una lámina de 10 × 15 cm.', 'The photo does not fit on a 4 × 6 in (10 × 15 cm) sheet.'],
    ['Elige una imagen de hasta 50 MB.', 'Choose an image up to 50 MB.'],
    ['Elige una imagen de hasta 64 megapíxeles.', 'Choose an image up to 64 megapixels.'],
    ['Elige una imagen JPG, PNG, WebP, AVIF, GIF, BMP, TIFF o HEIC / HEIF.', 'Choose a JPG, PNG, WebP, AVIF, GIF, BMP, TIFF or HEIC / HEIF image.'],
    ['Elige un formato de salida compatible.', 'Choose a supported output format.'],
    [/Elige dimensiones entre 1 y (\d+) píxeles\./, 'Choose dimensions between 1 and $1 pixels.'],
    [/Elige un ancho y un alto entre 1 y (\d+) píxeles\./, 'Choose width and height between 1 and $1 pixels.'],
    ['Elige un relleno válido para la foto completa.', 'Choose a valid fill for the whole photo.'],
    ['Elige un tamaño de página A4 o Carta.', 'Choose an A4 or US Letter page size.'],
    ['Indica un límite de peso positivo y una calidad entre el 10 % y el 100 %.', 'Enter a positive file size limit and a quality between 10% and 100%.'],
    ['Las dimensiones de la imagen no son válidas.', 'The image dimensions are not valid.'],
    ['El TIFF no contiene una imagen que se pueda abrir.', 'This TIFF does not contain an image that can be opened.'],
    ['No se pudo leer la compresión de este TIFF.', 'Could not read the compression of this TIFF.'],
    ['No se pudo cargar el códec HEIF.', 'Could not load the HEIF codec.'],
    ['El archivo no contiene una imagen fija que se pueda abrir.', 'The file does not contain a still image that can be opened.'],
    ['No se pudo abrir la imagen principal del archivo HEIF.', 'Could not open the primary image in this HEIF file.'],
    [/^No se pudo abrir la imagen ([^.]+)\./, 'Could not open the $1 image.'],
    ['Prueba con otra imagen.', 'Try another image.'],
    ['Se ha cancelado la operación.', 'Operation cancelled.'],
  ],
};

const dictionaries = { pt, en };

function normalizeLang(lang) {
  if (!lang) return 'pt';
  const code = String(lang).toLowerCase().split('-')[0];
  return code;
}

export function translate(text, lang = 'pt') {
  const dict = dictionaries[normalizeLang(lang)];
  if (!dict) return text;
  const trimmed = text.trim();
  if (!trimmed) return text;
  const whole = dict.exact.get(trimmed);
  if (whole !== undefined) return text.replace(trimmed, whole);
  let result = text;
  for (const [from, to] of dict.patterns) result = result.replace(from, to);
  return result;
}

const ATTRIBUTES = ['aria-label', 'placeholder', 'title', 'alt'];

function translateNode(node, lang) {
  if (node.nodeType === Node.TEXT_NODE) {
    const next = translate(node.nodeValue, lang);
    if (next !== node.nodeValue) node.nodeValue = next;
    return;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return;
  for (const name of ATTRIBUTES) {
    const value = node.getAttribute(name);
    if (value) {
      const next = translate(value, lang);
      if (next !== value) node.setAttribute(name, next);
    }
  }
  for (const child of node.childNodes) translateNode(child, lang);
}

// Translates whatever the editor writes into `root` from now on.
export function translateLive(root, lang = 'pt') {
  translateNode(root, lang);
  new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === 'characterData') translateNode(record.target, lang);
      else if (record.type === 'attributes') translateNode(record.target, lang);
      else for (const node of record.addedNodes) translateNode(node, lang);
    }
  }).observe(root, {
    subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRIBUTES,
  });
}
