const photoFormats = ['jpeg', 'png'];

export const presets = [
  { id: 'custom', name: 'Personalizado' },
  {
    id: 'github', name: 'GitHub', edge: 500, limit: 999_999, formats: [...photoFormats, 'gif'],
    notes: 'Hasta 500 × 500 px · Menos de 1 MB',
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
    notes: '512 × 512 px recomendados · PNG',
    help: 'https://support.discord.com/hc/en-us/articles/4403147417623-Custom-Profiles',
  },
  {
    id: 'x', name: 'X', edge: 400, limit: 1_999_999, formats: [...photoFormats, 'gif'],
    notes: '400 × 400 px recomendados · Menos de 2 MB',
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
    notes: '800 × 800 px recomendados · Hasta 15 MB',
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

export const cropRatios = {
  original: null,
  square: 1,
  '4:5': 4 / 5,
  '9:16': 9 / 16,
  '4:3': 4 / 3,
  '16:9': 16 / 9,
};
