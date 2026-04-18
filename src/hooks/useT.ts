import { useStore } from '../store/useStore';
import { translations, TranslationKey } from '../i18n/translations';

export function useT() {
  const lang = useStore((s) => s.lang);
  const t = (key: TranslationKey): string => translations[lang][key] || translations.fr[key] || key;
  return t;
}
