import type { ParentProps } from "solid-js";
import type { SerializablePost } from "@/application/dto";
import { useSanitizer } from "@/presentation/web/hooks/useSanitizer";

export type PostContentProps = ParentProps<{
  post: SerializablePost;
  index: number;
}>;

/**
 * 개별 포스트를 렌더링합니다.
 * HTML 콘텐츠는 sanitizer를 통해 정화됩니다.
 */
export function PostContent(props: PostContentProps) {
  const sanitize = useSanitizer();

  return (
    <section class="post" data-post-id={props.post.id} aria-label={`Post ${props.index + 1}`}>
      {props.children}
      <div class="post-content" innerHTML={sanitize(props.post.content)} />
    </section>
  );
}
