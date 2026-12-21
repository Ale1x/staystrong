export function createCatalog(data) {
  const languages = Object.keys(data).filter(lang => Array.isArray(data[lang]) && data[lang].length);
  if (!languages.includes('en')) throw new Error('Missing English reasons');
  const totalReasons = languages.reduce((sum, lang) => sum + data[lang].length, 0);

  return {
    health: { status: 'ok', languages, totalReasons },
    random(input) {
      const code = typeof input === 'string' ? input.toLowerCase() : '';
      const lang = languages.includes(code) ? code : 'en';
      const reasons = data[lang];
      return { reason: reasons[Math.floor(Math.random() * reasons.length)], lang };
    }
  };
}
