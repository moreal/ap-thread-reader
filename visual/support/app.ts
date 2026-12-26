import { expect, type Page } from "@playwright/test";

export const ALICE_THREAD = "http://fediverse.test/users/alice/posts/1";
export const BOB_THREAD = "http://fediverse.test/users/bob/posts/1";
export const EVE_THREAD = "http://fediverse.test/users/eve/posts/1";
export const MISSING_THREAD = "http://fediverse.test/users/alice/posts/404";

export const SERVER_FUNCTIONS = "**/_serverFn/**";

interface ReadPageOptions {
  language?: string;
  ssr?: boolean;
}

export function createReadPath(url: string, options: ReadPageOptions = {}): string {
  const search = new URLSearchParams({ url });

  if (options.ssr) {
    search.set("ssr", "true");
  }

  if (options.language) {
    search.set("language", options.language);
  }

  return `/read?${search}`;
}

export async function openPage(page: Page, path: string) {
  await page.goto(path, { waitUntil: "networkidle" });
  await waitForHydration(page);
}

export async function expectScreenshot(page: Page, name: string) {
  await expect(page).toHaveScreenshot(`${name}.png`, { fullPage: true });
}

/** TanStack Router removes this global once the client has taken over the server's HTML. */
async function waitForHydration(page: Page) {
  await page.waitForFunction(() => !("$_TSR" in window));
}
