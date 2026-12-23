import type { App } from "./apps";

/**
 * Call-to-action wording for products that run in the browser.
 *
 * Every app on this site is an iOS app you install from the App Store, so the
 * download button and the QR code are the normal way in. A web product has no
 * App Store page to point at, so it gets a different call to action: open the
 * site. The wording lives here so the hero, the download block, the home card
 * and the "learn more" grid all say the same thing.
 */
export const webCta: Record<
  string,
  {
    visitSite: string;
    startNow: string;
    startNowDesc: string;
    openSite: string;
    openSiteDesc: string;
  }
> = {
  en: {
    visitSite: "Visit site",
    startNow: "Start creating",
    startNowDesc:
      "Open it in your browser — there is nothing to install and no account needed to start.",
    openSite: "Open the website",
    openSiteDesc: "Use it right in your browser",
  },
  zh: {
    visitSite: "访问官网",
    startNow: "开始制作",
    startNowDesc: "在浏览器里打开就能用，不用安装，也不必注册就能开始。",
    openSite: "打开官网",
    openSiteDesc: "直接在浏览器里使用",
  },
  "zh-TW": {
    visitSite: "造訪官網",
    startNow: "開始製作",
    startNowDesc: "在瀏覽器裡開啟就能用，不用安裝，也不必註冊就能開始。",
    openSite: "打開官網",
    openSiteDesc: "直接在瀏覽器裡使用",
  },
  ja: {
    visitSite: "公式サイトへ",
    startNow: "制作をはじめる",
    startNowDesc:
      "ブラウザで開くだけ。インストールもアカウント登録も不要です。",
    openSite: "公式サイトを開く",
    openSiteDesc: "ブラウザですぐに使える",
  },
  ko: {
    visitSite: "공식 사이트 방문",
    startNow: "제작 시작하기",
    startNowDesc:
      "브라우저에서 바로 열면 됩니다. 설치도 계정도 필요 없습니다.",
    openSite: "웹사이트 열기",
    openSiteDesc: "브라우저에서 바로 사용",
  },
  vi: {
    visitSite: "Truy cập trang web",
    startNow: "Bắt đầu tạo",
    startNowDesc:
      "Mở bằng trình duyệt — không cần cài đặt, cũng không cần tài khoản để bắt đầu.",
    openSite: "Mở trang web",
    openSiteDesc: "Dùng ngay trong trình duyệt",
  },
  id: {
    visitSite: "Buka situs",
    startNow: "Mulai membuat",
    startNowDesc:
      "Buka di browser — tidak perlu memasang apa pun, dan tanpa akun untuk memulai.",
    openSite: "Buka situs web",
    openSiteDesc: "Langsung dipakai di browser",
  },
  ar: {
    visitSite: "زيارة الموقع",
    startNow: "ابدأ الإنشاء",
    startNowDesc:
      "افتحه في المتصفح — لا حاجة إلى تثبيت، ولا إلى حساب للبدء.",
    openSite: "افتح الموقع",
    openSiteDesc: "استخدمه مباشرة في المتصفح",
  },
  fr: {
    visitSite: "Visiter le site",
    startNow: "Commencer la création",
    startNowDesc:
      "Ouvrez-le dans votre navigateur — rien à installer, aucun compte requis pour commencer.",
    openSite: "Ouvrir le site",
    openSiteDesc: "À utiliser directement dans le navigateur",
  },
  de: {
    visitSite: "Website besuchen",
    startNow: "Jetzt gestalten",
    startNowDesc:
      "Im Browser öffnen — nichts zu installieren, kein Konto zum Starten nötig.",
    openSite: "Website öffnen",
    openSiteDesc: "Direkt im Browser nutzen",
  },
  es: {
    visitSite: "Visitar el sitio",
    startNow: "Empieza a crear",
    startNowDesc:
      "Ábrelo en tu navegador: no hay nada que instalar ni cuenta que crear para empezar.",
    openSite: "Abrir el sitio",
    openSiteDesc: "Úsalo directamente en el navegador",
  },
  pt: {
    visitSite: "Visitar o site",
    startNow: "Comece a criar",
    startNowDesc:
      "Abra no navegador — não há nada para instalar nem conta para começar.",
    openSite: "Abrir o site",
    openSiteDesc: "Use direto no navegador",
  },
  it: {
    visitSite: "Visita il sito",
    startNow: "Inizia a creare",
    startNowDesc:
      "Aprilo nel browser: non c'è nulla da installare né account per iniziare.",
    openSite: "Apri il sito",
    openSiteDesc: "Usalo direttamente nel browser",
  },
  ru: {
    visitSite: "Перейти на сайт",
    startNow: "Начните создавать",
    startNowDesc:
      "Откройте в браузере — ничего не нужно устанавливать, аккаунт для старта не требуется.",
    openSite: "Открыть сайт",
    openSiteDesc: "Работает прямо в браузере",
  },
  th: {
    visitSite: "เปิดเว็บไซต์",
    startNow: "เริ่มสร้างงาน",
    startNowDesc:
      "เปิดในเบราว์เซอร์ได้เลย — ไม่ต้องติดตั้งอะไร และไม่ต้องสมัครบัญชีก็เริ่มได้",
    openSite: "เปิดเว็บไซต์",
    openSiteDesc: "ใช้งานได้ในเบราว์เซอร์ทันที",
  },
};

/** True when the product runs in the browser instead of the App Store. */
export function isWebApp(app: App): boolean {
  return Boolean(app.websiteUrl);
}

/** Where the primary call to action should point. */
export function appCtaUrl(app: App): string {
  return app.websiteUrl ?? app.appStoreUrl;
}
