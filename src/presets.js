const photoFormats = ['jpeg', 'png'];

export const presets = [
  { id: 'custom', name: 'Ninguno' },
  {
    id: 'github', name: 'GitHub', edge: 500, limit: 999_999, formats: [...photoFormats, 'gif'],
    notes: '500 × 500 px · Menos de 1 MB',
    help: 'https://docs.github.com/en/account-and-profile/reference/profile-reference#profile-picture-requirements',
    upload: 'https://github.com/settings/profile',
  },
  {
    id: 'instagram', name: 'Instagram', edge: 320, formats: photoFormats,
    notes: '320 × 320 px recomendados',
  },
  {
    id: 'linkedin', name: 'LinkedIn', edge: 400, minEdge: 400, limit: 8_000_000, formats: photoFormats,
    notes: '400 × 400 px · Hasta 8 MB',
    help: 'https://www.linkedin.com/help/linkedin/answer/a549049',
  },
  {
    id: 'discord', name: 'Discord', edge: 512, formats: ['png'],
    notes: '512 × 512 px · PNG',
    help: 'https://support.discord.com/hc/en-us/articles/4403147417623-Custom-Profiles',
  },
  {
    id: 'x', name: 'X', edge: 400, limit: 1_999_999, formats: [...photoFormats, 'gif'],
    notes: '400 × 400 px · Menos de 2 MB',
    help: 'https://help.x.com/en/managing-your-account/common-issues-when-uploading-profile-photo',
  },
  {
    id: 'facebook', name: 'Facebook', edge: 512, formats: photoFormats,
    notes: '512 × 512 px recomendados',
  },
  {
    id: 'tiktok', name: 'TikTok', edge: 400, formats: photoFormats,
    notes: '400 × 400 px recomendados',
    help: 'https://support.tiktok.com/en/getting-started/setting-up-your-profile/adding-a-profile-photo-or-video',
  },
  {
    id: 'youtube', name: 'YouTube', edge: 800, limit: 15_000_000, formats: [...photoFormats, 'gif', 'bmp'],
    notes: '800 × 800 px · Hasta 15 MB',
    help: 'https://support.google.com/youtube/answer/10456525',
  },
  {
    id: 'whatsapp', name: 'WhatsApp', edge: 640, formats: photoFormats,
    notes: '640 × 640 px recomendados',
  },
  {
    id: 'telegram', name: 'Telegram', edge: 640, formats: photoFormats,
    notes: '640 × 640 px recomendados',
  },
];

// Document photos: exact print size at 300 ppi, byte limit and format at once.
// `print` (mm) enables the 10 × 15 cm print sheet. `face` is the approximate
// share of the photo height for the head (chin to crown), drawn as a guide.
const ppi300 = (mm) => Math.round((mm / 25.4) * 300);

export const documentPresets = [
  {
    id: 'visa-us', name: 'Visa de Estados Unidos', document: true,
    ratio: 1, ratioLabel: 'Cuadrada (1:1)', edge: 1200, minEdge: 600, limit: 240_000, formats: ['jpeg'],
    face: 0.6, print: { width: 51, height: 51 },
    notes: 'Cuadrada de 600 a 1200 px · JPG · Máx. 240 KB',
    help: 'https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos/digital-image-requirements.html',
  },
  {
    id: 'carnet-es', name: 'Foto carnet 26 × 32 mm', document: true,
    ratio: 26 / 32, ratioLabel: '26 × 32 mm', edge: ppi300(32), minEdge: ppi300(32), formats: ['jpeg'],
    face: 0.75, print: { width: 26, height: 32 },
    notes: `26 × 32 mm · ${ppi300(26)} × ${ppi300(32)} px a 300 ppp`,
    help: 'https://www.boe.es/eli/es/rd/2025/04/01/255',
  },
  {
    id: 'foto-3x4', name: 'Foto 3 × 4 cm', document: true,
    ratio: 3 / 4, ratioLabel: '3 × 4 cm', edge: ppi300(40), minEdge: ppi300(40), formats: ['jpeg'],
    face: 0.7, print: { width: 30, height: 40 },
    notes: `3 × 4 cm · ${ppi300(30)} × ${ppi300(40)} px a 300 ppp`,
  },
  {
    id: 'foto-4x4', name: 'Foto 4 × 4 cm', document: true,
    ratio: 1, ratioLabel: '4 × 4 cm', edge: ppi300(40), minEdge: ppi300(40), formats: ['jpeg'],
    face: 0.7, print: { width: 40, height: 40 },
    notes: `4 × 4 cm · ${ppi300(40)} × ${ppi300(40)} px a 300 ppp`,
  },
  // Mexico's "tamaño infantil" and "tamaño credencial" (also called pasaporte):
  // pixels and byte limits from the SRE digitisation spec (Atención en el
  // Exterior), which scans at 300 ppi and rounds to 300 × 360 and 420 × 540 px.
  {
    id: 'infantil-mx', name: 'Foto tamaño infantil 2,5 × 3 cm', document: true,
    ratio: 25 / 30, ratioLabel: '2,5 × 3 cm', edge: 360, minEdge: 360, limit: 40_000, formats: ['jpeg'],
    face: 0.7, print: { width: 25, height: 30 },
    notes: '2,5 × 3 cm · 300 × 360 px · JPG · Máx. 40 KB',
    help: 'https://consulmex.sre.gob.mx/dallas/images/pdf/recomendaciones.pdf',
  },
  {
    id: 'pasaporte-35x45', name: 'Foto tamaño pasaporte 3,5 × 4,5 cm', document: true,
    ratio: 35 / 45, ratioLabel: '3,5 × 4,5 cm', edge: 540, minEdge: 540, limit: 50_000, formats: ['jpeg'],
    face: 0.75, print: { width: 35, height: 45 },
    notes: '3,5 × 4,5 cm · 420 × 540 px · JPG · Máx. 50 KB',
    help: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/application/application-forms-guides/temporary-resident-visa-application-photograph-specifications.html',
  },
];

export const allPresets = [...presets, ...documentPresets];

export const cropRatios = {
  original: null,
  square: 1,
  '4:5': 4 / 5,
  '9:16': 9 / 16,
  '4:3': 4 / 3,
  '16:9': 16 / 9,
};
