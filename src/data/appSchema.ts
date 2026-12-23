/**
 * Schema.org facts about each app, shared by the browser bundle and the
 * pre-renderer. Both have to describe an app the same way: Google compares
 * the structured data it reads from the pre-rendered HTML with the one the
 * page ships after hydration.
 */
const APP_CATEGORIES: Record<string, string> = {
  "work-hours-tracker": "ProductivityApplication",
  "money-tracker": "FinanceApplication",
  "image-to-pdf": "UtilityApplication",
  "image-converter": "UtilityApplication",
  "cleanphoto": "UtilityApplication",
  "translate-offline-translator": "UtilityApplication",
  "paperscan": "UtilityApplication",
  "promo-studio": "MultimediaApplication",
};

/** The schema.org category that fits the app. */
export function appCategory(appId: string): string {
  return APP_CATEGORIES[appId] ?? "ProductivityApplication";
}

/** A product that runs in the browser is not an iOS app. */
export function appOperatingSystem(isWebProduct: boolean): string {
  return isWebProduct ? "Web" : "iOS";
}
