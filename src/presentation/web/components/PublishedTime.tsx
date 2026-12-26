import { createSignal, onSettled } from "solid-js";

export interface PublishedTimeProps {
  publishedAt: string;
  class?: string;
}

function formatForHydration(date: Date): string {
  return date.toLocaleString("en-US", { timeZone: "UTC" });
}

function formatForBrowser(date: Date): string {
  return date.toLocaleString();
}

export function PublishedTime(props: PublishedTimeProps) {
  const [isHydrated, setIsHydrated] = createSignal(false);

  onSettled(() => {
    setIsHydrated(true);
  });

  const formatted = () => {
    const format = isHydrated() ? formatForBrowser : formatForHydration;

    return format(new Date(props.publishedAt));
  };

  return (
    <time datetime={props.publishedAt} class={props.class}>
      {formatted()}
    </time>
  );
}
