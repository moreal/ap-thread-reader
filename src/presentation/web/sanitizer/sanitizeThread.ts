import sanitizeHtml from "sanitize-html";
import type { SerializableThread } from "@/application/dto";
import { DEFAULT_ALLOWED_ATTRIBUTES, DEFAULT_ALLOWED_TAGS } from "./types";

const SERVER_SANITIZER_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: DEFAULT_ALLOWED_TAGS,
  allowedAttributes: { "*": DEFAULT_ALLOWED_ATTRIBUTES },
  allowedSchemes: ["http", "https", "mailto"],
};

export function sanitizeThread(thread: SerializableThread): SerializableThread {
  return thread.map((post) => ({
    ...post,
    author: post.author && { ...post.author, url: keepWebUrl(post.author.url) },
    content: sanitizeHtml(post.content, SERVER_SANITIZER_OPTIONS),
    url: keepWebUrl(post.url),
  }));
}

function keepWebUrl(url: string | null): string | null {
  return url !== null && /^https?:\/\//i.test(url) ? url : null;
}
