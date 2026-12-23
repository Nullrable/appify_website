import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';

const PROJECT_ROOT = process.cwd();
const DIST_DIR = path.join(PROJECT_ROOT, 'dist');

const MARKERS = {
  defaultSeo: '<!-- Default SEO meta tags (pre-rendered for crawlers) -->',
  openGraph: '<!-- Open Graph tags -->',
  hreflang: '<!-- Pre-rendered hreflang tags -->',
  jsonLd: '<!-- Pre-rendered JSON-LD structured data -->',
};

// Per-App content sections. Each entry gets a static index.html so the route
// resolves on Vercel (there is no SPA rewrite - routes are real directories).
//
// Indexability is content-driven: see the route loop in main() - if a Markdown
// article exists for (appId, section), the route gets `index,follow` and joins
// the sitemap. Otherwise it stays `noindex,follow` and out of the sitemap.
//
// Sections that are authored in English only and reused across all locales
// (legal text - terms and privacy). For these, the canonical URL collapses to
// the English path and hreflang narrows to `en` + `x-default`, so Google sees
// one canonical page instead of 15 near-duplicates.
const SECTIONS = ['about', 'features', 'blog', 'terms', 'privacy'];
const LEGAL_SECTIONS = new Set(['terms', 'privacy']);

// Per-app fallback language for legal pages (terms/privacy). When the
// requested language has no native article for an app, the pre-renderer
// falls back to this language instead of the global English default. This
// lets a Chinese-only legal set still resolve cleanly for audio-editor
// without changing the behavior for any other app.
const LEGAL_FALLBACK_LANG_BY_APP = { 'audio-editor': 'zh' };
const legalFallbackLangFor = (appId) => LEGAL_FALLBACK_LANG_BY_APP[appId] ?? 'en';

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

// Read the real pixel size from a PNG's IHDR chunk so og:image:width/height
// always match the served file. Social crawlers penalize declared sizes that
// disagree with the actual image.
const pngSizeCache = new Map();
async function readPngSize(fileAbsPath) {
  if (pngSizeCache.has(fileAbsPath)) return pngSizeCache.get(fileAbsPath);
  const handle = await fs.open(fileAbsPath, 'r');
  try {
    const buf = Buffer.alloc(24);
    await handle.read(buf, 0, 24, 0);
    const size = { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    pngSizeCache.set(fileAbsPath, size);
    return size;
  } finally {
    await handle.close();
  }
}

// publicPath is a site-root path like "/icons/money-tracker.png".
async function ogDimsFor(publicPath) {
  try {
    return await readPngSize(path.join(PROJECT_ROOT, 'public', publicPath.replace(/^\//, '')));
  } catch {
    return { width: 1200, height: 630 };
  }
}

function indent(text, spaces) {
  const pad = ' '.repeat(spaces);
  return String(text)
    .split('\n')
    .map((line) => `${pad}${line}`)
    .join('\n');
}

function replaceSection(html, startMarker, endMarker, replacement) {
  const start = html.indexOf(startMarker);
  if (start === -1) throw new Error(`Marker not found: ${startMarker}`);
  const end = html.indexOf(endMarker, start + startMarker.length);
  if (end === -1) throw new Error(`End marker not found: ${endMarker}`);
  return html.slice(0, start) + replacement + html.slice(end);
}

function langToOgLocale(lang) {
  const localeMap = {
    en: 'en_US',
    zh: 'zh_CN',
    'zh-TW': 'zh_TW',
    ja: 'ja_JP',
    ko: 'ko_KR',
    vi: 'vi_VN',
    id: 'id_ID',
    ar: 'ar_AR',
    fr: 'fr_FR',
    de: 'de_DE',
    es: 'es_ES',
    pt: 'pt_BR',
    it: 'it_IT',
    ru: 'ru_RU',
    th: 'th_TH',
  };
  return localeMap[lang] || 'en_US';
}

// Loaded from src/data/appSchema.ts and src/data/appCta.ts when the SEO data
// is read. The browser bundle imports the same two modules, so the schema and
// the wording the pre-renderer writes cannot drift from what the page ships.
let sharedSchema = null;
let sharedWebCta = {};

function getAppCategory(appId) {
  return sharedSchema ? sharedSchema.category(appId) : 'ProductivityApplication';
}

function getOperatingSystem(isWebProduct) {
  return sharedSchema
    ? sharedSchema.operatingSystem(isWebProduct)
    : (isWebProduct ? 'Web' : 'iOS');
}

/** The call to action for a product that is opened in a browser. */
function webVisitText(lang) {
  return sharedWebCta[lang]?.visitSite ?? sharedWebCta.en?.visitSite ?? 'Visit site';
}

/**
 * Transpiles a TypeScript file into the temp directory and follows its
 * relative imports, so a module that pulls in a sibling file still resolves
 * once the temp copy is imported. The temp tree mirrors the project tree,
 * which keeps every relative specifier valid.
 */
async function transpileToTempModule(tempDir, inputFile, seen = new Set()) {
  const relativePath = path
    .relative(PROJECT_ROOT, inputFile)
    .replace(/\.tsx?$/, '.mjs');
  const outPath = path.join(tempDir, relativePath);
  if (seen.has(outPath)) return outPath;
  seen.add(outPath);

  const inputCode = await fs.readFile(inputFile, 'utf8');
  const output = ts.transpileModule(inputCode, {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
      importsNotUsedAsValues: ts.ImportsNotUsedAsValues.Remove,
    },
    fileName: inputFile,
  });

  await fs.mkdir(path.dirname(outPath), { recursive: true });

  // Node's ESM loader needs an explicit file extension, so every relative
  // specifier is rewritten to point at the transpiled sibling.
  let code = output.outputText;
  const specifiers = [...code.matchAll(/from\s+['"](\.[^'"]+)['"]/g)].map(
    (match) => match[1],
  );
  for (const specifier of specifiers) {
    const resolved = path.resolve(path.dirname(inputFile), specifier);
    const candidates = [
      `${resolved}.ts`,
      `${resolved}.tsx`,
      path.join(resolved, 'index.ts'),
      path.join(resolved, 'index.tsx'),
    ];
    const target = candidates.find((candidate) => fsSync.existsSync(candidate));
    if (!target) continue;

    const targetRel = path
      .relative(PROJECT_ROOT, target)
      .replace(/\.tsx?$/, '.mjs');
    const targetOut = path
      .relative(path.dirname(relativePath), targetRel)
      .split(path.sep)
      .join('/');
    const rewritten = targetOut.startsWith('.') ? targetOut : `./${targetOut}`;
    code = code.split(`'${specifier}'`).join(`'${rewritten}'`);
    code = code.split(`"${specifier}"`).join(`"${rewritten}"`);

    await transpileToTempModule(tempDir, target, seen);
  }

  await fs.writeFile(outPath, code, 'utf8');

  return outPath;
}

async function loadSeoData() {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'appify-seo-'));
  // One shared set: a module reached from two roots is written only once.
  const transpiled = new Set();
  const appsModPath = await transpileToTempModule(tempDir, path.join(PROJECT_ROOT, 'src/data/apps.ts'), transpiled);
  const seoModPath = await transpileToTempModule(tempDir, path.join(PROJECT_ROOT, 'src/data/seo.ts'), transpiled);
  const sectionModPath = await transpileToTempModule(tempDir, path.join(PROJECT_ROOT, 'src/data/sectionLabels.ts'), transpiled);
  const longDescModPath = await transpileToTempModule(tempDir, path.join(PROJECT_ROOT, 'src/data/longDescriptions.ts'), transpiled);
  // The browser bundle and this script have to describe an app the same way,
  // so the category and the call-to-action wording come from one module.
  const appSchemaModPath = await transpileToTempModule(tempDir, path.join(PROJECT_ROOT, 'src/data/appSchema.ts'), transpiled);
  const appCtaModPath = await transpileToTempModule(tempDir, path.join(PROJECT_ROOT, 'src/data/appCta.ts'), transpiled);

  // src/generated/content.ts is emitted by `npm run content`. The build pipeline
  // guarantees it exists before prerender runs.
  const contentModPath = await transpileToTempModule(tempDir, path.join(PROJECT_ROOT, 'src/generated/content.ts'), transpiled);

  const appsMod = await import(pathToFileURL(appsModPath).href);
  const seoMod = await import(pathToFileURL(seoModPath).href);
  const sectionMod = await import(pathToFileURL(sectionModPath).href);
  const longDescMod = await import(pathToFileURL(longDescModPath).href);
  const contentMod = await import(pathToFileURL(contentModPath).href);
  const appSchemaMod = await import(pathToFileURL(appSchemaModPath).href);
  const appCtaMod = await import(pathToFileURL(appCtaModPath).href);

  sharedSchema = {
    category: appSchemaMod.appCategory,
    operatingSystem: appSchemaMod.appOperatingSystem,
  };
  sharedWebCta = appCtaMod.webCta ?? {};

  const appPagesDir = path.join(PROJECT_ROOT, 'src/data/appPages');
  const appPages = new Map();

  const entries = await fs.readdir(appPagesDir);
  for (const entry of entries) {
    if (!entry.endsWith('.ts')) continue;
    if (entry === 'types.ts') continue;

    const input = path.join(appPagesDir, entry);
    const out = await transpileToTempModule(tempDir, input, transpiled);
    const mod = await import(pathToFileURL(out).href);

    const pageData = Object.values(mod).find(
      (v) => v && typeof v === 'object' && typeof v.appId === 'string' && Array.isArray(v.faqs),
    );
    if (pageData) appPages.set(pageData.appId, pageData);
  }

  return {
    tempDir,
    apps: appsMod.apps ?? [],
    languages: appsMod.languages ?? [],
    seoMeta: seoMod.seoMeta ?? {},
    seoKeywords: seoMod.seoKeywords ?? {},
    hreflangConfig: seoMod.hreflangConfig ?? [],
    sectionLabels: sectionMod.sectionLabels ?? {},
    longDescriptions: longDescMod.longDescriptions ?? {},
    appCategory: appSchemaMod.appCategory,
    appOperatingSystem: appSchemaMod.appOperatingSystem,
    webCta: appCtaMod.webCta ?? {},
    contentEntries: contentMod.contentEntries ?? [],
    getContent: contentMod.getContent,
    listContentSlugs: contentMod.listContentSlugs,
    hasMultiContent: contentMod.hasMultiContent,
    appPages,
  };
}

// Build the hreflang cluster for a route. `langs` is the list of language
// codes that have a NATIVE page for this route (undefined = every configured
// language, [] = emit nothing, e.g. external-canonical pages). Alternates must
// point at equivalent pages - for post pages that means the slug is included -
// and Google requires every cluster URL to actually resolve, so we never emit
// an alternate for a language where the content does not natively exist.
function buildHreflangLinks({ siteOrigin, hreflangConfig, appId, section, slug, langs }) {
  const wanted = (langs ?? hreflangConfig.map((c) => c.lang)).filter(
    (l) => l !== 'x-default',
  );
  const segmentsFor = (targetLang) => {
    const segments = [encodeURIComponent(targetLang)];
    if (appId) segments.push(encodeURIComponent(appId));
    if (section) segments.push(encodeURIComponent(section));
    if (slug) segments.push(encodeURIComponent(slug));
    return segments.join('/');
  };
  const links = wanted.map((lang) => ({
    hreflang: lang,
    href: new URL(`/${segmentsFor(lang)}/`, siteOrigin).toString(),
  }));
  // x-default always points at a language that actually resolves. Prefer 'en'
  // when present (matches Google convention), otherwise fall back to the first
  // native language so single-language apps still declare a default cluster.
  const defaultLang = wanted.includes('en') ? 'en' : (wanted[0] ?? null);
  if (defaultLang) {
    links.push({
      hreflang: 'x-default',
      href: new URL(`/${segmentsFor(defaultLang)}/`, siteOrigin).toString(),
    });
  }
  return links;
}

// og:locale:alternate should mirror the hreflang cluster: only languages
// where this page natively exists (mirrors SEO.tsx client behavior).
function buildOgLocaleAlternates(langs, currentLang) {
  return langs
    .filter((lang) => lang !== 'x-default' && lang !== currentLang)
    .map((lang) => langToOgLocale(lang));
}

// The schemas the client-side SEO component rewrites. Everything else
// (FAQPage, WebPage, Article) only exists in the pre-rendered HTML.
function jsonLdMarker(schemaType, appId) {
  if (schemaType === 'WebSite') return 'data-website-schema';
  if (schemaType === 'Organization') return 'data-organization-schema';
  // On the home page the client writes no app schema, so the pre-rendered
  // ones for every app have to survive the hydration.
  if (schemaType === 'SoftwareApplication' && appId) return 'data-app-detail-page';
  return null;
}

function buildJsonLdScripts({ siteOrigin, lang, appId, app, pageData, canonicalUrl }) {
  const scripts = [];

  if (!appId) {
    scripts.push({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Appify',
      url: siteOrigin,
      description: 'All-in-one App Platform with Powerful Apps',
      inLanguage: lang,
    });
  }

  // Organization schema - Appify is a website name, not an App Store developer
  // SameAs intentionally empty to avoid 404 on apps.apple.com
  scripts.push({
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Appify',
    url: siteOrigin,
  });

  if (appId && app) {
    scripts.push({
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: app.name,
      description: app.description,
      url: canonicalUrl,
      image: app.ogImage,
      applicationCategory: getAppCategory(appId),
      operatingSystem: getOperatingSystem(Boolean(app.websiteUrl)),
      downloadUrl: app.websiteUrl ?? app.appStoreUrl,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      inLanguage: lang,
    });

    // FAQPage schema: rendered server-side so crawlers without JS (Bing,
    // AI crawlers, archive.org) can read it from the first byte. The
    // client-side useEffect path in SEO.tsx was removed to avoid duplicates.
    // Callers pass already-localized {question, answer} strings; tolerate
    // also the un-localized shape {question: {lang: str}} for safety.
    // De-duplicate by question text — some page data lists the same Q twice
    // (e.g. when zh and en fallbacks collide), and Google flags duplicate
    // mainEntity entries in FAQPage.
    const seen = new Set();
    const localizedFaqs = (pageData?.faqs ?? [])
      .map((f) => ({
        question: typeof f.question === 'string'
          ? f.question
          : (f.question?.[lang] ?? f.question?.en ?? ''),
        answer: typeof f.answer === 'string'
          ? f.answer
          : (f.answer?.[lang] ?? f.answer?.en ?? ''),
      }))
      .filter((f) => {
        if (!f.question || !f.answer) return false;
        if (seen.has(f.question)) return false;
        seen.add(f.question);
        return true;
      });

    if (localizedFaqs.length > 0) {
      scripts.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        inLanguage: lang,
        mainEntity: localizedFaqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer },
        })),
      });
    }
  }

  return scripts;
}

function renderHtmlForRoute(templateHtml, route) {
  const {
    siteOrigin,
    hreflangConfig,
    lang,
    appId,
    title,
    description,
    keywords,
    canonicalUrl,
    ogImage,
    ogImageWidth,
    ogImageHeight,
    jsonLdScripts,
    isRtl,
    appContent,
    slug,
    hreflangLangs,
  } = route;

  let html = templateHtml;

  // html lang/dir
  html = html.replace(
    /<html\s+lang="[^"]*"(?:\s+dir="[^"]*")?\s*>/i,
    `<html lang="${escapeHtml(lang)}"${isRtl ? ' dir="rtl"' : ''}>`,
  );

  const defaultSeoBlock = [
    `    ${MARKERS.defaultSeo}`,
    `    <title>${escapeHtml(title)}</title>`,
    `    <meta name="description" content="${escapeHtml(description)}" />`,
    `    <meta name="keywords" content="${escapeHtml(keywords)}" />`,
    route.noIndex
      ? `    <meta name="robots" content="noindex,${route.noFollow ? 'nofollow' : 'follow'}" />`
      : '    <meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1" />',
    `    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
    '',
    '',
  ].join('\n');
  html = replaceSection(html, MARKERS.defaultSeo, MARKERS.openGraph, defaultSeoBlock);

  // og:locale:alternate mirrors the hreflang cluster, not the full config.
  const clusterLangs = (hreflangLangs ?? hreflangConfig.map((c) => c.lang))
    .filter((l) => l !== 'x-default');
  const ogAlternates = buildOgLocaleAlternates(clusterLangs, lang);
  const ogBlockLines = [
    `    ${MARKERS.openGraph}`,
    `    <meta property="og:title" content="${escapeHtml(title)}" />`,
    `    <meta property="og:description" content="${escapeHtml(description)}" />`,
    '    <meta property="og:type" content="website" />',
    `    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
    '    <meta property="og:site_name" content="Appify" />',
    `    <meta property="og:image" content="${escapeHtml(ogImage)}" />`,
    `    <meta property="og:image:width" content="${ogImageWidth ?? 1200}" />`,
    `    <meta property="og:image:height" content="${ogImageHeight ?? 630}" />`,
    `    <meta property="og:locale" content="${escapeHtml(langToOgLocale(lang))}" />`,
    ...ogAlternates.map(
      (alt) => `    <meta property="og:locale:alternate" content="${escapeHtml(alt)}" />`,
    ),
    '',
    '    <!-- Twitter tags -->',
    '    <meta name="twitter:card" content="summary_large_image" />',
    `    <meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `    <meta name="twitter:description" content="${escapeHtml(description)}" />`,
    `    <meta name="twitter:image" content="${escapeHtml(ogImage)}" />`,
    `    <meta name="twitter:url" content="${escapeHtml(canonicalUrl)}" />`,
    '',
    '',
  ];
  html = replaceSection(html, MARKERS.openGraph, MARKERS.hreflang, ogBlockLines.join('\n'));

  const hreflangLinks = buildHreflangLinks({
    siteOrigin,
    hreflangConfig,
    appId,
    section: route.section,
    slug,
    langs: hreflangLangs,
  });
  const hreflangBlockLines = [
    `    ${MARKERS.hreflang}`,
    ...hreflangLinks.map(
      (l) => `    <link rel="alternate" hreflang="${escapeHtml(l.hreflang)}" href="${escapeHtml(l.href)}" />`,
    ),
    '',
    '',
  ];
  html = replaceSection(html, MARKERS.hreflang, MARKERS.jsonLd, hreflangBlockLines.join('\n'));

  // The browser bundle manages a few of these schemas itself and removes the
  // pre-rendered ones by marker before it writes its own. Without the marker
  // the page would end up with two SoftwareApplication entries.
  const jsonLdBlockLines = [
    `    ${MARKERS.jsonLd}`,
    ...jsonLdScripts.map((obj) => {
      const json = JSON.stringify(obj, null, 2);
      const marker = jsonLdMarker(obj['@type'], appId);
      const attr = marker ? ` ${marker}="true"` : '';
      return `    <script type="application/ld+json"${attr}>\n${indent(json, 4)}\n    </script>`;
    }),
    '',
  ];
  const jsonLdContent = jsonLdBlockLines.join('\n');

  html = replaceSection(html, MARKERS.jsonLd, '<script type="module"', jsonLdContent);

  // Inject pre-rendered App content into body (for SEO crawlers)
  if (appContent) {
    html = html.replace('<!-- PRE_RENDERED_APP_CONTENT -->', appContent);
  }

  return html;
}

function toSitemapXml({ siteOrigin, languages, apps, sectionUrls }) {
  const urls = [];
  for (const lang of languages) {
    // Home and app pages have no reliable per-page date; omit lastmod rather
    // than faking a build date for every URL on each deploy (Google learns to
    // ignore lastmod that always changes).
    urls.push({ loc: `${siteOrigin}/${lang}/`, priority: 0.8 });
    for (const app of apps) {
      urls.push({ loc: `${siteOrigin}/${lang}/${app.id}/`, priority: 0.9 });
      for (const entry of sectionUrls) {
        if (entry.appId !== app.id) continue;
        // entry.lang === null means the section is legal-only and emits one
        // sitemap entry pointing at /en/... regardless of which loop iteration
        // we're in.
        const targetLang = entry.lang ?? 'en';
        if (targetLang !== lang) continue;
        urls.push({
          loc: `${siteOrigin}/${targetLang}/${app.id}/${entry.section}/`,
          priority: 0.6,
          lastmod: entry.lastmod,
        });
      }
    }
  }

  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.flatMap(({ loc, priority, lastmod }) => [
      '  <url>',
      `    <loc>${escapeHtml(loc)}</loc>`,
      ...(lastmod ? [`    <lastmod>${escapeHtml(lastmod)}</lastmod>`] : []),
      `    <priority>${priority.toFixed(1)}</priority>`,
      '  </url>',
    ]),
    '</urlset>',
    '',
  ];

  return lines.join('\n');
}

function buildAppContent({ app, lang, pageData, longDescriptions, sectionLinks = [], siblingLinks = [] }) {
  const appName = app.name?.[lang] ?? app.name?.en ?? app.id;
  const appDesc = app.description?.[lang] ?? app.description?.en ?? '';

  // Long-form description: combined with the short description in <header> this
  // pushes the landing page above the 400-word thin-content threshold so Google
  // stops indexing these as thin. Localized per lang; falls back to English so
  // languages we have not yet translated still ship the full body.
  const longDesc = longDescriptions?.[app.id]?.[lang]
    ?? longDescriptions?.[app.id]?.en
    ?? '';
  const longDescHtml = longDesc
    ? `<section class="long-description"><p>${escapeHtml(longDesc)}</p></section>`
    : '';

  const features = (pageData?.features ?? []).map((f) => ({
    title: f.title?.[lang] ?? f.title?.en ?? '',
    description: f.description?.[lang] ?? f.description?.en ?? '',
  })).filter((f) => f.title);

  const stats = pageData?.stats ?? {};
  const rating = stats.rating;
  const ratingCount = stats.ratingCount ?? '';
  const downloads = stats.downloads ?? '';

  // Build HTML content for SEO crawlers
  const featuresHtml = features.map((f) =>
    `      <li>
        <strong>${escapeHtml(f.title)}</strong>: ${escapeHtml(f.description)}
      </li>`,
  ).join('\n');

  // A web product has no App Store page to point at, so the button on the
  // pre-rendered page offers the website instead.
  const downloadBtnText = app.websiteUrl
    ? webVisitText(lang)
    : lang === 'zh' || lang === 'zh-TW'
      ? '在 App Store 下载'
      : lang === 'ja'
        ? 'App Storeでダウンロード'
        : lang === 'ko'
          ? 'App Store에서 다운로드'
          : lang === 'ar'
            ? 'تحميل من App Store'
            : 'Download on App Store';

  // FAQ Q&A rendered as semantic <dl>/<dt>/<dd> so crawlers that do not
  // execute JavaScript can still index the questions and answers. Pairs with
  // the FAQPage JSON-LD emitted from buildJsonLdScripts.
  const faqs = (pageData?.faqs ?? [])
    .map((f) => ({
      question: f.question?.[lang] ?? f.question?.en ?? '',
      answer: f.answer?.[lang] ?? f.answer?.en ?? '',
    }))
    .filter((f) => f.question && f.answer);

  const faqLabel = {
    en: 'Frequently Asked Questions',
    zh: '常见问题',
    'zh-TW': '常見問題',
    ja: 'よくある質問',
    ko: '자주 묻는 질문',
    vi: 'Câu hỏi thường gặp',
    id: 'Pertanyaan yang Sering Diajukan',
    ar: 'الأسئلة الشائعة',
    fr: 'Questions fréquentes',
    de: 'Häufig gestellte Fragen',
    es: 'Preguntas frecuentes',
    pt: 'Perguntas frequentes',
    it: 'Domande frequenti',
    ru: 'Часто задаваемые вопросы',
    th: 'คำถามที่พบบ่อย',
  }[lang] ?? 'Frequently Asked Questions';

  const faqHtml = faqs.length > 0
    ? `<section class="faq"><h2>${escapeHtml(faqLabel)}</h2><dl>${faqs.map((f) =>
        `<dt>${escapeHtml(f.question)}</dt><dd>${escapeHtml(f.answer)}</dd>`,
      ).join('')}</dl></section>`
    : '';

  // Internal links for crawlers. This string replaces #root wholesale, so the
  // links React renders (AppLearnMore) never reach a crawler that does not
  // execute JS - without this nav the landing page ships exactly one <a>, and
  // it points off-site to the App Store. That left the blog/feature pages
  // carrying the long-tail terms with no internal PageRank at all. Anchor text
  // is localized (app names and section labels); the headings follow the
  // English-only convention already used for "Features" / "Our Apps" above.
  const linkListHtml = (links) => links
    .map((l) => `<li><a href="${escapeHtml(l.href)}">${escapeHtml(l.label)}</a></li>`)
    .join('');

  const sectionNavHtml = sectionLinks.length > 0
    ? `<section><h2>Explore ${escapeHtml(appName)}</h2><ul>${linkListHtml(sectionLinks)}</ul></section>`
    : '';
  const siblingNavHtml = siblingLinks.length > 0
    ? `<section><h2>More Apps from Appify</h2><ul>${linkListHtml(siblingLinks)}</ul></section>`
    : '';
  const internalNavHtml = sectionNavHtml || siblingNavHtml
    ? `<nav class="internal-nav">${sectionNavHtml}${siblingNavHtml}</nav>`
    : '';

  // Rating and download counts only exist for products in an app store. A web
  // product has neither, and inventing them would be a false claim in the
  // markup - so the block is left out entirely.
  // A rating is only printed when the store actually has one. A web product
  // has neither a rating nor a download count, and inventing numbers is
  // exactly what Google penalises.
  const ratingHtml = rating
    ? `<p>Rating: ${rating}${ratingCount ? ` (${escapeHtml(ratingCount)})` : ''}</p>`
    : '';
  const statsHtml = (ratingHtml || downloads)
    ? `<section class="stats">${ratingHtml}${downloads ? `<p>Downloads: ${escapeHtml(downloads)}</p>` : ''}</section>`
    : '';

  return `<section class="app-content"><header><h1>${escapeHtml(appName)}</h1><p>${escapeHtml(appDesc)}</p><a href="${escapeHtml(app.websiteUrl ?? app.appStoreUrl)}" target="_blank" rel="noopener">${escapeHtml(downloadBtnText)}</a></header>${longDescHtml}<main><section class="features"><h2>Features</h2><ul>${featuresHtml}</ul></section>${statsHtml}${faqHtml}${internalNavHtml}</main></section>`;
}

function buildHomeContent({ apps, lang }) {
  const downloadText = lang === 'zh' || lang === 'zh-TW'
    ? '在 App Store 下载'
    : lang === 'ja'
      ? 'App Storeでダウンロード'
      : lang === 'ko'
        ? 'App Store에서 다운로드'
        : lang === 'ar'
          ? 'تحميل من App Store'
          : 'Download on App Store';

  const appListItems = apps.map(app => {
    const appName = app.name?.[lang] ?? app.name?.en ?? app.id;
    const appDesc = app.description?.[lang] ?? app.description?.en ?? '';
    // A web product is opened, not installed: its link text says so.
    const text = app.websiteUrl ? webVisitText(lang) : downloadText;
    return `<li><a href="/${lang}/${app.id}/"><strong>${escapeHtml(appName)}</strong></a> - ${escapeHtml(appDesc)} <a href="${escapeHtml(app.websiteUrl ?? app.appStoreUrl)}" target="_blank" rel="noopener">[${escapeHtml(text)}]</a></li>`;
  }).join('');

  return `<section class="app-content"><header><h1>Appify - All-in-one App Platform</h1><p>Powerful Apps to boost your productivity.</p></header><main><section class="apps"><h2>Our Apps</h2><ul>${appListItems}</ul></section></main></section>`;
}

function buildSectionContent({ app, lang, section, labels, article, externalUrl, posts }) {
  const appName = app.name?.[lang] ?? app.name?.en ?? app.id;
  const sectionName = labels[section] ?? section;

  // Content-bearing route: render the article's HTML straight into the
  // pre-rendered page so search engines can index it.
  if (article) {
    return `<section class="app-content"><nav><a href="/${lang}/">Appify</a> / <a href="/${lang}/${app.id}/">${escapeHtml(appName)}</a> / ${escapeHtml(sectionName)}</nav><header><h1>${escapeHtml(article.title)}</h1>${article.date ? `<p class="meta">Last updated: ${escapeHtml(article.date)}</p>` : ''}</header><main>${article.html}</main></section>`;
  }

  // Multi-post list view (blog, features): emit one card per post so the
  // index page is crawlable before client-side JS hydrates.
  if (Array.isArray(posts) && posts.length > 0) {
    const desc = section === 'features'
      ? (labels.featuresDesc ?? sectionName)
      : (labels.blogDesc ?? sectionName);
    const items = posts.map((p) => (
      `<li><a href="/${lang}/${app.id}/${encodeURIComponent(section)}/${encodeURIComponent(p.slug)}/"><strong>${escapeHtml(p.title)}</strong></a><p>${escapeHtml(p.description || '')}</p>${p.date ? `<p class="meta">${escapeHtml(p.date)}</p>` : ''}</li>`
    )).join('');
    return `<section class="app-content"><nav><a href="/${lang}/">Appify</a> / <a href="/${lang}/${app.id}/">${escapeHtml(appName)}</a> / ${escapeHtml(sectionName)}</nav><header><h1>${escapeHtml(appName)} - ${escapeHtml(sectionName)}</h1><p>${escapeHtml(desc)}</p></header><main><ul class="post-list">${items}</ul></main></section>`;
  }

  // External legal page: emit a redirect card so crawlers see a clear pointer
  // to the authoritative external URL, and the human reader gets a clickable
  // link with the destination host visible.
  if (externalUrl) {
    let host = externalUrl;
    try {
      host = new URL(externalUrl).host;
    } catch {
      // keep raw string
    }
    return `<section class="app-content"><nav><a href="/${lang}/">Appify</a> / <a href="/${lang}/${app.id}/">${escapeHtml(appName)}</a> / ${escapeHtml(sectionName)}</nav><header><h1>${escapeHtml(sectionName)}</h1><p>${escapeHtml(appName)}</p></header><main><p>${escapeHtml(sectionName)} for ${escapeHtml(appName)} is published on the official ${escapeHtml(host)} site.</p><p><a href="${escapeHtml(externalUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(externalUrl)}</a></p></main></section>`;
  }

  return `<section class="app-content"><nav><a href="/${lang}/">Appify</a> / <a href="/${lang}/${app.id}/">${escapeHtml(appName)}</a> / ${escapeHtml(sectionName)}</nav><header><h1>${escapeHtml(sectionName)}</h1><p>${escapeHtml(appName)}</p></header><main><p>${escapeHtml(labels.comingSoonDesc ?? '')}</p></main></section>`;
}

async function main() {
  const templatePath = path.join(DIST_DIR, 'index.html');
  const templateHtml = await fs.readFile(templatePath, 'utf8');

  const {
    apps,
    languages,
    seoMeta,
    seoKeywords,
    hreflangConfig,
    sectionLabels,
    longDescriptions,
    appPages,
    contentEntries,
    getContent,
    listContentSlugs,
    hasMultiContent,
  } = await loadSeoData();

  // Indexability is content-driven: for each (appId, section) we emit a real
  // index.html (because Vercel has no SPA rewrite), but only mark it
  // `index,follow` and add it to the sitemap when a Markdown article exists.
  // Legal sections (terms/privacy) are authored in English only - the canonical
  // URL collapses to /en/.../ and hreflang narrows to `en` + `x-default` so we
  // don't ship 15 near-duplicate pages.
  const lookupArticle = (appId, section, lang) => {
    const tryLang = (l) => getContent?.(appId, section, l) ?? null;
    const article = tryLang(lang);
    if (article) return { article, usedLang: lang };
    if (LEGAL_SECTIONS.has(section)) {
      const fallbackLang = legalFallbackLangFor(appId);
      const fallback = tryLang(fallbackLang);
      if (fallback) return { article: fallback, usedLang: fallbackLang };
    }
    return null;
  };

  // Sitemap section entries: one per (appId, section) that has content.
  // lang === null means the section is legal-only and only emits a single
  // sitemap URL pointing at /en/... so we don't list 15 near-duplicates.
  const sectionUrls = [];

  const siteOrigin = (() => {
    const enHref = hreflangConfig.find((h) => h.lang === 'en')?.href;
    if (!enHref) return 'https://appify.show';
    return new URL(enHref).origin;
  })();

  const langCodes = languages.map((l) => l.code);

  // Languages where content NATIVELY exists (no English fallback) for a given
  // (appId, section, slug). hreflang clusters and canonicals are derived from
  // these so we never point alternates at fallback pages or 404s.
  const nativeLangsFor = (appId, section, slug) => {
    const present = new Set(
      contentEntries
        .filter(
          (e) => e.appId === appId && e.article.section === section && e.article.slug === slug,
        )
        .map((e) => e.article.lang),
    );
    return langCodes.filter((l) => present.has(l));
  };
  // Languages where any non-index post natively exists for (appId, section).
  const nativeMultiLangsFor = (appId, section) => {
    const present = new Set(
      contentEntries
        .filter(
          (e) => e.appId === appId && e.article.section === section && e.article.slug !== 'index',
        )
        .map((e) => e.article.lang),
    );
    return langCodes.filter((l) => present.has(l));
  };

  // Generate static route HTML files with pre-rendered meta + schemas
  for (const lang of langCodes) {
    const homeSeo = seoMeta[lang] ?? seoMeta.en;
    const homeTitle = homeSeo?.title ?? 'Appify';
    const homeDescription = homeSeo?.description ?? 'Appify';
    // Keep meta keywords to short-tail terms (client SEO.tsx does the same).
    // Google ignores this tag; a 30-term long-tail dump only reads as
    // over-optimization.
    const homeKeywords = (seoKeywords[lang] ?? seoKeywords.en ?? []).slice(0, 12).join(', ');
    const homeCanonical = `${siteOrigin}/${encodeURIComponent(lang)}/`;
    const homeOgDims = await ogDimsFor('/icons/og-image.png');

    // Build pre-rendered content for home page
    const homeContent = buildHomeContent({ apps, lang });

    // Build JSON-LD with WebSite + Organization + all Apps (for home page SEO)
    const homeJsonLdScripts = [
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'Appify',
        url: siteOrigin,
        description: 'All-in-one App Platform with Powerful Apps',
        inLanguage: lang,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'Appify',
        url: siteOrigin,
      },
      ...apps.map(app => ({
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: app.name?.[lang] ?? app.name?.en ?? app.id,
        description: app.description?.[lang] ?? app.description?.en ?? '',
        url: `${siteOrigin}/${lang}/${app.id}/`,
        image: `${siteOrigin}${app.iconPath}`,
        applicationCategory: getAppCategory(app.id),
        operatingSystem: getOperatingSystem(Boolean(app.websiteUrl)),
        downloadUrl: app.websiteUrl ?? app.appStoreUrl,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        inLanguage: lang,
      })),
    ];

    const homeHtml = renderHtmlForRoute(templateHtml, {
      siteOrigin,
      hreflangConfig,
      langCodes,
      lang,
      title: homeTitle,
      description: homeDescription,
      keywords: homeKeywords,
      canonicalUrl: homeCanonical,
      ogImage: `${siteOrigin}/icons/og-image.png`,
      ogImageWidth: homeOgDims.width,
      ogImageHeight: homeOgDims.height,
      jsonLdScripts: homeJsonLdScripts,
      isRtl: lang === 'ar',
      appContent: homeContent,
    });

    const homeOut = path.join(DIST_DIR, lang, 'index.html');
    await fs.mkdir(path.dirname(homeOut), { recursive: true });
    await fs.writeFile(homeOut, homeHtml, 'utf8');

    for (const app of apps) {
      const appName = app.name?.[lang] ?? app.name?.en ?? app.id;
      const appDesc = app.description?.[lang] ?? app.description?.en ?? homeDescription;
      // Mirror client SEO.tsx: app name + short-tail keywords, capped at 12.
      const appKeywords = [appName, ...(seoKeywords[lang] ?? seoKeywords.en ?? [])].slice(0, 12).join(', ');
      const appCanonical = `${siteOrigin}/${encodeURIComponent(lang)}/${encodeURIComponent(app.id)}/`;
      const ogImage = `${siteOrigin}${app.iconPath}`;
      const appOgDims = await ogDimsFor(app.iconPath);

      const pageData = appPages.get(app.id);
      const localizedFaqs = (pageData?.faqs ?? []).map((f) => ({
        question: f.question?.[lang] ?? f.question?.en ?? '',
        answer: f.answer?.[lang] ?? f.answer?.en ?? '',
      })).filter((f) => f.question && f.answer);

      // Only link sections that actually have an article in this language -
      // empty sections render a `noindex` placeholder, and pointing internal
      // links at those wastes the crawl budget this nav is meant to direct.
      const labels = sectionLabels[lang] ?? sectionLabels.en ?? {};
      const hasSectionContent = (sectionId) =>
        lookupArticle(app.id, sectionId, lang) !== null ||
        (typeof listContentSlugs === 'function' &&
          listContentSlugs(app.id, sectionId, lang).length > 0);

      const sectionLinks = SECTIONS
        .filter((sectionId) => !LEGAL_SECTIONS.has(sectionId))
        .filter(hasSectionContent)
        .map((sectionId) => ({
          href: `/${encodeURIComponent(lang)}/${encodeURIComponent(app.id)}/${encodeURIComponent(sectionId)}/`,
          label: labels[sectionId] ?? sectionId,
        }));

      // Sibling apps: the only path for authority to flow between the seven
      // landing pages, which otherwise share no internal links at all.
      const siblingLinks = apps
        .filter((sibling) => sibling.id !== app.id)
        .map((sibling) => ({
          href: `/${encodeURIComponent(lang)}/${encodeURIComponent(sibling.id)}/`,
          label: sibling.name?.[lang] ?? sibling.name?.en ?? sibling.id,
        }));

      // Generate pre-rendered HTML content for App detail page
      const appContent = buildAppContent({ app, lang, pageData, longDescriptions, sectionLinks, siblingLinks });

      const appHtml = renderHtmlForRoute(templateHtml, {
        siteOrigin,
        hreflangConfig,
        langCodes,
        lang,
        appId: app.id,
        title: `${appName} - Appify`,
        description: appDesc,
        keywords: appKeywords,
        canonicalUrl: appCanonical,
        ogImage,
        ogImageWidth: appOgDims.width,
        ogImageHeight: appOgDims.height,
        jsonLdScripts: buildJsonLdScripts({
          siteOrigin,
          lang,
          appId: app.id,
          canonicalUrl: appCanonical,
          app: {
            name: appName,
            description: appDesc,
            appStoreUrl: app.appStoreUrl,
            websiteUrl: app.websiteUrl,
            ogImage,
          },
          pageData: { faqs: localizedFaqs },
        }),
        isRtl: lang === 'ar',
        appContent,
      });

      const appOut = path.join(DIST_DIR, lang, app.id, 'index.html');
      await fs.mkdir(path.dirname(appOut), { recursive: true });
      await fs.writeFile(appOut, appHtml, 'utf8');

      // Per-App content sections. These need real HTML files because Vercel has
      // no SPA rewrite - without them the route would 404 on direct access.
      // Indexability is content-driven: only routes with a Markdown article get
      // `index,follow` and join the sitemap. Legal sections (terms/privacy) are
      // authored in English only - all language URLs share the English body,
      // canonical collapses to /en/..., and hreflang narrows to en + x-default.
      for (const sectionId of SECTIONS) {
        const sectionName = labels[sectionId] ?? sectionId;
        const isLegal = LEGAL_SECTIONS.has(sectionId);
        // External legal pages (terms/privacy) live on the product's own
        // domain. The in-app route still needs a real index.html (Vercel has
        // no SPA rewrite), but it must never rank or appear in the sitemap.
        // Canonical points at the external URL so search engines consolidate
        // signals there.
        const externalUrl = isLegal ? app.externalLinks?.[sectionId] : undefined;
        const isExternalLegal = externalUrl !== undefined;

        const hit = !isExternalLegal ? lookupArticle(app.id, sectionId, lang) : null;
        // Blog and Features sections render a post-list view when multiple posts
        // exist, even without an `index.{lang}.md` landing file.
        const isMultiSection = sectionId === 'blog' || sectionId === 'features';
        const sectionPosts = !isExternalLegal && isMultiSection
          ? (typeof listContentSlugs === 'function' ? listContentSlugs(app.id, sectionId, lang) : [])
          : [];
        const hasMultiPosts = sectionPosts.length > 0;
        const hasContent = hit !== null || hasMultiPosts;

        // Native language availability for this section route:
        // - indexNativeLangs: langs with a native index article
        // - multiNativeLangs: langs with any native non-index post
        // Fallback-rendered pages (English body shown under a non-English URL)
        // canonicalize to the English URL so Google sees one canonical page.
        const indexNativeLangs = nativeLangsFor(app.id, sectionId, 'index');
        const multiNativeLangs = isMultiSection ? nativeMultiLangsFor(app.id, sectionId) : [];
        const sectionNativeLangs = [...new Set([...indexNativeLangs, ...multiNativeLangs])];
        // getContent falls back to English internally, so hit.usedLang cannot
        // tell us whether this render is a fallback - check the native index
        // language set instead.
        const isFallbackRender =
          (hit !== null && !indexNativeLangs.includes(lang)) ||
          (hasMultiPosts && !sectionNativeLangs.includes(lang));

        // Canonical: localized URL for native content, English URL for
        // fallback-rendered content (legal-only or partial translations), and
        // the external URL for pages hosted on another domain (so search
        // engines consolidate signals at the authoritative source).
        const canonicalLang = isFallbackRender ? 'en' : lang;
        const sectionCanonical = isExternalLegal
          ? externalUrl
          : `${siteOrigin}/${encodeURIComponent(canonicalLang)}/${encodeURIComponent(app.id)}/${encodeURIComponent(sectionId)}/`;

        // For content pages, the localized title uses the section label in the
        // viewer's language even if the body is English - this keeps the title
        // and breadcrumb readable while the body remains authoritative.
        // Section list pages (blog/features that have posts but no index.md)
        // have `hit === null`, so before adding the `hasMultiPosts` branch they
        // fell through to the "coming soon" copy even though the section ships
        // real articles. Title/description lead with the app name because that
        // is the keyword users search for ("image to pdf"), not the section
        // label. Both parts come from localized data, so this stays i18n-safe.
        const sectionListDesc = labels[`${sectionId}Desc`] ?? sectionName;
        // Google truncates snippets around 160 chars. Cut on a word boundary so
        // the description does not end mid-word; CJK locales have no spaces, in
        // which case the hard slice is the correct fallback.
        const listDescRaw = `${appName} ${sectionName}: ${sectionListDesc}. ${appDesc}`;
        const listDescCut = listDescRaw.slice(0, 157);
        const listDescBoundary = listDescCut.lastIndexOf(' ');
        const listDescription = listDescRaw.length <= 157
          ? listDescRaw
          : `${(listDescBoundary > 100 ? listDescCut.slice(0, listDescBoundary) : listDescCut).replace(/[\s,;:.—-]+$/, '')}…`;

        const sectionTitle = hasContent && hit
          ? (isLegal && lang !== 'en'
              ? `${sectionName} - ${appName} - Appify`
              : `${hit.article.title} - Appify`)
          : hasMultiPosts
            ? `${appName} ${sectionName} - Appify`
            : `${sectionName} - ${appName} - Appify`;
        const sectionDescription = isExternalLegal
          ? `${sectionName} - ${appName}. ${sectionName} is published on the official ${appName} site.`
          : hasContent && hit
            ? (hit.article.description || `${sectionName} - ${appName}.`)
            : hasMultiPosts
              ? listDescription
              : `${sectionName} - ${appName}. ${labels.comingSoonDesc ?? appDesc}`;

        // WebPage JSON-LD for content-bearing sections. Helps Google understand
        // the page as a long-form document rather than an app page. Skipped for
        // external legal pages because the canonical points elsewhere and we
        // don't want this site to claim structured-data ownership of those URLs.
        const sectionJsonLd = hasContent && hit
          ? [
              {
                '@context': 'https://schema.org',
                '@type': 'WebPage',
                name: hit.article.title,
                description: hit.article.description,
                url: sectionCanonical,
                inLanguage: canonicalLang,
                isPartOf: { '@type': 'WebSite', name: 'Appify', url: siteOrigin },
                about: { '@type': 'SoftwareApplication', name: appName, url: `${siteOrigin}/${encodeURIComponent(canonicalLang)}/${encodeURIComponent(app.id)}/` },
                ...(hit.article.date ? { dateModified: hit.article.date } : {}),
              },
            ]
          : [];

        const sectionHtml = renderHtmlForRoute(templateHtml, {
          siteOrigin,
          hreflangConfig,
          langCodes,
          lang,
          appId: app.id,
          section: sectionId,
          title: sectionTitle,
          description: sectionDescription,
          keywords: appKeywords,
          canonicalUrl: sectionCanonical,
          ogImage,
          ogImageWidth: appOgDims.width,
          ogImageHeight: appOgDims.height,
          jsonLdScripts: sectionJsonLd,
          isRtl: lang === 'ar',
          // External legal pages are indexable with a canonical pointing at the
          // authoritative external URL - noindex+canonical must never be mixed
          // (Google would not consolidate signals on a noindex page).
          noIndex: !hasContent && !isExternalLegal,
          // hreflang cluster covers only languages where this section route
          // natively exists; external-canonical pages emit no cluster at all
          // because their canonical points at another domain.
          hreflangLangs: isExternalLegal ? [] : sectionNativeLangs,
          appContent: buildSectionContent({
            app,
            lang,
            section: sectionId,
            labels,
            article: hasContent && hit ? hit.article : null,
            externalUrl: isExternalLegal ? externalUrl : undefined,
            posts: sectionPosts,
          }),
        });

        const sectionOut = path.join(DIST_DIR, lang, app.id, sectionId, 'index.html');
        await fs.mkdir(path.dirname(sectionOut), { recursive: true });
        await fs.writeFile(sectionOut, sectionHtml, 'utf8');

        // Sitemap inclusion rules:
        // - External legal pages -> never include (canonical lives elsewhere).
        // - No content -> never include.
        // - Legal (terms/privacy) with English-only content -> include /en/... once.
        // - Other content -> include every lang URL where the route renders.
        // lastmod comes from the article's front-matter date; posts are sorted
        // date-desc so the first one is the newest.
        if (isExternalLegal) {
          // skip
        } else if (hasContent && isLegal) {
          if (!sectionUrls.some((s) => s.appId === app.id && s.section === sectionId)) {
            const enHit = lookupArticle(app.id, sectionId, 'en');
            sectionUrls.push({
              appId: app.id,
              section: sectionId,
              lang: null,
              lastmod: enHit?.article?.date,
            });
          }
        } else if (hasContent) {
          // Only list URLs whose content exists natively in this language. A
          // page rendered from the English fallback canonicalizes to the
          // English URL, so listing it under 15 locales would submit
          // duplicate URLs for the same content.
          const isNative = indexNativeLangs.includes(lang) || multiNativeLangs.includes(lang);
          if (isNative) {
            sectionUrls.push({
              appId: app.id,
              section: sectionId,
              lang,
              lastmod: hit?.article?.date ?? sectionPosts[0]?.date,
            });
          }
        }
      }

      // Multi-post sections (blog, features): one index.html per (lang, slug).
      // listContentSlugs falls back to English summaries, so a post page may
      // render for a language whose translation does not exist. Native posts
      // canonicalize to themselves; fallback-rendered posts canonicalize to the
      // English URL and stay out of the sitemap.
      if (typeof listContentSlugs === 'function') {
        for (const sectionId of ['blog', 'features']) {
          const posts = listContentSlugs(app.id, sectionId, lang);
          for (const post of posts) {
            const postLangs = nativeLangsFor(app.id, sectionId, post.slug);
            const isNativePost = postLangs.includes(lang);
            const canonicalLang = isNativePost ? lang : 'en';
            const postCanonical = `${siteOrigin}/${encodeURIComponent(canonicalLang)}/${encodeURIComponent(app.id)}/${encodeURIComponent(sectionId)}/${encodeURIComponent(post.slug)}/`;
            const postTitle = `${post.title} - ${appName}`;
            const postDescription = post.description || `${post.title} - ${appName}`;
            const postJsonLd = [
              {
                '@context': 'https://schema.org',
                '@type': 'Article',
                headline: post.title,
                description: post.description,
                image: [ogImage],
                url: postCanonical,
                inLanguage: canonicalLang,
                // Google's Article rich-result guidance requires author;
                // Appify articles are brand-authored, so Organization.
                author: { '@type': 'Organization', name: 'Appify', url: siteOrigin },
                publisher: { '@type': 'Organization', name: 'Appify', url: siteOrigin },
                datePublished: post.date,
                dateModified: post.date,
                isPartOf: { '@type': 'WebSite', name: 'Appify', url: siteOrigin },
                about: { '@type': 'SoftwareApplication', name: appName, url: `${siteOrigin}/${encodeURIComponent(canonicalLang)}/${encodeURIComponent(app.id)}/` },
              },
            ];
            const postHtml = renderHtmlForRoute(templateHtml, {
              siteOrigin,
              hreflangConfig,
              langCodes,
              lang,
              appId: app.id,
              section: sectionId,
              // hreflang alternates must point at the same post in each
              // language (slug included) and only where it natively exists.
              slug: post.slug,
              hreflangLangs: postLangs,
              title: postTitle,
              description: postDescription,
              keywords: appKeywords,
              canonicalUrl: postCanonical,
              ogImage,
              ogImageWidth: appOgDims.width,
              ogImageHeight: appOgDims.height,
              jsonLdScripts: postJsonLd,
              isRtl: lang === 'ar',
              appContent: buildSectionContent({
                app,
                lang,
                section: sectionId,
                labels,
                article: getContent(app.id, sectionId, lang, post.slug),
                externalUrl: undefined,
              }),
            });
            const postOut = path.join(DIST_DIR, lang, app.id, sectionId, post.slug, 'index.html');
            await fs.mkdir(path.dirname(postOut), { recursive: true });
            await fs.writeFile(postOut, postHtml, 'utf8');

            if (isNativePost) {
              sectionUrls.push({
                appId: app.id,
                section: `${sectionId}/${post.slug}`,
                lang,
                lastmod: post.date,
              });
            }
          }
        }
      }
    }
  }

  // Generate sitemap.xml into dist (overwrites public copy)
  const sitemapXml = toSitemapXml({
    siteOrigin,
    languages: langCodes,
    apps,
    sectionUrls,
  });
  await fs.writeFile(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

  console.log(`[seo] prerendered ${langCodes.length} languages, ${apps.length} apps, wrote sitemap.xml`);
}

main().catch((err) => {
  console.error('[seo] prerender failed:', err);
  process.exitCode = 1;
});
