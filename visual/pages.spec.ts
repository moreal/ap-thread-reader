import { expect, test } from "@playwright/test";
import {
  ALICE_THREAD,
  BOB_THREAD,
  createReadPath,
  EVE_THREAD,
  expectScreenshot,
  MISSING_THREAD,
  openPage,
  SERVER_FUNCTIONS,
} from "./support/app";

const PAGES = [
  { name: "home", path: "/" },
  { name: "thread", path: createReadPath(ALICE_THREAD) },
  { name: "thread-rich-content", path: createReadPath(BOB_THREAD) },
  { name: "thread-translated", path: createReadPath(ALICE_THREAD, { language: "ko" }) },
  { name: "thread-fallback", path: createReadPath(BOB_THREAD, { language: "ko" }) },
  { name: "thread-server-rendered", path: createReadPath(ALICE_THREAD, { ssr: true }) },
  { name: "thread-not-found", path: createReadPath(MISSING_THREAD) },
  { name: "url-missing", path: "/read" },
];

for (const { name, path } of PAGES) {
  test(`${name} 페이지의 모습이 유지된다`, async ({ page }) => {
    await openPage(page, path);

    await expect(page.getByRole("status")).toHaveCount(0);
    await expectScreenshot(page, name);
  });
}

test("스레드를 불러오는 동안 로딩 화면을 보여준다", async ({ page }) => {
  await page.route(SERVER_FUNCTIONS, () => {});

  await page.goto(createReadPath(ALICE_THREAD));

  await expect(page.getByRole("status")).toBeVisible();
  await expectScreenshot(page, "thread-loading");
});

test("브라우저에서 읽은 스레드를 제목에 보여준다", async ({ page }) => {
  await openPage(page, createReadPath(ALICE_THREAD));

  await expect(page).toHaveTitle("Alice's thread - Thread Reader");
});

for (const ssr of [false, true]) {
  test(`허용하지 않은 HTML을 본문에서 지운다 (ssr=${ssr})`, async ({ page }) => {
    await openPage(page, createReadPath(BOB_THREAD, { ssr }));

    await expect(page.getByRole("heading", { name: "Rich content" })).toBeVisible();
    await expect(page.locator(".post-content :is(script, img)")).toHaveCount(0);
    expect(
      await page.evaluate(() => "fixtureScriptRan" in window || "fixtureHandlerRan" in window),
    ).toBe(false);
  });

  test(`웹 주소가 아닌 작성자와 글 주소는 링크로 만들지 않는다 (ssr=${ssr})`, async ({ page }) => {
    await openPage(page, createReadPath(EVE_THREAD, { ssr }));

    await expect(page.locator(".author-name")).toHaveText("Eve");
    await expect(page.locator(".thread-meta a")).toHaveCount(0);
  });
}

for (const { name, path } of PAGES) {
  test(`${name} 페이지를 오류 없이 연다`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") {
        errors.push(message.text());
      }
    });

    await openPage(page, path);

    expect(errors).toEqual([]);
  });
}

for (const [locale, heading] of [
  ["ko-KR", "사용 방법"],
  ["ja-JP", "使い方"],
]) {
  test.describe(`${locale} 브라우저`, () => {
    test.use({ locale });

    test("브라우저 언어로 화면을 보여준다", async ({ page }) => {
      await openPage(page, "/");

      await expect(page.getByRole("heading", { name: heading })).toBeVisible();
      await expectScreenshot(page, `home-${locale}`);

      await openPage(page, createReadPath(BOB_THREAD, { language: "ko" }));

      await expect(page.getByRole("article")).toBeVisible();
      await expectScreenshot(page, `thread-${locale}`);
    });
  });
}

test.describe("다크 모드", () => {
  test.use({ colorScheme: "dark" });

  test("어두운 색으로 화면을 보여준다", async ({ page }) => {
    await openPage(page, "/");
    await expectScreenshot(page, "home-dark");

    await openPage(page, createReadPath(BOB_THREAD));
    await expect(page.getByRole("article")).toBeVisible();
    await expectScreenshot(page, "thread-dark");
  });
});

test.describe("JavaScript를 쓰지 않는 클라이언트", () => {
  test.use({ javaScriptEnabled: false });

  test("서버가 렌더링한 화면만으로 읽을 수 있다", async ({ page }) => {
    await page.goto("/");
    await expectScreenshot(page, "home-html");

    await page.goto(createReadPath(ALICE_THREAD, { language: "ko", ssr: true }));
    await expect(page).toHaveTitle("Alice's thread - Thread Reader");
    await expectScreenshot(page, "thread-html");

    await page.goto(createReadPath(ALICE_THREAD));
    await expectScreenshot(page, "thread-loading-html");
  });
});

test.describe("서버와 시간대가 다른 브라우저", () => {
  test.use({ timezoneId: "Asia/Seoul" });

  test("서버가 렌더링한 스레드도 브라우저 시간대로 보여준다", async ({ page }) => {
    await openPage(page, createReadPath(ALICE_THREAD, { ssr: true }));

    await expect(page.locator("time")).toHaveText("1/1/2024, 7:00:00 PM");
    await expectScreenshot(page, "thread-server-rendered-seoul");
  });
});
