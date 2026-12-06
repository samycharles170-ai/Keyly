export interface TranslateLanguageOption {
  code: string;
  label: string;
  short: string;
}

export const TRANSLATE_LANGUAGES: TranslateLanguageOption[] = [
  { code: 'auto', label: 'Détecter', short: 'Auto' },
  { code: 'Français', label: 'Français', short: 'FR' },
  { code: 'English', label: 'Anglais', short: 'EN' },
  { code: 'Español', label: 'Espagnol', short: 'ES' },
  { code: 'العربية', label: 'Arabe', short: 'AR' },
  { code: 'Deutsch', label: 'Allemand', short: 'DE' },
  { code: 'Italiano', label: 'Italien', short: 'IT' },
  { code: 'Português', label: 'Portugais', short: 'PT' },
  { code: '日本語', label: 'Japonais', short: 'JA' },
  { code: '한국어', label: 'Coréen', short: 'KO' },
  { code: '中文', label: 'Chinois', short: 'ZH' },
  { code: 'Türkçe', label: 'Turc', short: 'TR' },
  { code: 'Русский', label: 'Russe', short: 'RU' },
  { code: 'Nederlands', label: 'Néerlandais', short: 'NL' },
];

export interface TranslateResult {
  translatedText: string;
  detectedSourceLanguage?: string;
}

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');

export async function translateText(params: {
  text: string;
  sourceLang: string;
  targetLang: string;
  signal?: AbortSignal;
}): Promise<TranslateResult> {
  const response = await fetch(`${API_BASE}/api/translate`, {
    method: 'POST',
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: params.text,
      sourceLang: params.sourceLang,
      targetLang: params.targetLang,
    }),
    signal: params.signal,
  });

  const data = (await response.json().catch(() => ({}))) as {
    translatedText?: string;
    detectedSourceLanguage?: string;
    error?: string;
  };

  if (!response.ok || !data.translatedText) {
    if (response.status === 404) {
      throw new Error(
        data.error ||
          'Service de traduction introuvable (404). Vérifiez la connexion au serveur.'
      );
    }
    throw new Error(
      data.error || `Impossible de traduire (${response.status || 'erreur'}).`
    );
  }

  return {
    translatedText: data.translatedText,
    detectedSourceLanguage: data.detectedSourceLanguage,
  };
}
