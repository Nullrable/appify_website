import type { AppPageLocale } from '../types';

import ar from './promoStudio.ar';
import de from './promoStudio.de';
import es from './promoStudio.es';
import fr from './promoStudio.fr';
import id from './promoStudio.id';
import it from './promoStudio.it';
import ja from './promoStudio.ja';
import ko from './promoStudio.ko';
import pt from './promoStudio.pt';
import ru from './promoStudio.ru';
import th from './promoStudio.th';
import vi from './promoStudio.vi';
import zhTW from './promoStudio.zh-TW';

// Every language Promo Studio has been written in. A language missing from
// this map simply falls back to English on the page.
export const promoStudioLocales: Record<string, AppPageLocale> = {
  'zh-TW': zhTW,
  ja,
  ko,
  vi,
  id,
  ar,
  fr,
  de,
  es,
  pt,
  it,
  ru,
  th,
};

function collect(
  pick: (locale: AppPageLocale) => string,
): Record<string, string> {
  return Object.fromEntries(
    Object.entries(promoStudioLocales)
      .filter(([, locale]) => pick(locale).length > 0)
      .map(([lang, locale]) => [lang, pick(locale)]),
  );
}

export const promoStudioDescriptions = collect((locale) => locale.description);

export const promoStudioLongDescriptions = collect(
  (locale) => locale.longDescription,
);
