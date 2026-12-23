export interface AppPageData {
  appId: string;
  features: Feature[];
  screenshots: string[];
  faqs: FAQ[];
  stats: {
    rating: number;
    ratingCount: string;
    downloads: string;
  };
}

export interface Feature {
  icon: string;
  title: Record<string, string>;
  description: Record<string, string>;
  /** Optional slug for the detail page. When set, the card becomes a link. */
  slug?: string;
}

export interface FAQ {
  question: Record<string, string>;
  answer: Record<string, string>;
}

/**
 * One language's copy for an app page. Kept in its own file so every
 * language can be added without touching the shared page definition.
 */
export interface AppPageLocale {
  /** One-liner shown on the app card and in listings. */
  description: string;
  /** The paragraph that opens the app page. */
  longDescription: string;
  /** Keyed by the feature slug, so the order never depends on the file. */
  features: Record<string, { title: string; description: string }>;
  /** Same order as the FAQ list on the page. */
  faqs: Array<{ question: string; answer: string }>;
}
