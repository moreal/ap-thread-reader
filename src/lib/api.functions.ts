import { createServerFn } from "@tanstack/solid-start";
import { readThread, type ReadThreadResult } from "@/application/ReadThread";
import { ActivityPubPostRepository } from "@/infra/ActivityPubPostRepository";

export type { ReadThreadResult };

interface FetchThreadInput {
  url: string;
  language?: string;
}

export const fetchThreadData = createServerFn({ method: "GET" })
  .validator((input: FetchThreadInput) => input)
  .handler(({ data }): Promise<ReadThreadResult> => {
    const repository = new ActivityPubPostRepository();
    return readThread(data.url, repository, data.language);
  });
