import { readFile } from "node:fs/promises";
import { join } from "node:path";

const FEDIVERSE_ORIGIN = "http://fediverse.test";
const FIXTURE_ORIGIN = "http://localhost:4321";
const ROOT_DIR = join(import.meta.dirname, "..", "..");
const FIXTURE_DIRS = [
  join(ROOT_DIR, "fixtures", "activitypub"),
  join(ROOT_DIR, "visual", "fixtures"),
];

const originalFetch = globalThis.fetch;

/**
 * Fedify refuses to load documents from localhost, so the fixture server cannot feed the
 * web app. Preloading this module answers requests to a made-up public host instead.
 */
globalThis.fetch = async (input, init) => {
  const url = new URL(input instanceof Request ? input.url : input);

  if (url.origin !== FEDIVERSE_ORIGIN) {
    return await originalFetch(input, init);
  }

  const body = await readFixture(url.pathname);

  return body === null
    ? new Response("Not Found", { status: 404 })
    : new Response(body, { headers: { "Content-Type": "application/activity+json" } });
};

async function readFixture(pathname: string): Promise<string | null> {
  for (const directory of FIXTURE_DIRS) {
    try {
      const text = await readFile(join(directory, `${pathname}.json`), "utf8");
      return text.replaceAll(FIXTURE_ORIGIN, FEDIVERSE_ORIGIN);
    } catch {
      continue;
    }
  }

  return null;
}
