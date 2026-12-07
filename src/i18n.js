// Portuguese (Brazil) for the /pt/ pages. The interface is written in Spanish;
// this dictionary translates it in two places:
// - at build time, the static HTML of /pt/ pages (site/pages.js), so search
//   engines read Portuguese;
// - in the browser, text that the editor writes later (labels, notes, errors).
// The engine keeps its Spanish messages, so telemetry classifies errors the same
// way in both languages.

// Whole text of an element or attribute.
const exact = new Map(Object.entries({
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
  'Quitando fondo…': 'Removendo fundo…',
  'Lámina 10 × 15 cm para imprimir': 'Folha 10 × 15 cm para imprimir',
}));

// Sentences that can appear together in one element, and messages with numbers.
const patterns = [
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
];

export function translate(text) {
  const trimmed = text.trim();
  if (!trimmed) return text;
  const whole = exact.get(trimmed);
  if (whole !== undefined) return text.replace(trimmed, whole);
  let result = text;
  for (const [from, to] of patterns) result = result.replace(from, to);
  return result;
}

const ATTRIBUTES = ['aria-label', 'placeholder', 'title', 'alt'];

function translateNode(node) {
  if (node.nodeType === Node.TEXT_NODE) {
    const next = translate(node.nodeValue);
    if (next !== node.nodeValue) node.nodeValue = next;
    return;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return;
  for (const name of ATTRIBUTES) {
    const value = node.getAttribute(name);
    if (value) {
      const next = translate(value);
      if (next !== value) node.setAttribute(name, next);
    }
  }
  for (const child of node.childNodes) translateNode(child);
}

// Translates whatever the editor writes into `root` from now on.
export function translateLive(root) {
  translateNode(root);
  new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === 'characterData') translateNode(record.target);
      else if (record.type === 'attributes') translateNode(record.target);
      else for (const node of record.addedNodes) translateNode(node);
    }
  }).observe(root, {
    subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRIBUTES,
  });
}
