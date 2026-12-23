import type { AppPageData, AppPageLocale } from "./types";

import { promoStudioLocales } from "./locales/index";

// Promo Studio is a web app, so the copy never talks about an app store
// rating or a download count: there are neither. Every language that is
// not written here falls back to English.
const base: AppPageData = {
  appId: "promo-studio",
  features: [
    {
      icon: "zap",
      slug: "promo-film-templates",
      title: {
        en: "Promo Film Templates",
        zh: "宣传短片模板",
      },
      description: {
        en: "Eight short-film designs, each in portrait and in wide. The layout, the caption styling and the cut rhythm are already set, so you swap in your own shots and rewrite the words.",
        zh: "8 款短片设计，每款都有竖屏和横屏两个版本。版式、字幕样式和剪辑节奏都排好了，你把自己的素材放进去、把文案改掉就行。",
      },
    },
    {
      icon: "layout",
      slug: "app-store-screenshots",
      title: {
        en: "App Store Screenshot Sets",
        zh: "应用商店截图套装",
      },
      description: {
        en: "Thirteen screenshot sets for the App Store and Google Play. Pick a set, drop your screens into the phone frames, then adjust the headline, the colours and the background.",
        zh: "13 套应用商店截图模板，App Store 和 Google Play 都能用。选一套，把你的界面截图放进手机框，再改改标题、颜色和背景。",
      },
    },
    {
      icon: "compress",
      slug: "exact-export-sizes",
      title: {
        en: "Exact Store Export Sizes",
        zh: "精确的商店尺寸",
      },
      description: {
        en: 'Every store size is covered: iPhone 6.1" to 6.9", both iPad sizes, Android phones, tablets, TV and watch. One project holds both sets, so the same work reaches both stores.',
        zh: "商店要的尺寸全都覆盖：iPhone 6.1 到 6.9 英寸、两款 iPad、安卓手机、平板、电视和手表。一个项目里同时装着两套尺寸，一份活儿就能同时上架两个商店。",
      },
    },
    {
      icon: "layers",
      slug: "device-mockups",
      title: {
        en: "Device Mockups",
        zh: "设备外框",
      },
      description: {
        en: "Ten device frames to put your screenshots in, including borderless and no-frame layouts. Switch frames without losing the arrangement you already built.",
        zh: "10 种设备外框可以把你的截图放进去，其中也包括无边框和不带框的排版。换外框不会把你已经排好的版面弄乱。",
      },
    },
    {
      icon: "text",
      slug: "brand-and-copy",
      title: {
        en: "Brand and Copy",
        zh: "品牌与文案",
      },
      description: {
        en: "Sixteen typefaces, your own colours, and captions you can retime. Licensed music comes with the templates, so the film never carries a song you have no right to use.",
        zh: "16 款字体，配色随你改，字幕的时间和内容也能重排。音乐来自模板自带的授权曲库，成片里不会出现一首你无权使用的歌。",
      },
    },
    {
      icon: "shield",
      slug: "local-first",
      title: {
        en: "Everything Stays on Your Device",
        zh: "素材留在本机",
      },
      description: {
        en: "The editor, the renderer and the exporter all run in your browser. Your images, video and music are read from your device and the finished file is written back to it.",
        zh: "编辑器、渲染和导出都在你自己的浏览器里跑。图片、视频和音乐从你的设备读取，成品直接写回你的设备。",
      },
    },
  ],
  screenshots: [
    "/images/promo-studio/ios-1.jpg",
    "/images/promo-studio/ios-2.jpg",
    "/images/promo-studio/ios-3.jpg",
    "/images/promo-studio/ios-4.jpg",
    "/images/promo-studio/ios-5.jpg",
    "/images/promo-studio/ios-6.jpg",
    "/images/promo-studio/ios-7.jpg",
  ],
  faqs: [
    {
      question: {
        en: "Do I need an account to export?",
        zh: "导出需要注册账号吗？",
      },
      answer: {
        en: "Editing does not need one. You can open a template and work on it for as long as you like. Exporting does need a sign-in, because the finished film belongs to the account it was made with. Signing in with Google is enough.",
        zh: "编辑不需要注册。你可以打开一个模板，想改多久都行。需要账号的是导出这一步——成片归属于制作它所用的账号，用 Google 登录就够了。",
      },
    },
    {
      question: {
        en: "Which file formats can I export?",
        zh: "可以导出哪些文件格式？",
      },
      answer: {
        en: "Films come out as MP4 (H.264), MP4 H.265, MOV, MKV or WebM. MP4 is the default, because social platforms, mail clients and slide decks all take it as it is. A screenshot set is exported as a zip of PNGs, one file per page.",
        zh: "视频可以导出为 MP4（H.264）、MP4 H.265、MOV、MKV 或 WebM。默认是 MP4，因为社交平台、邮件客户端和幻灯片都能直接用它。截图套装导出成一个 PNG 的 zip 包，每页一个文件。",
      },
    },
    {
      question: {
        en: "Do my files get uploaded anywhere?",
        zh: "我的文件会被上传到哪里吗？",
      },
      answer: {
        en: "No. There is no upload endpoint for your work, so there is no copy of it on the server. Your projects live in your own browser, which also means they do not follow you to another device.",
        zh: "不会。服务里没有上传作品的接口，所以服务器上不存在你的作品副本。你的项目存在自己的浏览器里，也就是说它们不会跟着你换设备。",
      },
    },
    {
      question: {
        en: "How many exports do I get on the free plan?",
        zh: "免费版能导出几次？",
      },
      answer: {
        en: "One a day, counted by the time zone of your own browser. Pro Monthly and Pro Yearly remove the limit while the plan runs, and Pro Lifetime is a one-time payment that never expires. Templates, editing and previews are free either way.",
        zh: "每天一次，按你自己浏览器所在的时区计算。Pro 月付和 Pro 年付在有效期内不限次数，Pro 买断是一次性付款、永不失效。模板、编辑和预览无论付费与否都免费。",
      },
    },
    {
      question: {
        en: "Is there a watermark on what I export?",
        zh: "导出的作品上有水印吗？",
      },
      answer: {
        en: "No. Nothing is stamped on the film or on the screenshots. The file you download carries only what you put into it — no watermark to crop off and no account badge in the corner.",
        zh: "没有。成片和截图上不会盖任何东西，你下载到的文件里只有你自己放进去的内容。既不用裁水印，也不用担心角落里有账号角标。",
      },
    },
    {
      question: {
        en: "Do I need video editing experience?",
        zh: "我需要会剪辑吗？",
      },
      answer: {
        en: "No. A template already holds the layout, the caption styling and the timing, so there is nothing to build from scratch. If you have never made a promo film, start from one of the built-in designs and change the words and the shots.",
        zh: "不需要。模板里已经带好了版式、字幕样式和节奏，你不用从零开始搭什么。如果从来没做过宣传片，就从内置设计里挑一个，把文案和素材换掉。",
      },
    },
  ],
  stats: {
    rating: 0,
    ratingCount: "",
    downloads: "",
  },
};

/**
 * Merges one language into the page. Features are matched by slug and FAQs
 * by position, so a locale file only has to carry the strings it owns.
 */
function mergeLocale(
  page: AppPageData,
  lang: string,
  locale: AppPageLocale,
): AppPageData {
  return {
    ...page,
    features: page.features.map((feature) => {
      const own = feature.slug ? locale.features[feature.slug] : undefined;
      if (!own?.title || !own.description) return feature;
      return {
        ...feature,
        title: { ...feature.title, [lang]: own.title },
        description: { ...feature.description, [lang]: own.description },
      };
    }),
    faqs: page.faqs.map((faq, index) => {
      const own = locale.faqs[index];
      if (!own?.question || !own.answer) return faq;
      return {
        question: { ...faq.question, [lang]: own.question },
        answer: { ...faq.answer, [lang]: own.answer },
      };
    }),
  };
}

export const promoStudio: AppPageData = Object.entries(
  promoStudioLocales,
).reduce((page, [lang, locale]) => mergeLocale(page, lang, locale), base);
