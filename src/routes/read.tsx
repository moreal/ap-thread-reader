import { createFileRoute, Link, useLocation, useNavigate } from "@tanstack/solid-router";
import { createEffect, createMemo, createSignal, Show } from "solid-js";
import { ThreadView } from "@/presentation/web/components/ThreadView";
import { LocaleSwitcher } from "@/presentation/web/components/LocaleSwitcher";
import { ContentLanguageSwitcher } from "@/presentation/web/components/ContentLanguageSwitcher";
import { fetchThreadData } from "@/lib/api.functions";
import type { ReadThreadResult } from "@/application/ReadThread";
import { useI18n } from "@/presentation/web/context/I18nContext";

interface ReadSearchParams {
  url: string;
  ssr?: boolean;
  language?: string;
}

interface LoaderResult extends ReadThreadResult {
  /** When true, data should be fetched on the client */
  pending?: boolean;
  url: string;
  language?: string;
  availableContentLanguages: string[];
}

const EMPTY_RESULT: ReadThreadResult = {
  thread: null,
  error: null,
  availableContentLanguages: [],
};

export const Route = createFileRoute("/read")({
  validateSearch: (search: Record<string, unknown>): ReadSearchParams => ({
    url: (search.url as string) || "",
    ssr: search.ssr === "true" || search.ssr === true,
    language: (search.language as string) || undefined,
  }),
  loaderDeps: ({ search }) => ({ url: search.url, ssr: search.ssr, language: search.language }),
  loader: async ({ deps }): Promise<LoaderResult> => {
    if (!deps.url) {
      return {
        thread: null,
        error: "No URL provided",
        url: deps.url,
        availableContentLanguages: [],
      };
    }

    // Only fetch on server when ssr=true
    if (deps.ssr) {
      const result = await fetchThreadData({ data: { url: deps.url, language: deps.language } });
      return { ...result, url: deps.url, language: deps.language };
    }

    // Otherwise, return pending state for client-side fetch
    return {
      thread: null,
      error: null,
      pending: true,
      url: deps.url,
      language: deps.language,
      availableContentLanguages: [],
    };
  },
  head: ({ loaderData }) => {
    const meta: Array<{ name: string; content: string } | { title: string }> = [];

    if (loaderData?.thread && loaderData.thread.length > 0) {
      const firstPost = loaderData.thread[0];
      const authorName = firstPost.author?.name;
      if (authorName) {
        meta.push({ title: `${authorName}'s thread - Thread Reader` });
      }
      if (firstPost.summary) {
        meta.push({
          name: "description",
          content: firstPost.summary,
        });
      }
    }

    return { meta };
  },
  pendingComponent: LoadingPage,
  component: ReadPage,
});

function LoadingPage() {
  const i18n = useI18n();
  const location = useLocation();
  const fromIndex = () => (location().state as { fromIndex?: boolean })?.fromIndex;

  return (
    <div class="container">
      <header class="header header--compact">
        <Show when={fromIndex()}>
          <Link to="/" class="back-link">
            {i18n._("← Back")}
          </Link>
        </Show>
        <Link to="/" class="header__title-link">
          <h1 class="header__title">{i18n._("Thread Reader")}</h1>
        </Link>
        <LocaleSwitcher />
      </header>
      <main id="main-content" class="thread-content">
        <div class="thread-loading" role="status" aria-live="polite">
          <div class="loading-spinner" aria-hidden="true" />
          <p>{i18n._("Loading thread...")}</p>
        </div>
      </main>
    </div>
  );
}

function ReadPage() {
  const i18n = useI18n();
  const loaderData = Route.useLoaderData();
  const location = useLocation();
  const navigate = useNavigate();
  const fromIndex = () => (location().state as { fromIndex?: boolean })?.fromIndex;
  const [fetchedResult, setFetchedResult] = createSignal<ReadThreadResult | null>(null);

  const result = () => (loaderData().pending ? fetchedResult() : loaderData());

  const pendingRequest = createMemo(
    () => {
      const { pending, url, language } = loaderData();
      return pending ? { url, language } : null;
    },
    { equals: (a, b) => a?.url === b?.url && a?.language === b?.language },
  );

  createEffect(pendingRequest, (request) => {
    if (!request) {
      return;
    }

    let isCurrent = true;
    setFetchedResult(null);
    void fetchThreadData({ data: request })
      .catch((error: unknown) => {
        console.error(error);
        return EMPTY_RESULT;
      })
      .then((fetched) => {
        if (isCurrent) {
          setFetchedResult(fetched);
        }
      });

    return () => {
      isCurrent = false;
    };
  });

  // Update document.title dynamically for CSR mode
  createEffect(
    () => result()?.thread?.[0]?.author?.name,
    (authorName) => {
      if (!authorName) {
        return;
      }

      document.title = `${authorName}'s thread - Thread Reader`;

      return () => {
        document.title = "Thread Reader";
      };
    },
  );

  const handleContentLanguageChange = (lang: string) => {
    navigate({
      to: "/read",
      search: { url: loaderData().url, ssr: undefined, language: lang },
      replace: true,
    });
  };

  return (
    <Show when={result()} fallback={<LoadingPage />}>
      {(data) => (
        <div class="container">
          <header class="header header--compact">
            <Show when={fromIndex()}>
              <Link to="/" class="back-link">
                {i18n._("← Back")}
              </Link>
            </Show>
            <Link to="/" class="header__title-link">
              <h1 class="header__title">{i18n._("Thread Reader")}</h1>
            </Link>
            <LocaleSwitcher />
          </header>

          <ContentLanguageSwitcher
            availableLanguages={data().availableContentLanguages}
            currentLanguage={loaderData().language}
            onLanguageChange={handleContentLanguageChange}
          />

          <main id="main-content" class="thread-content">
            <Show when={data().error}>
              {(error) => (
                <div class="error-container">
                  <p class="error-message">{error()}</p>
                  <Link to="/" class="retry-link">
                    {i18n._("Try another URL")}
                  </Link>
                </div>
              )}
            </Show>

            <Show when={data().thread?.length ? data().thread : null}>
              {(thread) => <ThreadView thread={thread()} />}
            </Show>

            <Show when={data().thread?.length === 0 && !data().error}>
              <div class="thread-empty">
                <p>{i18n._("No posts found in thread")}</p>
              </div>
            </Show>
          </main>
        </div>
      )}
    </Show>
  );
}
