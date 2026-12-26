import type { ParentProps } from "solid-js";
import { createRootRoute, HeadContent, Scripts } from "@tanstack/solid-router";
import { AppProviders } from "@/presentation/web/context/AppProviders";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charset: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Thread Reader" },
      {
        name: "description",
        content: "Read Fediverse threads as a single article",
      },
    ],
    links: [
      { rel: "stylesheet", href: "/styles/typography.css" },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
    ],
  }),
  shellComponent: RootDocument,
});

function RootDocument(props: ParentProps) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <a href="#main-content" class="skip-link">
          Skip to main content
        </a>
        <AppProviders>{props.children}</AppProviders>
        <Scripts />
      </body>
    </html>
  );
}
