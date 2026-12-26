import { createServerFn } from "@tanstack/solid-start";
import { readThread, type ReadThreadResult } from "@/application/ReadThread";
import { ActivityPubPostRepository } from "@/infra/ActivityPubPostRepository";
import { sanitizeThread } from "@/presentation/web/sanitizer/sanitizeThread";

export type { ReadThreadResult };

interface FetchThreadInput {
  url: string;
  language?: string;
}

export const fetchThreadData = createServerFn({ method: "GET" })
  .validator((input: FetchThreadInput) => input)
  .handler(async ({ data }): Promise<ReadThreadResult> => {
    const repository = new ActivityPubPostRepository();
    const result = await readThread(data.url, repository, data.language);

    return { ...result, thread: result.thread && sanitizeThread(result.thread) };
  });
