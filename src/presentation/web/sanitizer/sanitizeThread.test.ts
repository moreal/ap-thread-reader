// @vitest-environment node
import { describe, it, expect } from "vitest";
import type { SerializablePost } from "@/application/dto";
import { sanitizeThread } from "./sanitizeThread";

const AUTHOR_ID = "https://example.com/users/alice";

function createPost(overrides: Partial<SerializablePost>): SerializablePost {
  return {
    id: "https://example.com/posts/1",
    authorId: AUTHOR_ID,
    author: { id: AUTHOR_ID, name: "Alice", url: "https://example.com/@alice" },
    content: "<p>Hello</p>",
    publishedAt: "2024-01-01T10:00:00Z",
    inReplyTo: null,
    url: "https://example.com/@alice/1",
    summary: null,
    availableLanguages: [],
    contentLanguage: null,
    contentLanguageIsFallback: false,
    ...overrides,
  };
}

describe("sanitizeThread", () => {
  it.each([
    ["스크립트 태그", "<script>alert(1)</script><p>Hello</p>"],
    ["이벤트 핸들러", '<p onclick="alert(1)">Hello</p>'],
    ["이미지의 오류 핸들러", '<img src="x" onerror="alert(1)"><p>Hello</p>'],
    ["SVG 안의 스크립트", "<svg><script>alert(1)</script></svg><p>Hello</p>"],
    ["iframe", '<iframe src="https://evil.example"></iframe><p>Hello</p>'],
  ])("DOM이 없는 서버에서도 %s을(를) 제거해야 함", (_name, content) => {
    const [post] = sanitizeThread([createPost({ content })]);

    expect(post.content).toBe("<p>Hello</p>");
  });

  it("본문 링크의 javascript: 주소를 제거해야 함", () => {
    const [post] = sanitizeThread([
      createPost({ content: '<a href="javascript:alert(1)">Link</a>' }),
    ]);

    expect(post.content).toBe("<a>Link</a>");
  });

  it("허용된 본문과 웹 주소는 그대로 유지해야 함", () => {
    const post = createPost({
      content: '<p>Hello <a href="https://example.com" class="mention">Link</a></p>',
    });

    expect(sanitizeThread([post])).toEqual([post]);
  });

  it("작성자와 글의 주소가 웹 주소가 아니면 제거해야 함", () => {
    const [post] = sanitizeThread([
      createPost({
        author: { id: AUTHOR_ID, name: "Alice", url: "javascript:alert(1)" },
        url: "javascript:alert(1)",
      }),
    ]);

    expect(post.author?.url).toBeNull();
    expect(post.url).toBeNull();
  });
});
