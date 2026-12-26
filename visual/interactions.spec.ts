import { expect, test } from "@playwright/test";
import {
  ALICE_THREAD,
  createReadPath,
  expectScreenshot,
  openPage,
  SERVER_FUNCTIONS,
} from "./support/app";

test("잘못된 URL을 제출하면 오류를 보여준다", async ({ page }) => {
  await openPage(page, "/");
  const urlInput = page.getByRole("textbox", { name: "Post URL" });
  const submitButton = page.getByRole("button", { name: "Read Thread" });

  await submitButton.click();
  await expect(page.getByRole("alert")).toHaveText("Please enter a URL");
  await expect(urlInput).toHaveAttribute("aria-invalid", "true");
  await page.mouse.move(0, 0);
  await expectScreenshot(page, "url-empty");

  await urlInput.fill("ftp://example.com/");
  await submitButton.click();
  await expect(page.getByRole("alert")).toHaveText("Please enter a valid HTTP or HTTPS URL");
  await urlInput.focus();
  await page.mouse.move(0, 0);
  await expectScreenshot(page, "url-invalid");
});

test("URL을 제출하면 스레드로 이동하고 뒤로 돌아올 수 있다", async ({ page }) => {
  await openPage(page, "/");

  await page.getByRole("textbox", { name: "Post URL" }).fill(ALICE_THREAD);
  await page.getByRole("button", { name: "Read Thread" }).click();
  await expect(page.getByRole("article")).toBeVisible();
  await page.mouse.move(0, 0);
  await expectScreenshot(page, "thread-from-home");

  await page.getByRole("link", { name: "← Back" }).click();
  await expect(page.getByRole("heading", { name: "How to use" })).toBeVisible();
  await expect(page).toHaveTitle("Thread Reader");
  await page.mouse.move(0, 0);
  await expectScreenshot(page, "home-after-back");
});

test("홈에서 이동하는 동안에도 뒤로 가기를 보여준다", async ({ page }) => {
  await openPage(page, "/");
  await page.route(SERVER_FUNCTIONS, () => {});

  await page.getByRole("textbox", { name: "Post URL" }).fill(ALICE_THREAD);
  await page.getByRole("button", { name: "Read Thread" }).click();

  await expect(page.getByRole("status")).toBeVisible();
  await page.mouse.move(0, 0);
  await expectScreenshot(page, "loading-from-home");
});

test("글 언어를 고르면 해당 언어의 본문을 보여준다", async ({ page }) => {
  await openPage(page, createReadPath(ALICE_THREAD));

  await page.getByRole("button", { name: "ja" }).click();
  await expect(page.getByText("これはスレッドの3番目で最後の投稿です。")).toBeVisible();
  await expect(page.getByRole("button", { name: "ja" })).toHaveAttribute("aria-pressed", "true");
  await page.mouse.move(0, 0);
  await expectScreenshot(page, "content-language-ja");

  await page.getByRole("button", { name: "ko" }).click();
  await expect(page.getByText("이것은 스레드의 세 번째이자 마지막 게시물입니다.")).toBeVisible();
  await expect(page).toHaveURL(/language=ko/);
  await expect(page).toHaveTitle("Alice's thread - Thread Reader");
});

test("서버가 렌더링한 스레드에서도 글 언어를 바꿀 수 있다", async ({ page }) => {
  await openPage(page, createReadPath(ALICE_THREAD, { ssr: true }));

  await page.getByRole("button", { name: "ja" }).click();

  await expect(page.getByText("これはスレッドの3番目で最後の投稿です。")).toBeVisible();
});

test("화면 언어를 바꾸면 모든 문구가 바뀐다", async ({ page }) => {
  await openPage(page, "/");
  const localeSelect = page.getByRole("combobox", { name: "Language" });

  await localeSelect.selectOption("ko");
  await expect(page.getByRole("heading", { name: "사용 방법" })).toBeVisible();
  await expect(localeSelect).toHaveValue("ko");
  await expect(page.getByPlaceholder("Mastodon 또는 Fediverse 포스트 URL")).toBeVisible();
  await localeSelect.blur();
  await expectScreenshot(page, "home-switched-to-ko");

  await localeSelect.selectOption("en");
  await expect(page.getByRole("heading", { name: "How to use" })).toBeVisible();
  await expect(localeSelect).toHaveValue("en");
});

test("스레드에서 화면 언어를 바꿔도 본문이 유지된다", async ({ page }) => {
  await openPage(page, createReadPath(ALICE_THREAD));

  await page.getByRole("combobox", { name: "Language" }).selectOption("ja");

  await expect(page.getByRole("heading", { name: "スレッドリーダー" })).toBeVisible();
  await expect(page.getByRole("article")).toBeVisible();
  await page.getByRole("combobox").blur();
  await expectScreenshot(page, "thread-switched-to-ja");
});

test("버튼과 링크는 hover와 focus 상태의 모습을 유지한다", async ({ page }) => {
  await openPage(page, createReadPath(ALICE_THREAD));

  await page.getByRole("button", { name: "ko" }).hover();
  await expectScreenshot(page, "content-language-hover");
  await page.getByRole("link", { name: "Alice" }).hover();
  await expectScreenshot(page, "author-hover");
  await page.mouse.move(0, 0);

  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to main content" })).toBeFocused();
  await expectScreenshot(page, "skip-link-focus");
  await page.getByRole("button", { name: "ko" }).focus();
  await expectScreenshot(page, "content-language-focus");
});
