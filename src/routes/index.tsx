import { createFileRoute, useNavigate, type HistoryState } from "@tanstack/solid-router";
import { createSignal, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { LocaleSwitcher } from "@/presentation/web/components/LocaleSwitcher";
import { useI18n } from "@/presentation/web/context/I18nContext";

interface NavigationState extends HistoryState {
  fromIndex?: boolean;
}

type UrlError = "empty" | "invalid";

function isValidUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  const navigate = useNavigate();
  const i18n = useI18n();
  const [url, setUrl] = createSignal("");
  const [error, setError] = createSignal<UrlError | null>(null);

  const errorMessage = () =>
    error() === "empty"
      ? i18n._("Please enter a URL")
      : i18n._("Please enter a valid HTTP or HTTPS URL");

  const handleSubmit: JSX.EventHandler<HTMLFormElement, SubmitEvent> = (e) => {
    e.preventDefault();
    setError(null);

    if (!url().trim()) {
      setError("empty");
      return;
    }

    if (!isValidUrl(url())) {
      setError("invalid");
      return;
    }

    navigate({
      to: "/read",
      search: { url: url() },
      state: { fromIndex: true } as NavigationState,
    });
  };

  return (
    <div class="container">
      <header class="header">
        <h1>{i18n._("Thread Reader")}</h1>
        <p class="subtitle">{i18n._("Read Fediverse threads as a single article")}</p>
        <LocaleSwitcher />
      </header>

      <main id="main-content" class="home-content">
        <form onSubmit={handleSubmit} class="url-form">
          <div class="input-group">
            <input
              type="url"
              value={url()}
              onInput={(e) => setUrl(e.currentTarget.value)}
              placeholder={i18n._("Enter a Mastodon or Fediverse post URL")}
              class={["url-input", { "url-input--error": error() !== null }]}
              aria-label="Post URL"
              aria-invalid={error() ? "true" : undefined}
              aria-describedby={error() ? "url-error" : undefined}
            />
            <button type="submit" class="submit-button">
              {i18n._("Read Thread")}
            </button>
          </div>
          <div aria-live="polite">
            <Show when={error()}>
              <p class="error-message" role="alert" id="url-error">
                {errorMessage()}
              </p>
            </Show>
          </div>
        </form>

        <section class="instructions">
          <h2>{i18n._("How to use")}</h2>
          <ol>
            <li>{i18n._("Find a thread on Mastodon or any Fediverse platform")}</li>
            <li>{i18n._("Copy the URL of the first post in the thread")}</li>
            <li>{i18n._('Paste it above and click "Read Thread"')}</li>
          </ol>

          <h2>{i18n._("For external apps")}</h2>
          <p class="instructions-note">
            {i18n._("Add &ssr=true to get fully rendered HTML", undefined, {
              message:
                "Add &ssr=true to the URL to get fully rendered HTML (e.g., for translation apps).",
            })}
          </p>
        </section>
      </main>
    </div>
  );
}
