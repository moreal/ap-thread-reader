import { For, Show } from "solid-js";
import type { SerializableThread } from "@/application/dto";
import { PostContent } from "./PostContent";
import { PublishedTime } from "./PublishedTime";
import { useI18n } from "@/presentation/web/context/I18nContext";

export interface ThreadViewProps {
  thread: SerializableThread;
}

/**
 * 스레드의 모든 포스트를 렌더링합니다.
 */
export function ThreadView(props: ThreadViewProps) {
  const i18n = useI18n();

  return (
    <Show
      when={props.thread[0]}
      fallback={
        <div class="thread-empty">
          <p>No posts in this thread.</p>
        </div>
      }
    >
      {(firstPost) => (
        <article class="thread">
          <header class="thread-meta">
            <Show when={firstPost().author}>
              {(author) => (
                <Show
                  when={author().url}
                  fallback={<span class="author-name">{author().name}</span>}
                >
                  {(authorUrl) => (
                    <a
                      href={authorUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      class="author-link"
                    >
                      {author().name}
                    </a>
                  )}
                </Show>
              )}
            </Show>
            <span class="meta-separator">·</span>
            <Show
              when={firstPost().url}
              fallback={<PublishedTime publishedAt={firstPost().publishedAt} class="post-time" />}
            >
              {(postUrl) => (
                <a
                  href={postUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="post-time-link"
                >
                  <PublishedTime publishedAt={firstPost().publishedAt} />
                </a>
              )}
            </Show>
          </header>
          <For each={props.thread}>
            {(post, index) => (
              <PostContent post={post} index={index()}>
                <Show when={post.contentLanguageIsFallback && post.contentLanguage}>
                  <span class="content-language-fallback">
                    {post.contentLanguage} ({i18n._("Fallback")})
                  </span>
                </Show>
              </PostContent>
            )}
          </For>
        </article>
      )}
    </Show>
  );
}
